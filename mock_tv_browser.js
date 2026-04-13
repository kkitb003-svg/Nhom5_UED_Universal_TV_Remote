/**
 * Mock TV Browser - Nhận stream từ Cast và Mirror
 * 
 * Run:
 *   node mock_tv_browser.js
 *
 * Port 8888 → Media Cast Preview (hình ảnh/video)
 * Port 8889 → Screen Mirror Viewer (MJPEG stream)
 */

const http = require('http');
const os = require('os');

// ── HTML templates ─────────────────────────────────────────────────────────────

function getCastPreviewPage() {
    return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Media Cast</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            background: #1a1a2e;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            color: #fff;
        }
        .container { max-width: 95vw; max-height: 95vh; text-align: center; }
        .title { font-size: 2rem; color: #00d4ff; margin-bottom: 1rem; }
        .media-container {
            background: #000;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 10px 40px rgba(0,212,255,0.2);
            max-height: 85vh;
        }
        img, video { max-width: 100%; max-height: 85vh; display: block; }
        .status { margin-top: 1rem; color: #00d4ff; font-size: 0.9rem; }
        .loading { padding: 3rem; color: #666; font-size: 1.5rem; }
    </style>
</head>
<body>
    <div class="container">
        <h1 class="title">Media Cast</h1>
        <div class="media-container" id="mediaContainer">
            <div class="loading">Dang cho media tu dien thoai...</div>
        </div>
        <div class="status">Da san sang nhan stream</div>
    </div>
    <script>
        // Reload sau 30s neu khong co media
        setTimeout(() => location.reload(), 30000);
    </script>
</body>
</html>`;
}

function getIdlePage(port) {
    return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>TV Browser</title>
    <style>
        body {
            background: #1a1a2e;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-family: -apple-system, BlinkMacSystemFont, sans-serif;
            color: #fff;
        }
        .icon { font-size: 5rem; margin-bottom: 1rem; }
        h1 { font-size: 2rem; color: #00d4ff; margin-bottom: 0.5rem; }
        p { color: #888; font-size: 1.1rem; text-align: center; }
        .info {
            margin-top: 2rem;
            padding: 1.5rem;
            background: rgba(0,212,255,0.1);
            border-radius: 12px;
            color: #00d4ff;
            max-width: 400px;
        }
        code { background: rgba(0,0,0,0.3); padding: 0.2rem 0.5rem; border-radius: 4px; }
    </style>
</head>
<body>
    <div class="icon">📺</div>
    <h1>TV Browser Ready</h1>
    <p>Cho phep app mo trinh duyet nay<br/>de nhan media stream</p>
    <div class="info">
        <p>Port: <code>:${port}</code></p>
        <p style="margin-top: 1rem; color: #888; font-size: 0.9rem;">
            Dang doi du lieu tu dien thoai...
        </p>
    </div>
</body>
</html>`;
}

// ── Shared state ───────────────────────────────────────────────────────────────
let latestImageBuffer = null;

// ── Cast Server (port 8888) ───────────────────────────────────────────────────
function createCastServer() {
    const server = http.createServer((req, res) => {
        const url = req.url.split('?')[0];
        console.log(`[Cast :8888] ${req.method} ${url}`);

        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

        if (req.method === 'OPTIONS') {
            res.writeHead(200);
            res.end();
            return;
        }

        // Root/preview - hien thi trang cho
        if (url === '/' || url === '/preview' || url === '') {
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(getIdlePage(8888));
            return;
        }

        // Nhan image data
        if (url === '/image' && req.method === 'POST') {
            let body = [];
            req.on('data', chunk => body.push(chunk));
            req.on('end', () => {
                latestImageBuffer = Buffer.concat(body);
                console.log(`[Cast] Received: ${latestImageBuffer.length} bytes`);
                
                // Tra ve HTML hien thi image
                const base64 = latestImageBuffer.toString('base64');
                const html = `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Media Cast</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            background: #000;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        img { max-width: 100%; max-height: 100vh; object-fit: contain; }
    </style>
</head>
<body>
    <img src="data:image/jpeg;base64,${base64}" />
</body>
</html>`;
                res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(html);
            });
            return;
        }

        // Favicon
        if (url === '/favicon.ico') {
            res.writeHead(204);
            res.end();
            return;
        }

        res.writeHead(404);
        res.end('Not found');
    });

    return server;
}

// ── Mirror Server (port 8889) ─────────────────────────────────────────────────
function createMirrorServer() {
    const server = http.createServer((req, res) => {
        const url = req.url.split('?')[0];
        console.log(`[Mirror :8889] ${req.method} ${url}`);

        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

        if (req.method === 'OPTIONS') {
            res.writeHead(200);
            res.end();
            return;
        }

        // Root/viewer - hien thi trang cho
        if (url === '/' || url === '/viewer' || url === '') {
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(getIdlePage(8889));
            return;
        }

        // MJPEG stream endpoint
        if (url === '/stream') {
            res.writeHead(200, {
                'Content-Type': 'multipart/x-mixed-replace; boundary=frame',
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache',
                'Connection': 'keep-alive',
                'X-Accel-Buffering': 'no',
            });

            console.log('[Mirror] Client connected to stream');
            
            // Gui frame test ngay
            const testFrame = generateTestJpeg();
            res.write('--frame\r\n');
            res.write('Content-Type: image/jpeg\r\n');
            res.write(`Content-Length: ${testFrame.length}\r\n\r\n`);
            res.write(testFrame);
            res.write('\r\n');

            // Gui frames dinh ky
            let frameCount = 0;
            const interval = setInterval(() => {
                if (res.writableEnded) {
                    clearInterval(interval);
                    return;
                }
                const frame = latestImageBuffer || generateTestJpeg(frameCount++);
                res.write('--frame\r\n');
                res.write('Content-Type: image/jpeg\r\n');
                res.write(`Content-Length: ${frame.length}\r\n\r\n`);
                res.write(frame);
                res.write('\r\n');
            }, 100); // 10 fps

            req.on('close', () => {
                clearInterval(interval);
                console.log('[Mirror] Client disconnected');
            });
            return;
        }

        res.writeHead(404);
        res.end('Not found');
    });

    return server;
}

// ── Generate test JPEG ────────────────────────────────────────────────────────
function generateTestJpeg(count = 0) {
    // Test JPEG 1x1 pixel
    return Buffer.from([
        0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01,
        0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43,
        0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08, 0x07, 0x07, 0x07, 0x09,
        0x09, 0x08, 0x0A, 0x0C, 0x14, 0x0D, 0x0C, 0x0B, 0x0B, 0x0C, 0x19, 0x12,
        0x13, 0x0F, 0x14, 0x1D, 0x1A, 0x1F, 0x1E, 0x1D, 0x1A, 0x1C, 0x1C, 0x20,
        0x24, 0x2E, 0x27, 0x20, 0x22, 0x2C, 0x23, 0x1C, 0x1C, 0x28, 0x37, 0x29,
        0x2C, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1F, 0x27, 0x39, 0x3D, 0x38, 0x32,
        0x3C, 0x2E, 0x33, 0x34, 0x32, 0xFF, 0xC0, 0x00, 0x0B, 0x08, 0x00, 0x01,
        0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0xFF, 0xC4, 0x00, 0x1F, 0x00, 0x00,
        0x01, 0x05, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x00, 0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08,
        0x09, 0x0A, 0x0B, 0xFF, 0xC4, 0x00, 0xB5, 0x10, 0x00, 0x02, 0x01, 0x03,
        0x03, 0x02, 0x04, 0x03, 0x05, 0x05, 0x04, 0x04, 0x00, 0x00, 0x01, 0x7D,
        0x01, 0x02, 0x03, 0x00, 0x04, 0x11, 0x05, 0x12, 0x21, 0x31, 0x41, 0x06,
        0x13, 0x51, 0x61, 0x07, 0x22, 0x71, 0x14, 0x32, 0x81, 0x91, 0xA1, 0x08,
        0x23, 0x42, 0xB1, 0xC1, 0x15, 0x52, 0xD1, 0xF0, 0x24, 0x33, 0x62, 0x72,
        0x82, 0x09, 0x0A, 0x16, 0x17, 0x18, 0x19, 0x1A, 0x25, 0x26, 0x27, 0x28,
        0x29, 0x2A, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3A, 0x43, 0x44, 0x45,
        0x46, 0x47, 0x48, 0x49, 0x4A, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59,
        0x5A, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69, 0x6A, 0x73, 0x74, 0x75,
        0x76, 0x77, 0x78, 0x79, 0x7A, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89,
        0x8A, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9A, 0xA2, 0xA3,
        0xA4, 0xA5, 0xA6, 0xA7, 0xA8, 0xA9, 0xAA, 0xB2, 0xB3, 0xB4, 0xB5, 0xB6,
        0xB7, 0xB8, 0xB9, 0xBA, 0xC2, 0xC3, 0xC4, 0xC5, 0xC6, 0xC7, 0xC8, 0xC9,
        0xCA, 0xD2, 0xD3, 0xD4, 0xD5, 0xD6, 0xD7, 0xD8, 0xD9, 0xDA, 0xE1, 0xE2,
        0xE3, 0xE4, 0xE5, 0xE6, 0xE7, 0xE8, 0xE9, 0xEA, 0xF1, 0xF2, 0xF3, 0xF4,
        0xF5, 0xF6, 0xF7, 0xF8, 0xF9, 0xFA, 0xFF, 0xDA, 0x00, 0x08, 0x01, 0x01,
        0x00, 0x00, 0x3F, 0x00, 0xFB, 0xD5, 0xDB, 0x20, 0xA8, 0xA2, 0x80, 0x0A,
        0xFF, 0xD9
    ]);
}

// ── Start servers ─────────────────────────────────────────────────────────────
const castServer = createCastServer();
const mirrorServer = createMirrorServer();

castServer.listen(8888, '0.0.0.0', () => {
    console.log('✅ Cast Server   started on port 8888');
});

mirrorServer.listen(8889, '0.0.0.0', () => {
    console.log('✅ Mirror Server started on port 8889');
});

// ── Print info ─────────────────────────────────────────────────────────────────
setTimeout(() => {
    const ips = Object.values(os.networkInterfaces()).flat()
        .filter(n => n.family === 'IPv4' && !n.internal)
        .map(n => n.address);

    console.log('\n' + '='.repeat(60));
    console.log('📺  Mock TV Browser - San sang nhan Cast & Mirror!');
    console.log('='.repeat(60));
    console.log('\nIP may tinh:');
    ips.forEach(ip => console.log(`  ➜  ${ip}`));
    
    console.log('\n📌 Mo trinh duyet tren cung mang WiFi:');
    console.log('   Cast:   http://' + (ips[0] || 'localhost') + ':8888');
    console.log('   Mirror: http://' + (ips[0] || 'localhost') + ':8889');
    
    console.log('\n📌 Hoac mo truc tiep:');
    console.log('   http://localhost:8888  (Cast)');
    console.log('   http://localhost:8889  (Mirror)');
    
    console.log('\n📌 Loi thuong gap:');
    console.log('   - Cast loi: kiem tra firewall/port 8888');
    console.log('   - Mirror loi: MediaProjection khong hoat dong tren Emulator');
    console.log('     (can test tren dien thoai thuc)');
    console.log('='.repeat(60) + '\n');
}, 300);
