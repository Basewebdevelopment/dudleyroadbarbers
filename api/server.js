import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { BARBERS, DAYS, GALLERY, SERVICES, SLOTS, initAvail } from "../src/domain.js";

const scrypt = promisify(scryptCallback);
const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = join(__dirname, "..");
const DIST_DIR = join(ROOT_DIR, "dist");
const DATA_DIR = process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || join(__dirname, "data");
const DB_PATH = join(DATA_DIR, "db.json");
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || (process.env.RAILWAY_ENVIRONMENT ? "0.0.0.0" : "127.0.0.1");
const SESSION_COOKIE = "drb_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://127.0.0.1:5173";
const STAFF_USERNAME = process.env.STAFF_USERNAME || "admin";
const STAFF_PASSWORD = process.env.STAFF_PASSWORD || (process.env.NODE_ENV === "production" ? "" : "change-me-dudley");
const SESSION_SECRET = process.env.SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "dev-session-secret-change-me");

if (!STAFF_PASSWORD || !SESSION_SECRET) {
  throw new Error("STAFF_PASSWORD and SESSION_SECRET must be set in production.");
}

const defaultDb = () => ({
  availability: initAvail(),
  bookings: [],
  staff: [],
  sessions: [],
});

const hashText = (text) => createHash("sha256").update(text).digest("hex");

const hashPassword = async (password) => {
  const salt = randomBytes(16).toString("hex");
  const hash = (await scrypt(password, salt, 64)).toString("hex");
  return `scrypt:${salt}:${hash}`;
};

const verifyPassword = async (password, stored) => {
  const [scheme, salt, hash] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const actual = await scrypt(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
};

const ensureStaffUser = async (db) => {
  if (db.staff?.some((user) => user.username === STAFF_USERNAME)) return db;
  db.staff = [
    ...(db.staff || []),
    {
      id: `staff-${Date.now()}`,
      username: STAFF_USERNAME,
      passwordHash: await hashPassword(STAFF_PASSWORD),
      role: "admin",
      createdAt: new Date().toISOString(),
    },
  ];
  return db;
};

const readDb = async () => {
  try {
    const db = { ...defaultDb(), ...JSON.parse(await readFile(DB_PATH, "utf8")) };
    return ensureStaffUser(db);
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
    const db = await ensureStaffUser(defaultDb());
    await writeDb(db);
    return db;
  }
};

const writeDb = async (db) => {
  await mkdir(dirname(DB_PATH), { recursive: true });
  await writeFile(DB_PATH, `${JSON.stringify(db, null, 2)}\n`);
};

const getOrigin = (req) => req.headers.origin || "";

const corsHeaders = (req) => {
  const origin = getOrigin(req);
  const allowedOrigin = origin === CLIENT_ORIGIN || origin === `http://127.0.0.1:${PORT}` ? origin : CLIENT_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
};

const send = (req, res, status, body, extraHeaders = {}) => {
  res.writeHead(status, {
    ...corsHeaders(req),
    "Content-Type": "application/json",
    ...extraHeaders,
  });
  res.end(JSON.stringify(body));
};

const parseBody = async (req) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
};

const parseCookies = (req) => {
  return Object.fromEntries(
    (req.headers.cookie || "")
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [key, ...value] = part.split("=");
        return [key, decodeURIComponent(value.join("="))];
      })
  );
};

const sessionCookie = (token, maxAge) => {
  const secure = process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production";
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
};

const getSession = async (req, db) => {
  const token = parseCookies(req)[SESSION_COOKIE];
  if (!token) return null;
  const tokenHash = hashText(`${token}:${SESSION_SECRET}`);
  const now = Date.now();
  const session = (db.sessions || []).find((item) => item.tokenHash === tokenHash && new Date(item.expiresAt).getTime() > now);
  if (!session) return null;
  const user = (db.staff || []).find((staff) => staff.id === session.userId);
  return user ? { session, user } : null;
};

const requireSession = async (req, res, db) => {
  const auth = await getSession(req, db);
  if (!auth) {
    send(req, res, 401, { error: "Staff login required." });
    return null;
  }
  return auth;
};

const safeStaff = (user) => ({ id: user.id, username: user.username, role: user.role });
const getService = (id) => SERVICES.find((service) => service.id === Number(id));
const getBarber = (id) => BARBERS.find((barber) => barber.id === Number(id));

const handleLogin = async (req, res) => {
  const { username, password } = await parseBody(req);
  const db = await readDb();
  const user = (db.staff || []).find((staff) => staff.username === String(username || "").trim());

  if (!user || !(await verifyPassword(String(password || ""), user.passwordHash))) {
    return send(req, res, 401, { error: "Invalid username or password." });
  }

  const token = randomBytes(32).toString("base64url");
  const session = {
    id: `session-${Date.now()}`,
    userId: user.id,
    tokenHash: hashText(`${token}:${SESSION_SECRET}`),
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
  };

  db.sessions = [session, ...(db.sessions || []).filter((item) => new Date(item.expiresAt).getTime() > Date.now())];
  await writeDb(db);
  return send(req, res, 200, { staff: safeStaff(user) }, { "Set-Cookie": sessionCookie(token, Math.floor(SESSION_TTL_MS / 1000)) });
};

