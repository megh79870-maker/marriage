const http = require("node:http");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const tls = require("node:tls");

const ROOT_DIR = __dirname;
const IS_VERCEL = Boolean(process.env.VERCEL);

// Load optional .env file safely (does not overwrite existing environment variables)
function loadEnvFile() {
  const envPath = path.join(ROOT_DIR, ".env");
  if (!fs.existsSync(envPath)) return;
  try {
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch {
    // Ignore malformed .env read errors
  }
}
loadEnvFile();

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || (process.env.PORT ? "0.0.0.0" : "127.0.0.1");

// On serverless hosts (Vercel), project root is read-only; use os.tmpdir() safely
const DATA_DIR = IS_VERCEL ? path.join(os.tmpdir(), "vivaha-data") : path.join(ROOT_DIR, "data");
const INQUIRIES_FILE = path.join(DATA_DIR, "inquiries.json");
let memoryInquiries = [];

function ensureDataStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(INQUIRIES_FILE)) {
      fs.writeFileSync(INQUIRIES_FILE, "[]", "utf8");
    }
    return true;
  } catch {
    return false;
  }
}
ensureDataStore();

// Admin credentials (override via VIVAHA_ADMIN_PASS & VIVAHA_SESSION_SECRET env vars in production)
const ADMIN_PASSCODE = process.env.VIVAHA_ADMIN_PASS || "Vivaha@2026";
// Derive deterministic fallback secret from ADMIN_PASSCODE + project path on serverless so warm/cold lambdas verify tokens consistently if VIVAHA_SESSION_SECRET isn't set yet
const SESSION_SECRET =
  process.env.VIVAHA_SESSION_SECRET ||
  crypto.createHash("sha256").update(`vivaha-session:${ADMIN_PASSCODE}:${ROOT_DIR}`).digest("hex");
const ADMIN_SALT = "vivaha-atelier-v1-salt";
const ADMIN_HASH = crypto.scryptSync(ADMIN_PASSCODE, ADMIN_SALT, 64);

// Public contact & alert settings
const OWNER_WHATSAPP = (process.env.OWNER_WHATSAPP || "919407802500").replace(/\D/g, "");
const OWNER_EMAIL = (process.env.OWNER_EMAIL || process.env.GMAIL_USER || "megh3769@gmail.com").trim();
const GMAIL_USER = (process.env.GMAIL_USER || "").trim();
const GMAIL_APP_PASSWORD = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
const NOTIFY_EMAIL = (process.env.NOTIFY_EMAIL || GMAIL_USER || OWNER_EMAIL).trim();
const WHATSAPP_PHONE_NUMBER_ID = (process.env.WHATSAPP_PHONE_NUMBER_ID || "").trim();
const WHATSAPP_ACCESS_TOKEN = (process.env.WHATSAPP_ACCESS_TOKEN || "").trim();
const WHATSAPP_TO_NUMBER = (process.env.WHATSAPP_TO_NUMBER || OWNER_WHATSAPP).replace(/\D/g, "");

const ALLOWED_COLLECTIONS = new Set([
  "Complete Wedding (All Rasams)",
  "Haldi & Mehendi",
  "Sangeet & Baraat",
  "Pheras & Reception"
]);

const ALLOWED_STATUSES = new Set(["new", "contacted", "booked", "archived"]);

const STATIC_FILES = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/admin", "admin.html"],
  ["/admin.html", "admin.html"],
  ["/app.js", "app.js"],
  ["/admin.js", "admin.js"]
]);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp"
};

const rateBuckets = new Map();
function checkRateLimit(key, maxRequests, windowMs) {
  const now = Date.now();
  if (rateBuckets.size > 10000) {
    for (const [k, list] of rateBuckets.entries()) {
      if (list.every((t) => now - t >= windowMs)) rateBuckets.delete(k);
    }
  }
  const timestamps = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((timestamps[0] + windowMs - now) / 1000));
    return { allowed: false, retryAfterSec };
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return { allowed: true, retryAfterSec: 0 };
}

if (!IS_VERCEL) {
  setInterval(() => {
    const now = Date.now();
    for (const [key, list] of rateBuckets.entries()) {
      const fresh = list.filter((t) => now - t < 15 * 60 * 1000);
      if (fresh.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, fresh);
    }
  }, 5 * 60 * 1000).unref();
}

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

