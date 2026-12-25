# PaceFox for iPhone

Use Node.js 24, npm and an Expo Go build compatible with SDK 58. On macOS, connect both devices to the same trusted Wi-Fi network. Run these commands from the project root.

```sh
npm ci
node test-ai.cjs
npx expo login
zsh Start-PaceFox.command
```

Use the same Expo account on the phone and Mac. The launcher starts the API on port 4197 and Metro on 8081. Scan the QR code with the iPhone camera. Stop both with Control-C.

Leave the key dialog blank for the local Fuzhou demo. To try DeepSeek, enter a fresh API key in the Mac dialog, register a test account and save a workout on Move. Open Weekly Review on Move or Stats. The server sends two rolling seven-day summaries, the goal and the question. Live calls may incur charges. Guest summaries are local.

Use test data only. The development server uses HTTP on the LAN. Never put a provider key in EXPO_PUBLIC variables or commit local databases. The public test session value is not a substitute for access control. The tests use in-memory SQLite and a mock provider.