const handleLogout = async (req, res) => {
  const db = await readDb();
  const token = parseCookies(req)[SESSION_COOKIE];
  if (token) {
    const tokenHash = hashText(`${token}:${SESSION_SECRET}`);
    db.sessions = (db.sessions || []).filter((item) => item.tokenHash !== tokenHash);
    await writeDb(db);
  }
  return send(req, res, 200, { ok: true }, { "Set-Cookie": sessionCookie("", 0) });
};

const handleBootstrap = async (req, res) => {
  const db = await readDb();
  const auth = await getSession(req, db);
  return send(req, res, 200, {
    barbers: BARBERS,
    services: SERVICES,
    gallery: GALLERY,
    days: DAYS,
    slots: SLOTS,
    availability: db.availability,
    bookings: auth ? db.bookings : [],
    staff: auth ? safeStaff(auth.user) : null,
  });
};

const handleBooking = async (req, res) => {
  const payload = await parseBody(req);
  const service = getService(payload.serviceId);
  const barber = getBarber(payload.barberId);
  const day = payload.day;
  const time = payload.time;

  if (!service || !barber || !DAYS.includes(day) || !SLOTS.includes(time)) {
    return send(req, res, 400, { error: "Invalid booking selection." });
  }
  if (!payload.customer?.trim() || !payload.phone?.trim()) {
    return send(req, res, 400, { error: "Name and phone are required." });
  }

  const db = await readDb();
  if (!db.availability?.[barber.id]?.[day]?.[time]) {
    return send(req, res, 409, { error: "That slot is no longer available." });
  }

  const booking = {
    id: `${Date.now()}-${barber.id}-${time}`,
    serviceId: service.id,
    service: service.name,
    price: service.price,
    barberId: barber.id,
    barber: `${barber.name} ${barber.surname}`,
    day,
    time,
    customer: payload.customer.trim(),
    phone: payload.phone.trim(),
    email: payload.email?.trim() || "",
    notes: payload.notes?.trim() || "",
    createdAt: new Date().toISOString(),
  };

  db.bookings = [booking, ...(db.bookings || [])];
  db.availability[barber.id][day][time] = false;
  await writeDb(db);
  return send(req, res, 201, { booking, bookings: db.bookings, availability: db.availability });
};

const handleAvailability = async (req, res) => {
  const db = await readDb();
  if (!(await requireSession(req, res, db))) return;

  const payload = await parseBody(req);
  const barber = getBarber(payload.barberId);
  const day = payload.day;
  const slot = payload.slot;

  if (!barber || !DAYS.includes(day) || !SLOTS.includes(slot) || typeof payload.available !== "boolean") {
    return send(req, res, 400, { error: "Invalid availability change." });
  }

  db.availability[barber.id][day][slot] = payload.available;
  await writeDb(db);
  return send(req, res, 200, { availability: db.availability });
};

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

const serveStatic = async (req, res, url) => {
  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const filePath = normalize(join(DIST_DIR, requestedPath));
  if (!filePath.startsWith(DIST_DIR)) return send(req, res, 403, { error: "Forbidden." });

  try {
    const fileStat = await stat(filePath);
    if (!fileStat.isFile()) throw new Error("Not a file");
    res.writeHead(200, { "Content-Type": mimeTypes[extname(filePath)] || "application/octet-stream" });
    createReadStream(filePath).pipe(res);
  } catch {
    const indexPath = join(DIST_DIR, "index.html");
    try {
      await stat(indexPath);
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      createReadStream(indexPath).pipe(res);
    } catch {
      send(req, res, 404, { error: "Build output not found. Run npm run build first." });
    }
  }
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === "OPTIONS") return send(req, res, 204, {});
    if (req.method === "GET" && url.pathname === "/health") return send(req, res, 200, { ok: true });
    if (req.method === "GET" && url.pathname === "/api/bootstrap") return handleBootstrap(req, res);
    if (req.method === "POST" && url.pathname === "/api/auth/login") return handleLogin(req, res);
    if (req.method === "POST" && url.pathname === "/api/auth/logout") return handleLogout(req, res);
    if (req.method === "POST" && url.pathname === "/api/bookings") return handleBooking(req, res);
    if (req.method === "PATCH" && url.pathname === "/api/availability") return handleAvailability(req, res);
    if (url.pathname.startsWith("/api/")) return send(req, res, 404, { error: "Not found." });

    return serveStatic(req, res, url);
  } catch (err) {
    return send(req, res, 500, { error: err.message || "Server error." });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Dudley Road app running at http://${HOST}:${PORT}`);
});
