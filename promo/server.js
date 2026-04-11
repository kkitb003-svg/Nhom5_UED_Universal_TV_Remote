const http = require("http");
const fs = require("fs");
const path = require("path");

const HOST = "127.0.0.1";
const PORT = 4173;
const ROOT = __dirname;

const CONTENT_TYPES = {
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".mp3": "audio/mpeg",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".webp": "image/webp"
};

function sendFile(response, filePath) {
    fs.readFile(filePath, (error, data) => {
        if (error) {
            response.writeHead(error.code === "ENOENT" ? 404 : 500, {
                "Content-Type": "text/plain; charset=utf-8"
            });
            response.end(error.code === "ENOENT" ? "Not found" : "Server error");
            return;
        }

        response.writeHead(200, {
            "Content-Type": CONTENT_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream",
            "Cache-Control": "no-store"
        });
        response.end(data);
    });
}

const server = http.createServer((request, response) => {
    const requestPath = decodeURIComponent((request.url || "/").split("?")[0]);
    const normalizedPath = requestPath === "/" ? "/index.html" : requestPath;
    const targetPath = path.normalize(path.join(ROOT, normalizedPath));

    if (!targetPath.startsWith(ROOT)) {
        response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Forbidden");
        return;
    }

    fs.stat(targetPath, (error, stats) => {
        if (!error && stats.isDirectory()) {
            sendFile(response, path.join(targetPath, "index.html"));
            return;
        }

        sendFile(response, targetPath);
    });
});

server.listen(PORT, HOST, () => {
    console.log("Universal TV Remote promo is running:");
    console.log(`http://${HOST}:${PORT}`);
});