function isHttps(req) {
  return Boolean(req.socket?.encrypted || req.headers["x-forwarded-proto"] === "https");
}

function cookieFlags(req, maxAgeSec) {
  const secure = isHttps(req) ? "; Secure" : "";
  return `HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSec}${secure}`;
}

function isAllowedCorsOrigin(origin) {
  if (!origin) return false;
  if (origin === "null") return true;
  return /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(origin);
}

function setCorsHeaders(req, res) {
  const origin = req.headers.origin;
  if (origin && isAllowedCorsOrigin(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    if (origin !== "null") {
      res.setHeader("Access-Control-Allow-Credentials", "true");
    }
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-CSRF-Token");
  }
}

function setSecurityHeaders(req, res, isHtml = false) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("X-Permitted-Cross-Domain-Policies", "none");
  setCorsHeaders(req, res);
  if (isHttps(req)) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  if (isHtml) {
    res.setHeader(
      "Content-Security-Policy",
      [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self' http://127.0.0.1:3000 http://localhost:3000",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "object-src 'none'"
      ].join("; ")
    );
  }
}

function sendJson(req, res, status, payload, extraHeaders = {}) {
  setSecurityHeaders(req, res, false);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders
  });
  res.end(JSON.stringify(payload));
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const out = {};
  for (const pair of header.split(";")) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const k = pair.slice(0, idx).trim();
    const rawVal = pair.slice(idx + 1).trim();
    if (!k) continue;
    try {
      out[k] = decodeURIComponent(rawVal);
    } catch {
      // Ignore malformed percent-encoding
    }
  }
  return out;
}

function signValue(value) {
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(value).digest("base64url");
  return `${value}.${sig}`;
}

function verifySignedValue(token) {
  if (!token || typeof token !== "string") return null;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const value = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac("sha256", SESSION_SECRET).update(value).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return value;
}

function verifySameOrigin(req) {
  const fetchSite = req.headers["sec-fetch-site"];
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "same-site" && fetchSite !== "none") {
    return false;
  }
  const host = req.headers.host;
  const origin = req.headers.origin;
  if (origin && host) {
    if (origin === "null") return true;
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) return true;
      if (isAllowedCorsOrigin(origin)) return true;
      return false;
    } catch {
      return false;
    }
  }
  return true;
}

function verifyCsrf(req) {
  if (!verifySameOrigin(req)) return false;
  const headerToken = req.headers["x-csrf-token"];
  if (!headerToken || typeof headerToken !== "string") return false;

  const verifiedHeaderVal = verifySignedValue(headerToken);
  if (!verifiedHeaderVal) return false;

  const cookies = parseCookies(req);
  if (cookies.vivaha_csrf) {
    const cookieVal = verifySignedValue(cookies.vivaha_csrf);
    if (!cookieVal) return false;
    const a = Buffer.from(cookieVal);
    const b = Buffer.from(verifiedHeaderVal);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  const origin = req.headers.origin || "";
  return origin === "null" || isAllowedCorsOrigin(origin);
}

function isAdminAuthenticated(req) {
  const cookies = parseCookies(req);
  const raw = verifySignedValue(cookies.vivaha_admin);
  if (!raw) return false;
  try {
    const data = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
    return Boolean(data && data.role === "admin" && typeof data.exp === "number" && data.exp > Date.now());
  } catch {
    return false;
  }
}

function readJsonBody(req, maxBytes = 16384) {
  return new Promise((resolve, reject) => {
    const contentType = req.headers["content-type"] || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return reject(Object.assign(new Error("Content-Type must be application/json"), { status: 415 }));
    }
    if (req.body && typeof req.body === "object" && !Array.isArray(req.body)) {
      return resolve(req.body);
    }
    const contentLength = Number(req.headers["content-length"]);
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      return reject(Object.assign(new Error("Payload too large"), { status: 413 }));
    }
    let size = 0;
    let settled = false;
    const chunks = [];
    req.on("data", (chunk) => {
      if (settled) return;
      size += chunk.length;
      if (size > maxBytes) {
        settled = true;
        reject(Object.assign(new Error("Payload too large"), { status: 413 }));
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (settled) return;
      settled = true;
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        const parsed = JSON.parse(text || "{}");
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          return reject(Object.assign(new Error("JSON body must be an object"), { status: 400 }));
        }
        resolve(parsed);
      } catch {
        reject(Object.assign(new Error("Invalid JSON body"), { status: 400 }));
      }
    });
    req.on("error", () => {
      if (settled) return;
      settled = true;
      reject(Object.assign(new Error("Request error"), { status: 400 }));
    });
  });
}

