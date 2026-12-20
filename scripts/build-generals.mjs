#!/usr/bin/env node
// 把上游 generals/（武将包源码）转成插件可直接加载的产物，供 sync-vendor.sh 调用。
// 用法：node scripts/build-generals.mjs <GAME_REPO> <输出目录>
//
// 为什么要编译：上游 host 跑在 tsx 下，loader 直接 `import()` `.skill.ts`；插件是纯 node 进程，
// 不能依赖 tsx 运行时，而包内辅助模块又以 `./xxx-state.js` 形式互相引用（.ts 源文件），
// node 自带的类型剥离也解析不了。因此在同步时用上游已安装的 esbuild 把 TS 转成 ESM：
//   - `<技能>.skill.ts` → `<技能>.skill.mjs`（loader 在没有 .skill.ts 时自动用 .skill.mjs）
//   - 其他 `.ts` 辅助模块 → 同名 `.js`（插件 package.json 为 type:module，按 ESM 加载）
//   - `general.json`、`*.skill.json`、已是 JS 的 `.mjs/.js` 原样拷贝
// 产物不得再引用包目录之外的模块（上游包对引擎的引用都应是 `import type`，转译后被擦除），
// 否则同步失败，避免把运行期才炸的包带进插件。
import { createRequire } from 'node:module';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [gameRepoArg, outArg] = process.argv.slice(2);
if (!gameRepoArg || !outArg) {
  console.error('用法: node scripts/build-generals.mjs <GAME_REPO> <输出目录>');
  process.exit(1);
}
const gameRepo = resolve(gameRepoArg);
const srcRoot = join(gameRepo, 'generals');
const outRoot = resolve(outArg);
if (!existsSync(srcRoot) || !statSync(srcRoot).isDirectory()) {
  console.error(`上游没有 generals/ 目录：${srcRoot}`);
  process.exit(1);
}

// esbuild 是上游 devDependency（tsx 的依赖），从上游仓库解析，插件本身不新增依赖。
const require = createRequire(join(gameRepo, 'package.json'));
const esbuild = require('esbuild');

rmSync(outRoot, { recursive: true, force: true });
mkdirSync(outRoot, { recursive: true });

const IMPORT_RE = /(?:^|[\s;])(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|^\s*import\s*['"]([^'"]+)['"]/gm;
const problems = [];
let packCount = 0;
let fileCount = 0;

for (const pack of readdirSync(srcRoot).sort()) {
  const srcDir = join(srcRoot, pack);
  if (!statSync(srcDir).isDirectory() || !existsSync(join(srcDir, 'general.json'))) continue;
  const outDir = join(outRoot, pack);
  mkdirSync(outDir, { recursive: true });
  packCount += 1;
  for (const name of readdirSync(srcDir).sort()) {
    const srcFile = join(srcDir, name);
    if (!statSync(srcFile).isFile()) continue;
    if (name.endsWith('.json') || name.endsWith('.mjs') || name.endsWith('.js')) {
      cpSync(srcFile, join(outDir, name));
      fileCount += 1;
      continue;
    }
    if (!name.endsWith('.ts') || name.endsWith('.d.ts') || name.endsWith('.test.ts')) continue;
    const outName = name.endsWith('.skill.ts') ? name.replace(/\.skill\.ts$/, '.skill.mjs') : name.replace(/\.ts$/, '.js');
    const { code } = esbuild.transformSync(readFileSync(srcFile, 'utf8'), {
      loader: 'ts',
      format: 'esm',
      target: 'es2022',
      charset: 'utf8',
      sourcefile: `${pack}/${name}`,
    });
    for (const match of code.matchAll(IMPORT_RE)) {
      const spec = match[1] ?? match[2] ?? match[3];
      if (!spec) continue;
      const ok = spec.startsWith('node:') || (spec.startsWith('./') && !spec.slice(2).includes('/'));
      if (!ok) problems.push(`${pack}/${name} 运行期引用了包外模块：${spec}`);
      if (spec.startsWith('./') && !existsSync(join(srcDir, spec.slice(2).replace(/\.js$/, '.ts'))) && !existsSync(join(srcDir, spec.slice(2)))) {
        problems.push(`${pack}/${name} 引用的包内模块不存在：${spec}`);
      }
    }
    writeFileSync(join(outDir, outName), `// 由 scripts/build-generals.mjs 从上游 generals/${pack}/${name} 转译生成，勿手改。\n${code}`);
    fileCount += 1;
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`武将包已同步：${packCount} 个包、${fileCount} 个文件 → ${outRoot}`);
