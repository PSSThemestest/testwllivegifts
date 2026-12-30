const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 8765;
const ROOT_DIR = __dirname;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webm": "video/webm",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  let relPath = urlPath === "/" ? "/index.html" : urlPath;
  if (relPath.endsWith("/")) relPath += "index.html";
  const fullPath = path.resolve(ROOT_DIR, "." + relPath);
  if (!fullPath.startsWith(ROOT_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404); res.end("Not found"); return;
  }
  const stat = fs.statSync(fullPath);
  const ct = MIME[path.extname(fullPath).toLowerCase()] || "application/octet-stream";
  const range = req.headers.range;
  if (range) {
    const [s, e] = range.replace(/bytes=/, "").split("-");
    const start = parseInt(s, 10);
    const end = e ? parseInt(e, 10) : stat.size - 1;
    res.writeHead(206, { "Content-Range": `bytes ${start}-${end}/${stat.size}`, "Accept-Ranges": "bytes", "Content-Length": end - start + 1, "Content-Type": ct });
    fs.createReadStream(fullPath, { start, end }).pipe(res);
  } else {
    res.writeHead(200, { "Content-Length": stat.size, "Content-Type": ct, "Accept-Ranges": "bytes" });
    fs.createReadStream(fullPath).pipe(res);
  }
}).listen(PORT, "127.0.0.1", () => console.log(`Running at http://localhost:${PORT}/`));
