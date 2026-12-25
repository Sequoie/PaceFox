#!/bin/zsh
set -e
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
unset DEEPSEEK_API_KEY EXPO_PUBLIC_API_URL
export EXPO_NO_DOTENV=1
node -e "require('node:sqlite')" || { echo '请安装 Node.js 24'; exit 1; }
if [[ ! -x node_modules/.bin/expo ]]; then
  npm install --no-audit --no-fund
fi
echo '请在可信私人 Wi-Fi 下使用。请用测试账号，勿输入真实密码。'
secret=$(/usr/bin/osascript -e 'text returned of (display dialog "输入新的 DeepSeek API Key。留空可先测试二维码和运动记录。" default answer "" with hidden answer buttons {"取消", "继续"} default button "继续" cancel button "取消" with title "PaceFox")') || exit 1
export EXPO_PUBLIC_TEST_SESSION=$(node -p 'require("node:crypto").randomUUID()')
export EXPO_PUBLIC_API_PORT=4197
DEEPSEEK_API_KEY="$secret" HOST=0.0.0.0 PORT=4197 TEST_SESSION="$EXPO_PUBLIC_TEST_SESSION" node server.cjs &
apiPid=$!
unset secret
trap 'kill "$apiPid" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$apiPid" || exit 1
echo 'iPhone 与 Mac 连接同一个 Wi-Fi，扫码用 Expo Go 打开。退出时按 Ctrl+C。'
echo "正在加载 Expo，等待 Metro 启动后显示二维码…"
EXPO_NO_TELEMETRY=1 ./node_modules/.bin/expo start --go --lan --port 8081
