#!/usr/bin/env bash
# 自动同步 CLI-SanGuoSha-online 上游更新并提交到本仓库。
# 用法：cron 定时调用，或手动执行。
# 流程：clone → npm install → build webui → sync-vendor.sh → git commit → push → cleanup
set -uo pipefail

REPO_DIR="/opt/polychat-plugin-sanguosha-repo"
UPSTREAM_URL="https://github.com/123456Zhe/Cli-SanGuoSha-online"
TMP_DIR="/tmp/cli-sanguosha-auto-sync-$$"
LOG_FILE="$REPO_DIR/logs/auto-sync.log"

mkdir -p "$REPO_DIR/logs"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG_FILE"; }

cleanup() { rm -rf "$TMP_DIR"; }
trap cleanup EXIT

log "=== 开始自动同步 ==="

# 1. Clone upstream（直接输出不截断，保证 exit code 传递）
log "克隆上游仓库..."
git clone --depth 1 "$UPSTREAM_URL" "$TMP_DIR" >> "$LOG_FILE" 2>&1 || {
    log "❌ clone 失败，跳过本次同步"; exit 1
}

# 2. 主仓库依赖
log "安装主仓库依赖..."
(cd "$TMP_DIR" && npm install --prefer-offline >> "$LOG_FILE" 2>&1) || {
    log "❌ npm install 失败，跳过本次同步"; exit 1
}

# 3. webui 依赖 + 构建（rollup 原生包是 optional dep，不能加 --no-optional）
log "安装 webui 依赖..."
(cd "$TMP_DIR/webui" && npm install --prefer-offline >> "$LOG_FILE" 2>&1) || {
    log "❌ webui npm install 失败，跳过本次同步"; exit 1
}

log "构建 webui..."
(cd "$TMP_DIR/webui" && npm run build >> "$LOG_FILE" 2>&1) || {
    log "❌ webui build 失败，跳过本次同步"; exit 1
}

# 4. Sync vendor
log "同步 vendor..."
(GAME_REPO="$TMP_DIR" "$REPO_DIR/scripts/sync-vendor.sh" >> "$LOG_FILE" 2>&1) || {
    log "❌ sync-vendor 失败，跳过本次同步"; exit 1
}

# 4.5 重放本地修复补丁（当前无本地补丁，脚本为占位；将来有上游未合入的修复时再启用）
log "重放本地补丁..."
"$REPO_DIR/scripts/apply-local-patches.sh" >> "$LOG_FILE" 2>&1 || {
    log "❌ apply-local-patches 失败，跳过本次同步"; exit 1
}

cd "$REPO_DIR"

# 推送到两个 remote；任一失败返回非 0，让 cron 能发现（本地提交保留，下一轮补推）
push_remotes() {
    local rc=0
    git push origin main >> "$LOG_FILE" 2>&1 \
        && log "✅ Gitea push 成功" || { log "❌ Gitea push 失败"; rc=1; }
    git push github main >> "$LOG_FILE" 2>&1 \
        && log "✅ GitHub push 成功" || { log "❌ GitHub push 失败"; rc=1; }
    return $rc
}

# 本地是否领先某个 remote（有未推送提交）。先 fetch 刷新 remote-tracking，
# fetch 失败或 remote 分支不存在时按「有未推送」处理，交给 push 去暴露真实错误。
has_unpushed() {
    local remote="$1"
    git fetch "$remote" main >> "$LOG_FILE" 2>&1 || return 0
    git rev-parse --verify --quiet "refs/remotes/$remote/main" >/dev/null || return 0
    [ "$(git rev-list --count "$remote/main..HEAD" 2>/dev/null || echo 1)" -gt 0 ]
}

# 5. Check for changes（含未跟踪文件：先全部暂存再看暂存区，
#    否则上游只新增武将包/文件时 git diff 看不到，会误判无变更）
git add -A
if git diff --cached --quiet; then
    # 无新变更时也不能直接退出：上一轮 push 失败搁浅的本地提交要先补推
    if has_unpushed origin || has_unpushed github; then
        log "无新变更，但本地有未推送提交，补推..."
        if push_remotes; then
            log "=== 同步完成（补推） ==="
            exit 0
        fi
        log "❌ 补推失败，本地提交保留，下一轮重试"
        exit 1
    fi
    log "无变更且无未推送提交，跳过"
    exit 0
fi

# 6. Commit（变更统计取暂存区，含新增文件）
CHANGES=$(git diff --cached --stat | tail -1 | sed 's/^ *//')
git commit -m "auto-sync: $(date '+%Y-%m-%d %H:%M') — $CHANGES" >> "$LOG_FILE" 2>&1 || {
    log "❌ commit 失败"; exit 1
}
log "✅ 已提交: $CHANGES"

# 7. Push to remotes（失败非 0 退出，本地提交不丢，下一轮走补推）
log "推送到远程仓库..."
if ! push_remotes; then
    log "❌ push 失败，本地提交保留，下一轮重试"
    exit 1
fi

log "=== 同步完成 ==="
