/**
 * Mock Samsung Smart TV Server
 * Simulates a Samsung 2023 Smart TV for testing without real hardware.
 *
 * Run:
 *   npm install selfsigned   (first time only)
 *   node mock_tv.js
 *
 * Port 8001 → HTTP + WS  (REST API + plain WebSocket)
 * Port 8002 → HTTPS + WSS (Secure WebSocket, required for 2016+ Samsung TVs)
 */

const http  = require('http');
const https = require('https');
const crypto = require('crypto');
const os    = require('os');

// ── Generate self-signed cert for WSS ────────────────────────────────────────
let sslOptions = null;
try {
    const selfsigned = require('selfsigned');
    const attrs = [{ name: 'commonName', value: 'localhost' }];
    const pems  = selfsigned.generate(attrs, { days: 365, keySize: 2048 });
    sslOptions  = { key: pems.private, cert: pems.cert };
    console.log('🔑 SSL cert generated (WSS/8002 enabled)');
} catch (_) {
    console.warn('⚠️  Package "selfsigned" not found. Only WS/8001 will run.');
    console.warn('   Run: npm install selfsigned   to enable WSS/8002');
}

// ── WebSocket helpers ─────────────────────────────────────────────────────────
function wsFrame(data) {
    const json = JSON.stringify(data);
    const len  = Buffer.byteLength(json);
    const ext  = len < 126 ? 0 : 2;
    const buf  = Buffer.alloc(2 + ext + len);
    buf.writeUInt8(0b10000001, 0);
    buf.writeUInt8(len < 126 ? len : 126, 1);
    if (ext === 2) buf.writeUInt16BE(len, 2);
    buf.write(json, 2 + ext);
    return buf;
}

function decodeFrame(buffer) {
    if (buffer.length < 2) return null;
    const masked = (buffer[1] & 0x80) !== 0;
    let len = buffer[1] & 0x7f;
    let off = 2;
    if (len === 126) { len = buffer.readUInt16BE(2); off = 4; }
    else if (len === 127) { off = 10; }
    const mask = masked ? buffer.slice(off, off + 4) : null;
    if (masked) off += 4;
    const payload = Buffer.from(buffer.slice(off, off + len));
    if (mask) for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i % 4];
    return payload.toString('utf8');
}

// ── WebSocket upgrade handler ─────────────────────────────────────────────────
function onUpgrade(req, socket) {
    if (!req.url.startsWith('/api/v2/channels/samsung.remote.control')) {
        socket.destroy(); return;
    }
    const key    = req.headers['sec-websocket-key'];
    const accept = crypto.createHash('sha1')
        .update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11', 'binary')
        .digest('base64');

    socket.write(
        'HTTP/1.1 101 Switching Protocols\r\n' +
        'Upgrade: websocket\r\n' +
        'Connection: Upgrade\r\n' +
        `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
    );

    const proto = socket.encrypted ? 'WSS' : 'WS ';
    console.log(`\n[${proto}] ✅ App connected!`);

    // Samsung sends ms.channel.connect shortly after handshake
    setTimeout(() => {
        socket.write(wsFrame({
            event: 'ms.channel.connect',
            data:  { token: '88888888', clients: [], id: 'mock-tv', name: 'MockTV' }
        }));
    }, 150);

    socket.on('data', buf => {
        const msg = decodeFrame(buf);
        if (!msg) return;
        try {
            const j = JSON.parse(msg);
            if (j.method === 'ms.remote.control' && j.params?.Cmd === 'Click') {
                console.log(`[${proto}] 👆 KEY: ${j.params.DataOfCmd}`);
            } else {
                console.log(`[${proto}] MSG: ${msg.slice(0, 100)}`);
            }
        } catch (_) {}
    });
    socket.on('end',   () => console.log(`[${proto}] ❌ App disconnected`));
    socket.on('error', () => {});
}

// ── HTTP request handler ──────────────────────────────────────────────────────
const APPS = [
    { appId: '111299001912',  name: 'YouTube',     version: '3.0', running: false, visible: true },
    { appId: '3201412000214', name: 'Netflix',     version: '4.0', running: false, visible: true },
    { appId: '3202011022079', name: 'Disney+',     version: '1.0', running: false, visible: true },
    { appId: '3201606009684', name: 'Prime Video', version: '2.0', running: false, visible: true },
    { appId: '3201512006785', name: 'Spotify',     version: '1.5', running: false, visible: true },
    { appId: '3202103000199', name: 'TikTok',      version: '1.0', running: false, visible: true },
];

function onRequest(req, res) {
    const method = req.method;
    const url    = req.url.split('?')[0];
    console.log(`[HTTP] ${method} ${url}`);

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'application/json');

    if (method === 'OPTIONS') { res.writeHead(200); res.end(); return; }

    if (url === '/api/v2' || url === '/api/v2/') {
        res.writeHead(200);
        res.end(JSON.stringify({
            device: {
                name: '[TV] Samsung Mock 6 Series (43)',
                wifiMac: '7C:64:56:99:88:57',
                modelYear: '2015',
                type: 'Samsung SmartTV 2015'
            }
        }));

    } else if (url === '/api/v2/applications') {
        res.writeHead(200);
        res.end(JSON.stringify({ data: APPS }));

    } else if (url.startsWith('/api/v2/applications/') && url.endsWith('/icon')) {
        // Return a 1×1 transparent PNG as placeholder icon
        const px = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
        res.setHeader('Content-Type', 'image/png');
        res.writeHead(200);
        res.end(px);

    } else if (url.startsWith('/api/v2/applications/')) {
        let body = '';
        req.on('data', d => body += d);
        req.on('end', () => {
            const appId = url.split('/').pop();
            if (appId === 'org.tizen.browser') {
                console.log(`[CAST] Open browser: ${body}`);
            } else {
                const app = APPS.find(a => a.appId === appId);
                console.log(`[APP ] Launch: ${app?.name || appId}`);
            }
            res.writeHead(200);
            res.end(JSON.stringify({ status: 'ok' }));
        });
        return;
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Not found' }));
    }
}

// ── Start servers ─────────────────────────────────────────────────────────────
const httpServer = http.createServer(onRequest);
httpServer.on('upgrade', onUpgrade);
httpServer.listen(8001, '0.0.0.0', () =>
    console.log('✅ HTTP/WS   started on port 8001')
);

if (sslOptions) {
    const httpsServer = https.createServer(sslOptions, onRequest);
    httpsServer.on('upgrade', onUpgrade);
    httpsServer.listen(8002, '0.0.0.0', () =>
        console.log('✅ HTTPS/WSS started on port 8002')
    );
}

// ── Print instructions ────────────────────────────────────────────────────────
setTimeout(() => {
    const ips = Object.values(os.networkInterfaces()).flat()
        .filter(n => n.family === 'IPv4' && !n.internal)
        .map(n => n.address);

    console.log('\n' + '═'.repeat(52));
    console.log('📺  Mock TV đang chạy!');
    console.log('═'.repeat(52));
    console.log('IP máy tính:');
    ips.forEach(ip => console.log(`  ➜  ${ip}`));
    console.log('\nCách test:');
    console.log('  1. Mở app Universal TV Remote');
    console.log('  2. Bấm SCAN  →  chọn TV tìm thấy');
    console.log('     HOẶC bấm "Enter IP Manually" → nhập IP trên');
    console.log('  3. Cửa sổ này sẽ log các phím bấm');
    console.log('═'.repeat(52) + '\n');
}, 400);
