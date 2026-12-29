#!/bin/zsh
set -e
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
export EXPO_NO_TELEMETRY=1 EXPO_NO_DOTENV=1
unset DEEPSEEK_API_KEY EXPO_PUBLIC_API_URL CI
unset EXPO_OFFLINE
node -e "require('node:sqlite')" || { echo '请使用 Node.js 24'; exit 1; }
if [[ ! -x node_modules/.bin/expo ]]; then
  npm ci --prefer-offline --no-audit --no-fund
fi
export EXPO_PUBLIC_TEST_SESSION=$(node -p 'require("node:crypto").randomUUID()')
export EXPO_PUBLIC_API_PORT=4197
ip=$(ipconfig getifaddr en0 2>/dev/null || true)
if [[ -n "$ip" ]]; then export REACT_NATIVE_PACKAGER_HOSTNAME="$ip"; fi
HOST=0.0.0.0 PORT=4197 TEST_SESSION="$EXPO_PUBLIC_TEST_SESSION" node server.cjs &
apiPid=$!
trap 'kill "$apiPid" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$apiPid" || exit 1
echo '正在启动 Expo，二维码出现后用 iPhone 相机扫描，选择 Explore the Fuzhou demo。按 Ctrl+C 停止。'
./node_modules/.bin/expo start --go --lan --port 8081
