<p align="center">
  <img src="assets/pacefox.png" width="112" alt="PaceFox app icon">
</p>

<h1 align="center">PaceFox</h1>
<p align="center"><em>Keep moving. Keep living.</em></p>
<p align="center">CS385FZ · Mobile Application Development · Group 1 · Fuzhou University</p>

PaceFox is a workout journal built with React Native and Expo. Time a walk along the Fudao Trail, save the distance, then tap a bar in your activity chart to see which workouts contributed to it.

## Try the Fuzhou demo

On the welcome screen, select **Explore the Fuzhou demo →**. You can explore sample workouts and add your own without an account or a running API server.

1. Open **Move**, choose a workout and select a location or **No location**.
2. Tap **Start workout**. After a few seconds, tap **Pause workout**.
3. Enter the distance in kilometres if you know it, then tap **Finish & save**.
4. Open **Stats** and tap today's bar to find your entry. Tap the entry to expand it.

The timer measures elapsed time. Locations are selected manually, and distances are entered by hand. The demo does not record a GPS track.

## Explore the app

| Screen | What you can do |
| --- | --- |
| **Move** | Start, pause and resume a workout, create a custom activity and review your weekly totals. |
| **Stats** | Switch time ranges, filter the journal by tapping a chart bar and open a saved location in Maps. |
| **Learn** | Browse exercise videos and open them in Bilibili or a web browser. |
| **Profile** | Adjust your activity goal, theme and motion preferences. |

## Run on the iOS Simulator

Use a Mac with Node.js 24, npm, Xcode, an installed iOS Simulator runtime and a version of Expo Go compatible with the project's Expo SDK 58. The API uses Node's built-in SQLite module.

### 1. Install dependencies

```bash
git clone https://github.com/Sequoie/PaceFox.git
cd PaceFox
npm install
```

If you already have a local copy, run `npm install` in the directory containing `package.json`.

### 2. Launch the demo

```bash
npm run ios
```

### 3. Enable accounts and saved workouts

For account mode, start the API in one terminal and the app in another. Run both commands from the project root. If the demo is already running, stop its Expo process first.

**Terminal 1 · API**

```bash
npm run api
```

**Terminal 2 · iOS Simulator**

```bash
EXPO_PUBLIC_API_URL=http://127.0.0.1:4100 npm run ios
```

Choose **Create an account** and enter an email address and a password of 8–128 characters. Save a workout, sign out and sign back in to check that it appears in **Stats**.

Demo entries stay on the device alongside the sample data. Account workouts are stored separately in the API server's SQLite database. Signing in does not import demo entries.

## Optional DeepSeek review

Signed-in users can tap **Analyze with DeepSeek** on **Move**. The server sends three totals for the last seven days to DeepSeek — workout count, elapsed seconds and distance in kilometres. The request excludes account email and workout locations.

Set `DEEPSEEK_API_KEY` in the API process environment before starting the server. Use `DEEPSEEK_MODEL` to select a model available to your account. Keep the key on the server and out of Git and all `EXPO_PUBLIC_*` variables. Recording workouts and viewing charts work without a key.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | API listening address |
| `PORT` | `4100` | API listening port |
| `DB_PATH` | `health.sqlite` | SQLite database file |
| `EXPO_PUBLIC_API_URL` | Derived from the Expo host and API port | Full API base URL, without a trailing slash |
| `EXPO_PUBLIC_API_PORT` | `4100` | Client port when no full URL is supplied |
| `DEEPSEEK_MODEL` | `deepseek-flash` | Model requested for weekly reviews |

**Sign-in fails in the simulator?** Check that the API terminal is still running and that the client URL matches its port. The API listens on the Mac's loopback interface by default. A physical iPhone's `127.0.0.1` points to the phone itself.

## Source guide

| File | Responsibility |
| --- | --- |
| [App.js](App.js) | Welcome screen, authentication, API requests and session state |
| [Movement.js](Movement.js) | Four main screens, workout timer, charts and local preferences |
| [fieldData.js](fieldData.js) | Fuzhou locations, sample records and date helpers |
| [server.cjs](server.cjs) | Node.js HTTP API, SQLite storage, sessions and DeepSeek requests |
| [app.json](app.json) | Expo and iOS configuration |
| [assets/](assets/) | App icon and Fuzhou image |