function cleanText(val, maxLen) {
  if (typeof val !== "string") return "";
  return val
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function readInquiries() {
  if (!ensureDataStore()) return memoryInquiries;
  try {
    const raw = fs.readFileSync(INQUIRIES_FILE, "utf8");
    const parsed = JSON.parse(raw);
    memoryInquiries = Array.isArray(parsed) ? parsed : [];
    return memoryInquiries;
  } catch {
    return memoryInquiries;
  }
}

function writeInquiries(list) {
  memoryInquiries = list;
  if (!ensureDataStore()) return;
  try {
    const tmpFile = `${INQUIRIES_FILE}.${crypto.randomUUID()}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(list, null, 2), "utf8");
    fs.renameSync(tmpFile, INQUIRIES_FILE);
  } catch {
    // Fallback remains in memoryInquiries
  }
}

function safeHeaderVal(str) {
  return String(str || "").replace(/[\r\n]+/g, " ").trim();
}

function sendGmailAlert(record) {
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD || !NOTIFY_EMAIL) {
    return Promise.resolve({ sent: false, reason: "not_configured" });
  }

  return new Promise((resolve) => {
    const socket = tls.connect({ host: "smtp.gmail.com", port: 465, servername: "smtp.gmail.com" });
    socket.setTimeout(8000);

    let step = 0;
    let buffer = "";
    let done = false;

    const finish = (result) => {
      if (done) return;
      done = true;
      try { socket.end(); } catch {}
      resolve(result);
    };

    const subject = safeHeaderVal(`New Wedding Inquiry: ${record.names} (${record.id})`);
    const bodyLines = [
      `Vivaha Atelier — New Client Wedding Inquiry`,
      ``,
      `Reference ID: ${record.id}`,
      `Couple Names: ${record.names}`,
      `Phone / WhatsApp: ${record.phone}`,
      `Email: ${record.email || "Not provided"}`,
      `Wedding Month & City: ${record.date}`,
      `Event Focus: ${record.collection}`,
      `Notes: ${record.notes || "None"}`,
      `Submitted: ${record.createdAt}`
    ].join("\r\n");

    const mimeMessage = [
      `From: "Vivaha Atelier" <${safeHeaderVal(GMAIL_USER)}>`,
      `To: <${safeHeaderVal(NOTIFY_EMAIL)}>`,
      ...(record.email ? [`Reply-To: <${safeHeaderVal(record.email)}>`] : []),
      `Subject: ${subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: text/plain; charset=utf-8`,
      ``,
      bodyLines.replace(/^\./gm, ".."),
      `.`
    ].join("\r\n");

    const commands = [
      () => `EHLO vivaha-atelier.local\r\n`,
      () => `AUTH LOGIN\r\n`,
      () => `${Buffer.from(GMAIL_USER).toString("base64")}\r\n`,
      () => `${Buffer.from(GMAIL_APP_PASSWORD).toString("base64")}\r\n`,
      () => `MAIL FROM:<${safeHeaderVal(GMAIL_USER)}>\r\n`,
      () => `RCPT TO:<${safeHeaderVal(NOTIFY_EMAIL)}>\r\n`,
      () => `DATA\r\n`,
      () => `${mimeMessage}\r\n`,
      () => `QUIT\r\n`
    ];

    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split("\r\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line || /^\d{3}-/.test(line)) continue;
        const code = Number(line.slice(0, 3));
        if (code >= 400) {
          return finish({ sent: false, reason: `smtp_${code}` });
        }
        if (step < commands.length) {
          socket.write(commands[step]());
          step += 1;
        } else {
          return finish({ sent: true });
        }
      }
    });

    socket.on("timeout", () => finish({ sent: false, reason: "timeout" }));
    socket.on("error", () => finish({ sent: false, reason: "connection_error" }));
  });
}

async function sendWhatsAppAlert(record) {
  if (!WHATSAPP_PHONE_NUMBER_ID || !WHATSAPP_ACCESS_TOKEN || !WHATSAPP_TO_NUMBER) {
    return { sent: false, reason: "not_configured" };
  }

  const textBody = [
    `*Vivaha Atelier — New Inquiry* (${record.id})`,
    `*Couple:* ${record.names}`,
    `*Phone:* ${record.phone}`,
    `*Date & City:* ${record.date}`,
    `*Focus:* ${record.collection}`,
    ...(record.notes ? [`*Notes:* ${record.notes}`] : [])
  ].join("\n");

  try {
    const res = await fetch(`https://graph.facebook.com/v20.0/${encodeURIComponent(WHATSAPP_PHONE_NUMBER_ID)}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: WHATSAPP_TO_NUMBER,
        type: "text",
        text: { preview_url: false, body: textBody }
      }),
      signal: AbortSignal.timeout(8000)
    });
    return res.ok ? { sent: true } : { sent: false, reason: `http_${res.status}` };
  } catch {
    return { sent: false, reason: "network_error" };
  }
}

