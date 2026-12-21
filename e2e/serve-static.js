// Tiny static server with SPA fallback, for running the built frontend next to an API on another port.
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.resolve(process.argv[2] || "../frontend/build"), port = Number(process.argv[3] || 3100);
const types = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".txt": "text/plain" };
// Like the beta host, apply the "/*" block of a _headers file when the build has one.
const hdr = {};
if (fs.existsSync(path.join(root, "_headers"))) {
  let on = false;
  for (const l of fs.readFileSync(path.join(root, "_headers"), "utf8").split("\n")) {
    if (/^\S/.test(l)) on = l.trim() === "/*"; else if (on && l.includes(":")) { const i = l.indexOf(":"); hdr[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }
  }
}
http.createServer((req, res) => {
  let p = path.join(root, decodeURIComponent(req.url.split("?")[0]));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) p = path.join(root, "index.html");
  res.writeHead(200, { ...hdr, "content-type": types[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`serving ${root} on http://127.0.0.1:${port}`));
