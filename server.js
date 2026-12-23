import { createServer } from "node:http";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { fileURLToPath } from "node:url";
import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import wisp from "wisp-server-node";
import { uvPath } from "@titaniumnetwork-dev/ultraviolet";
import { baremuxPath } from "@mercuryworkshop/bare-mux/node";

const dir = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const epoxyPath = dir("./node_modules/@mercuryworkshop/epoxy-transport/dist/");
const erudaPath = dir("./node_modules/eruda/");

// Optional password gate: set the PASSWORD environment variable to enable it.
const PASSWORD = process.env.PASSWORD || "";
const sessionToken = PASSWORD
  ? createHmac("sha256", randomBytes(32)).update("hx-auth-v1").digest("hex")
  : "";
const sha = (s) => createHash("sha256").update(String(s)).digest();

function cookieOk(header = "") {
  if (!PASSWORD) return true;
  const m = /(?:^|;\s*)hx_auth=([a-f0-9]+)/.exec(header);
  if (!m) return false;
  const a = Buffer.from(m[1]);
  const b = Buffer.from(sessionToken);
  return a.length === b.length && timingSafeEqual(a, b);
}

const fastify = Fastify({
  trustProxy: true,
  serverFactory: (handler) =>
    createServer(handler).on("upgrade", (req, socket, head) => {
      if (!cookieOk(req.headers.cookie) || !req.url.endsWith("/wisp/")) {
        socket.destroy();
        return;
      }
      wisp.routeRequest(req, socket, head);
    }),
});

fastify.addHook("onRequest", async (req, reply) => {
  if (!PASSWORD) return;
  const path = req.url.split("?")[0];
  if (path === "/login.html" || path === "/api/login") return;
  if (cookieOk(req.headers.cookie)) return;
  if (req.method === "GET" && (req.headers.accept || "").includes("text/html")) {
    return reply.redirect("/login.html");
  }
  return reply.code(401).send({ error: "login required" });
});

const attempts = new Map();
fastify.post("/api/login", async (req, reply) => {
  if (!PASSWORD) return { ok: true };
  const now = Date.now();
  const rec = attempts.get(req.ip) ?? { n: 0, t: now };
  if (now - rec.t > 60_000) { rec.n = 0; rec.t = now; }
  if (rec.n >= 8) return reply.code(429).send({ ok: false, error: "Too many attempts. Wait a minute." });
  rec.n++;
  attempts.set(req.ip, rec);
  const pw = typeof req.body?.password === "string" ? req.body.password : "";
  if (!timingSafeEqual(sha(pw), sha(PASSWORD))) return reply.code(401).send({ ok: false, error: "Wrong password." });
  const secure = req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
  reply.header("Set-Cookie", `hx_auth=${sessionToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${secure}`);
  return { ok: true };
});

fastify.register(fastifyStatic, { root: dir("./public/"), decorateReply: true });
fastify.register(fastifyStatic, { root: uvPath, prefix: "/uv/", decorateReply: false });
fastify.register(fastifyStatic, { root: epoxyPath, prefix: "/epoxy/", decorateReply: false });
fastify.register(fastifyStatic, { root: baremuxPath, prefix: "/baremux/", decorateReply: false });
fastify.register(fastifyStatic, { root: erudaPath, prefix: "/eruda/", decorateReply: false });

const port = Number(process.env.PORT) || 8080;
await fastify.listen({ port, host: "0.0.0.0" });
console.log(`Proxy listening on :${port}${PASSWORD ? " (password protected)" : ""}`);