async function dispatchAlerts(recordId) {
  const list = readInquiries();
  const record = list.find((item) => item.id === recordId);
  if (!record) return;

  const [gmailResult, whatsappResult] = await Promise.all([
    sendGmailAlert(record),
    sendWhatsAppAlert(record)
  ]);

  const freshList = readInquiries();
  const target = freshList.find((item) => item.id === recordId);
  if (target) {
    target.notifications = {
      gmail: gmailResult.sent ? "sent" : gmailResult.reason,
      whatsapp: whatsappResult.sent ? "sent" : whatsappResult.reason
    };
    writeInquiries(freshList);
  }
}

function serveStatic(req, res, urlPath) {
  if (urlPath.includes("\\") || urlPath.includes("\0")) {
    setSecurityHeaders(req, res, false);
    res.writeHead(403);
    return res.end("Forbidden");
  }

  let relPath = STATIC_FILES.get(urlPath) || null;

  if (!relPath && /^\/assets\/[a-z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(urlPath)) {
    relPath = urlPath.slice(1);
  }

  if (!relPath) {
    const isSensitive =
      urlPath.startsWith("/data") ||
      urlPath === "/server.js" ||
      urlPath === "/package.json" ||
      urlPath === "/vercel.json" ||
      urlPath.startsWith("/.env");
    setSecurityHeaders(req, res, false);
    res.writeHead(isSensitive ? 403 : 404);
    return res.end(isSensitive ? "Forbidden" : "Not Found");
  }

  const filePath = path.resolve(ROOT_DIR, relPath);
  if (!filePath.startsWith(ROOT_DIR + path.sep)) {
    setSecurityHeaders(req, res, false);
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      setSecurityHeaders(req, res, false);
      res.writeHead(404);
      return res.end("Not Found");
    }

    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_TYPES[ext];
    if (!mime) {
      setSecurityHeaders(req, res, false);
      res.writeHead(403);
      return res.end("Forbidden");
    }

    setSecurityHeaders(req, res, ext === ".html");
    res.writeHead(200, {
      "Content-Type": mime,
      "Content-Length": stats.size,
      "Cache-Control": ext === ".html" || ext === ".js" ? "no-cache" : "public, max-age=86400"
    });
    if (req.method === "HEAD") {
      return res.end();
    }
    fs.createReadStream(filePath).pipe(res);
  });
}

