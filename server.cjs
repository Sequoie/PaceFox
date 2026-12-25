const http = require("node:http");
const { DatabaseSync } = require("node:sqlite");
const { randomBytes, scryptSync, timingSafeEqual } = require("node:crypto");
const db = new DatabaseSync(process.env.DB_PATH || "health.sqlite");
db.exec(`CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY,salt TEXT,hash TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,email TEXT,expires INTEGER);
CREATE TABLE IF NOT EXISTS workouts(email TEXT,id TEXT,type TEXT,seconds INTEGER,km REAL,day TEXT,PRIMARY KEY(email,id));`);
if (
  !db
    .prepare("PRAGMA table_info(workouts)")
    .all()
    .some((c) => c.name === "place")
)
  db.exec("ALTER TABLE workouts ADD COLUMN place TEXT DEFAULT ''");
http
  .createServer(async (req, res) => {
    const reply = (code, value) => {
      res.writeHead(code, {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Authorization,Content-Type,X-PaceFox-Test",
        "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      });
      res.end(JSON.stringify(value));
    };
    try {
      if (req.method === "OPTIONS") return reply(200, {});
      if (process.env.TEST_SESSION && req.headers["x-pacefox-test"] !== process.env.TEST_SESSION)
        return reply(403,{error:"Scan the latest PaceFox QR code."});
      let raw = "";
      for await (const part of req) {
        raw += part;
        if (raw.length > 8192) return reply(413, { error: "内容过长" });
      }
      const b = JSON.parse(raw || "{}"),
        route = req.method + " " + req.url;
      if (["POST /register", "POST /login"].includes(route)) {
        const email = String(b.email || "")
            .trim()
            .toLowerCase(),
          pw = b.password;
        if (
          !/^\S+@\S+\.\S+$/.test(email) ||
          typeof pw !== "string" ||
          pw.length < 8 ||
          pw.length > 128
        )
          return reply(400, { error: "请填写邮箱，密码需为 8–128 位" });
        if (route.endsWith("register")) {
          const salt = randomBytes(16).toString("hex");
          if (
            !db
              .prepare("INSERT OR IGNORE INTO users VALUES(?,?,?)")
              .run(email, salt, scryptSync(pw, salt, 64).toString("hex"))
              .changes
          )
            return reply(409, { error: "邮箱已注册" });
        } else {
          const u = db.prepare("SELECT * FROM users WHERE email=?").get(email);
          if (
            !u ||
            !timingSafeEqual(
              Buffer.from(u.hash, "hex"),
              scryptSync(pw, u.salt, 64),
            )
          )
            return reply(401, { error: "邮箱或密码错误" });
        }
        const token = randomBytes(32).toString("hex");
        db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
          token,
          email,
          Date.now() + 86400000,
        );
        return reply(200, { token });
      }
      const token = req.headers.authorization?.replace(/^Bearer /, "");
      const user = db
        .prepare("SELECT email FROM sessions WHERE token=? AND expires>?")
        .get(token || "", Date.now());
      if (!user) return reply(401, { error: "请重新登录" });
      if (route === "POST /logout") {
        db.prepare("DELETE FROM sessions WHERE token=?").run(token);
        return reply(200, {});
      }
      if (route === "POST /insight")
        return await require("./insight.cjs")(db,user.email,b,reply);
      if (route === "GET /workouts")
        return reply(
          200,
          db
            .prepare(
              "SELECT id,type,seconds,km,day,place FROM workouts WHERE email=? ORDER BY day DESC,id DESC",
            )
            .all(user.email),
        );
      if (route === "POST /workouts") {
        if (
          typeof b.type !== "string" ||
          !b.type.trim() ||
          b.type.length > 40 ||
          typeof (b.place ?? "") !== "string" ||
          (b.place ?? "").length > 100 ||
          !Number.isInteger(b.seconds) ||
          b.seconds < 1 ||
          b.seconds > 604800 ||
          !Number.isFinite(b.km) ||
          b.km < 0 ||
          b.km > 2000 ||
          !/^\d{4}-\d\d-\d\d$/.test(b.day) ||
          typeof b.id !== "string" ||
          b.id.length > 80
        )
          return reply(400, { error: "训练数据无效" });
        db.prepare(
          "INSERT OR IGNORE INTO workouts(email,id,type,seconds,km,day,place) VALUES(?,?,?,?,?,?,?)",
        ).run(user.email, b.id, b.type, b.seconds, b.km, b.day, b.place || "");
        return reply(200, { saved: true });
      }
      reply(404, { error: "未知接口" });
    } catch (e) {
      reply(e instanceof SyntaxError ? 400 : 500, { error: "请求处理失败" });
    }
  })
  .listen(
    Number(process.env.PORT || 4100),
    process.env.HOST || "127.0.0.1",
    () =>
      console.log("Health API http://127.0.0.1:" + (process.env.PORT || 4100)),
  );