async function handleRequest(req, res) {
  try {
    let url;
    try {
      url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    } catch {
      return sendJson(req, res, 400, { error: "Malformed request URL" });
    }

    const pathname = url.pathname;
    const method = req.method || "GET";
    const ip = getClientIp(req);

    if (method === "OPTIONS" && pathname.startsWith("/api/")) {
      setSecurityHeaders(req, res, false);
      res.writeHead(204);
      return res.end();
    }

    if (method === "GET" && pathname === "/api/health") {
      return sendJson(req, res, 200, {
        ok: true,
        service: "vivaha-atelier",
        gmailAutoEnabled: Boolean(GMAIL_USER && GMAIL_APP_PASSWORD),
        whatsappAutoEnabled: Boolean(WHATSAPP_PHONE_NUMBER_ID && WHATSAPP_ACCESS_TOKEN),
        timestamp: new Date().toISOString()
      });
    }

    if (method === "GET" && pathname === "/api/config") {
      return sendJson(req, res, 200, {
        whatsappNumber: OWNER_WHATSAPP,
        contactEmail: OWNER_EMAIL,
        gmailAutoEnabled: Boolean(GMAIL_USER && GMAIL_APP_PASSWORD),
        whatsappAutoEnabled: Boolean(WHATSAPP_PHONE_NUMBER_ID && WHATSAPP_ACCESS_TOKEN)
      });
    }

    if (method === "GET" && pathname === "/api/csrf-token") {
      const rawToken = crypto.randomBytes(24).toString("base64url");
      const signed = signValue(rawToken);
      return sendJson(
        req,
        res,
        200,
        { csrfToken: signed },
        { "Set-Cookie": `vivaha_csrf=${encodeURIComponent(signed)}; ${cookieFlags(req, 7200)}` }
      );
    }

    if (method === "POST" && pathname === "/api/inquiries") {
      const rl = checkRateLimit(`inq:${ip}`, 8, 15 * 60 * 1000);
      if (!rl.allowed) {
        return sendJson(
          req,
          res,
          429,
          { error: "Too many inquiry attempts. Please wait a few minutes before trying again." },
          { "Retry-After": String(rl.retryAfterSec) }
        );
      }

      if (!verifyCsrf(req)) {
        return sendJson(req, res, 403, { error: "Security token expired or invalid. Please refresh and try again." });
      }

      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(req, res, err.status || 400, { error: err.message });
      }

      if (body.website && String(body.website).trim() !== "") {
        return sendJson(req, res, 201, { ok: true, referenceId: "VIVA-000000" });
      }

      const names = cleanText(body.names, 100);
      const phone = cleanText(body.phone, 30);
      const email = cleanText(body.email || "", 120);
      const date = cleanText(body.date, 80);
      const collection = cleanText(body.collection, 60);
      const notes = cleanText(body.notes || "", 1000);

      if (names.length < 2) {
        return sendJson(req, res, 400, { error: "Please enter the bride and groom names." });
      }
      const digitsOnly = phone.replace(/\D/g, "");
      if (!/^[+\d\s()-]{7,25}$/.test(phone) || digitsOnly.length < 7 || digitsOnly.length > 15) {
        return sendJson(req, res, 400, { error: "Please enter a valid phone or WhatsApp number (7-15 digits)." });
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(req, res, 400, { error: "Please enter a valid email address." });
      }
      if (date.length < 3) {
        return sendJson(req, res, 400, { error: "Please specify your target wedding month and city." });
      }
      if (!ALLOWED_COLLECTIONS.has(collection)) {
        return sendJson(req, res, 400, { error: "Please select a valid event focus." });
      }

      const referenceId = `VIVA-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
      const record = {
        id: referenceId,
        names,
        phone,
        email,
        date,
        collection,
        notes,
        status: "new",
        notifications: {
          gmail: GMAIL_USER && GMAIL_APP_PASSWORD ? "pending" : "not_configured",
          whatsapp: WHATSAPP_PHONE_NUMBER_ID && WHATSAPP_ACCESS_TOKEN ? "pending" : "not_configured"
        },
        createdAt: new Date().toISOString()
      };

      const list = readInquiries();
      list.unshift(record);
      writeInquiries(list);

      if (IS_VERCEL) {
        await dispatchAlerts(referenceId).catch(() => {});
      } else {
        dispatchAlerts(referenceId).catch(() => {});
      }

      return sendJson(req, res, 201, {
        ok: true,
        referenceId,
        message: "Your wedding inquiry has been securely saved."
      });
    }

    if (method === "POST" && pathname === "/api/admin/login") {
      const rl = checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
      if (!rl.allowed) {
        return sendJson(
          req,
          res,
          429,
          { error: "Too many login attempts. Try again later." },
          { "Retry-After": String(rl.retryAfterSec) }
        );
      }
      if (!verifyCsrf(req)) {
        return sendJson(req, res, 403, { error: "Invalid CSRF token. Refresh the page." });
      }

      let body;
      try {
        body = await readJsonBody(req, 4096);
      } catch (err) {
        return sendJson(req, res, err.status || 400, { error: err.message });
      }

      const passcode = typeof body.passcode === "string" ? body.passcode : "";
      if (passcode.length === 0 || passcode.length > 128) {
        return sendJson(req, res, 401, { error: "Incorrect passcode." });
      }

      const candidateHash = crypto.scryptSync(passcode, ADMIN_SALT, 64);
      if (!crypto.timingSafeEqual(candidateHash, ADMIN_HASH)) {
        return sendJson(req, res, 401, { error: "Incorrect passcode." });
      }

      const sessionPayload = Buffer.from(
        JSON.stringify({ role: "admin", exp: Date.now() + 4 * 60 * 60 * 1000 })
      ).toString("base64url");
      const signedSession = signValue(sessionPayload);

      return sendJson(
        req,
        res,
        200,
        { ok: true },
        { "Set-Cookie": `vivaha_admin=${encodeURIComponent(signedSession)}; ${cookieFlags(req, 14400)}` }
      );
    }

    if (method === "POST" && pathname === "/api/admin/logout") {
      if (!verifyCsrf(req)) {
        return sendJson(req, res, 403, { error: "Invalid CSRF token." });
      }
      return sendJson(
        req,
        res,
        200,
        { ok: true },
        { "Set-Cookie": `vivaha_admin=; ${cookieFlags(req, 0)}` }
      );
    }

    if (method === "GET" && pathname === "/api/admin/inquiries") {
      if (!isAdminAuthenticated(req)) {
        return sendJson(req, res, 401, { error: "Unauthorized" });
      }
      return sendJson(req, res, 200, { inquiries: readInquiries() });
    }

    if (pathname.startsWith("/api/admin/inquiries/")) {
      if (!isAdminAuthenticated(req)) {
        return sendJson(req, res, 401, { error: "Unauthorized" });
      }
      if (!verifyCsrf(req)) {
        return sendJson(req, res, 403, { error: "Invalid CSRF token." });
      }

      let id;
      try {
        id = decodeURIComponent(pathname.slice("/api/admin/inquiries/".length));
      } catch {
        return sendJson(req, res, 400, { error: "Invalid inquiry ID." });
      }

      if (!/^VIVA-[A-F0-9]{6}$/.test(id)) {
        return sendJson(req, res, 400, { error: "Invalid inquiry ID format." });
      }

      if (method === "PATCH") {
        let body;
        try {
          body = await readJsonBody(req, 4096);
        } catch (err) {
          return sendJson(req, res, err.status || 400, { error: err.message });
        }
        if (!ALLOWED_STATUSES.has(body.status)) {
          return sendJson(req, res, 400, { error: "Invalid status value." });
        }
        const list = readInquiries();
        const target = list.find((item) => item.id === id);
        if (!target) return sendJson(req, res, 404, { error: "Inquiry not found." });
        target.status = body.status;
        target.updatedAt = new Date().toISOString();
        writeInquiries(list);
        return sendJson(req, res, 200, { ok: true, inquiry: target });
      }

      if (method === "DELETE") {
        const list = readInquiries();
        const next = list.filter((item) => item.id !== id);
        if (next.length === list.length) {
          return sendJson(req, res, 404, { error: "Inquiry not found." });
        }
        writeInquiries(next);
        return sendJson(req, res, 200, { ok: true });
      }
    }

    if (pathname.startsWith("/api/")) {
      return sendJson(req, res, 404, { error: "Endpoint not found" });
    }

    if (method !== "GET" && method !== "HEAD") {
      setSecurityHeaders(req, res, false);
      res.writeHead(405);
      return res.end("Method Not Allowed");
    }

    return serveStatic(req, res, pathname);
  } catch (err) {
    console.error("Unhandled request error:", err);
    if (!res.headersSent) {
      return sendJson(req, res, 500, { error: "Internal server error" });
    }
    res.end();
  }
}

module.exports = handleRequest;

if (require.main === module && !IS_VERCEL) {
  const server = http.createServer(handleRequest);
  server.requestTimeout = 10000;
  server.headersTimeout = 5000;
  server.keepAliveTimeout = 5000;

  server.listen(PORT, HOST, () => {
    console.log(`Vivaha Atelier server listening at http://${HOST}:${PORT}`);
    console.log(`Admin portal: http://${HOST}:${PORT}/admin`);
  });
}
