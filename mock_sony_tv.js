/**
 * Mock Sony BRAVIA / Google TV Server
 * Simulates a Sony Google TV (2019+) for testing without real hardware.
 */

const http = require('http');
const url  = require('url');
const os   = require('os');

// ── IRCC codes mapping ─────────────────────────────────────────────────────────
const IRCC_CODES = {
    "AAAAAQAAAAEAAABgAw==": "power",
    "AAAAAQAAAAEAAAA0Aw==": "left",
    "AAAAAQAAAAEAAAAzAw==": "right",
    "AAAAAQAAAAEAAAB0Aw==": "up",
    "AAAAAQAAAAEAAAB1Aw==": "down",
    "AAAAAQAAAAEAAABlAw==": "confirm",
    "AAAAAgAAAJcAAAAjAw==": "return",
    "AAAAAQAAAAEAAAASAw==": "volumeup",
    "AAAAAQAAAAEAAAATAw==": "volumedown",
    "AAAAAQAAAAEAAAAUAw==": "mute",
    "AAAAAgAAAJcAAAAaAw==": "play",
    "AAAAAgAAAJcAAAAZAw==": "pause",
    "AAAAAgAAAJcAAAAYAw==": "stop",
    "AAAAAgAAAJcAAAAbAw==": "rewind",
    "AAAAAgAAAJcAAAAcAw==": "forward",
    "AAAAAgAAAJcAAAAlAw==": "red",
    "AAAAAgAAAJcAAAAmAw==": "green",
    "AAAAAgAAAJcAAAAnAw==": "yellow",
    "AAAAAgAAAJcAAAAkAw==": "blue",
    "AAAAAQAAAAEAAAAJAw==": "num_0",
    "AAAAAQAAAAEAAAAAAw==": "num_1",
    "AAAAAQAAAAEAAAABAw==": "num_2",
    "AAAAAQAAAAEAAAACAw==": "num_3",
    "AAAAAQAAAAEAAAADAw==": "num_4",
    "AAAAAQAAAAEAAAAEAw==": "num_5",
    "AAAAAQAAAAEAAAAFAw==": "num_6",
    "AAAAAQAAAAEAAAAGAw==": "num_7",
    "AAAAAQAAAAEAAAAHAw==": "num_8",
    "AAAAAQAAAAEAAAAIAw==": "num_9",
};

// Google TV key codes
const GOOGLE_TV_KEYS = {
    "Home": "KEY_HOME",
    "Back": "KEY_BACK",
    "Up": "KEY_UP",
    "Down": "KEY_DOWN",
    "Left": "KEY_LEFT",
    "Right": "KEY_RIGHT",
    "Enter": "KEY_ENTER",
    "VolumeUp": "KEY_VOLUP",
    "VolumeDown": "KEY_VOLDOWN",
    "Mute": "KEY_MUTE",
    "Power": "KEY_POWER",
    "MediaPlay": "KEY_PLAY",
    "MediaPause": "KEY_PAUSE",
    "MediaStop": "KEY_STOP",
    "MediaFastForward": "KEY_FF",
    "MediaRewind": "KEY_REWIND",
};

// Apps list (matching Sony's format)
const APPS = [
    { appId: "111299001912", name: "YouTube", version: "3.0", running: false, visible: true },
    { appId: "3201412000214", name: "Netflix", version: "4.0", running: false, visible: true },
    { appId: "3202011022079", name: "Disney+", version: "1.0", running: false, visible: true },
    { appId: "3201606009684", name: "Prime Video", version: "2.0", running: false, visible: true },
    { appId: "3201512006785", name: "Spotify", version: "1.5", running: false, visible: true },
];

// ── Helpers ─────────────────────────────────────────────────────────────────────
function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', d => body += d);
        req.on('end', () => resolve(body));
        req.on('error', reject);
    });
}

function sendJson(res, status, data) {
    res.writeHead(status, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
    });
    res.end(JSON.stringify(data));
}

function sendXml(res, status, xml, contentType = 'text/xml; charset=utf-8') {
    res.writeHead(status, {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
    });
    res.end(xml);
}

// 1x1 transparent PNG placeholder
const ICON_PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

// ── Google TV Protocol (port 8008) ─────────────────────────────────────────────
async function handleGoogleTv(req, res, pathname) {
    console.log(`[Google TV :8008] ${req.method} ${pathname}`);

    if (req.method === 'OPTIONS') {
        res.writeHead(200, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
        });
        res.end();
        return;
    }

    // Device info endpoint
    if (pathname === '/setup/eureka_info') {
        sendJson(res, 200, {
            name: "Android TV (Mock)",
            friendly_name: "Mock Sony Google TV",
            model: "KD-55X75K",
            manufacturer: "Sony",
            wifi_mac: "AA:BB:CC:DD:EE:FF",
            eth_mac: "AA:BB:CC:DD:EE:01",
            platform: "BRAVIA",
            device_type: "TV",
            api_version: "1.0",
        });
        return;
    }

    // Key press endpoint
    if (pathname === '/input/keypress') {
        const body = await parseBody(req);
        try {
            const data = JSON.parse(body);
            console.log(`[Google TV] 👆 KEY: ${data.key}`);
            sendJson(res, 200, { success: true });
        } catch (e) {
            sendJson(res, 400, { error: 'Invalid JSON' });
        }
        return;
    }

    // App launch endpoint
    if (pathname === '/input/buoy') {
        const body = await parseBody(req);
        try {
            const data = JSON.parse(body);
            console.log(`[Google TV] 🚀 LAUNCH APP: ${data.app}`);
            sendJson(res, 200, { success: true });
        } catch (e) {
            sendJson(res, 400, { error: 'Invalid JSON' });
        }
        return;
    }

    // DIAL apps list
    if (pathname === '/dial/apps' || pathname === '/dial/ssdp/apps') {
        let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<apps>\n';
        APPS.forEach(app => {
            xml += `  <app id="${app.appId}" name="${app.name}"><state>available</state></app>\n`;
        });
        xml += '</apps>';
        sendXml(res, 200, xml);
        return;
    }

    // DIAL app launch
    const dialMatch = pathname.match(/^\/dial\/apps\/(.+)$/);
    if (dialMatch) {
        const appId = dialMatch[1];
        console.log(`[Google TV] 🚀 DIAL LAUNCH: ${appId}`);
        sendJson(res, 200, { success: true });
        return;
    }

    // SSDP notify
    if (pathname === '/ssdp/notify') {
        sendJson(res, 200, { status: 'ok' });
        return;
    }

    // Device description XML (SSDP)
    if (pathname === '/description.xml' || pathname === '/dd.xml') {
        const xml = `<?xml version="1.0" encoding="utf-8"?>
<root xmlns="urn:schemas-sony-com:av">
  <specVersion>
    <major>1</major>
    <minor>0</minor>
  </specVersion>
  <device>
    <deviceType>urn:dial-multiscreen-org:device:dial:1</deviceType>
    <friendlyName>Mock Sony Google TV</friendlyName>
    <manufacturer>Sony</manufacturer>
    <modelName>KD-55X75K</modelName>
    <UDN>uuid:12345678-1234-1234-1234-123456789012</UDN>
  </device>
</root>`;
        sendXml(res, 200, xml);
        return;
    }

    sendJson(res, 404, { error: 'Not found' });
}

// ── Legacy BRAVIA IP Control (port 80) ────────────────────────────────────────
async function handleLegacyBravia(req, res, pathname) {
    console.log(`[Legacy BRAVIA:80] ${req.method} ${pathname}`);

    if (req.method === 'OPTIONS') {
        res.writeHead(200, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, SOAPAction, X-Auth-PSK',
        });
        res.end();
        return;
    }

    // Device description XML
    if (pathname === '/description.xml') {
        const xml = `<?xml version="1.0" encoding="utf-8"?>
<root xmlns="urn:schemas-sony-com:av">
  <specVersion><major>1</major><minor>0</minor></specVersion>
  <device>
    <deviceType>urn:schemas-sony-com:service:SystemInfo:1</deviceType>
    <friendlyName>Mock Sony BRAVIA</friendlyName>
    <manufacturer>Sony</manufacturer>
    <modelName>KD-55X9000C</modelName>
    <UDN>uuid:87654321-4321-4321-4321-210987654321</UDN>
  </device>
</root>`;
        sendXml(res, 200, xml);
        return;
    }

    // SSDP device description
    if (pathname === '/ssdp/device-desc.xml' || pathname === '/dd.xml') {
        const xml = `<?xml version="1.0"?>
<root xmlns="urn:schemas-dial-multiscreen-org:device-1-0">
  <specVersion><major>1</major><minor>0</minor></specVersion>
  <device>
    <deviceType>urn:dial-multiscreen-org:device:dial:1</deviceType>
    <friendlyName>Mock Sony BRAVIA</friendlyName>
    <manufacturer>Sony</manufacturer>
    <modelName>KD-55X9000C</modelName>
  </device>
</root>`;
        sendXml(res, 200, xml);
        return;
    }

    // System API
    if (pathname === '/sony/system') {
        const body = await parseBody(req);
        try {
            const reqJson = JSON.parse(body);
            const method = reqJson.method;
            const id = reqJson.id || 1;

            if (method === 'getPowerStatus') {
                sendJson(res, 200, { result: [{ status: 'active' }], id });
                return;
            }

            if (method === 'getSystemInformation') {
                sendJson(res, 200, {
                    result: [{
                        name: "Mock Sony BRAVIA",
                        model: "KD-55X9000C",
                        macAddr: "AA:BB:CC:DD:EE:02",
                        serial: "MOCK12345678",
                        type: "TV",
                        product: "BRAVIA",
                    }],
                    id
                });
                return;
            }

            if (method === 'getRemoteControllerInfo') {
                const commands = Object.entries(IRCC_CODES).map(([value, name]) => ({
                    name: name,
                    value: value
                }));
                sendJson(res, 200, {
                    result: [{ product: ["BRAVIA"], families: [] }, commands],
                    id
                });
                return;
            }

            sendJson(res, 200, { result: [{}], id });
        } catch (e) {
            sendJson(res, 400, { error: 'Bad request' });
        }
        return;
    }

    // IRCC API (SOAP)
    if (pathname === '/sony/ircc') {
        const body = await parseBody(req);
        const match = body.match(/<IRCCCode>([^<]+)<\/IRCCCode>/);
        if (match) {
            const code = match[1];
            const keyName = IRCC_CODES[code] || 'unknown';
            console.log(`[BRAVIA] 👆 IRCC KEY: ${keyName}`);
        }
        const xml = `<?xml version="1.0"?>
<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" s:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/">
    <s:Body>
        <u:X_SendIRCCResponse xmlns:u="urn:schemas-sony-com:service:IRCC:1">
            <Result>OK</Result>
        </u:X_SendIRCCResponse>
    </s:Body>
</s:Envelope>`;
        sendXml(res, 200, xml);
        return;
    }

    // App Control API
    if (pathname === '/sony/appControl') {
        const body = await parseBody(req);
        try {
            const reqJson = JSON.parse(body);
            const method = reqJson.method;
            const id = reqJson.id || 1;

            if (method === 'getApplicationList') {
                const appList = [
                    { title: "YouTube", uri: "youtube.leanpay.v3" },
                    { title: "Netflix", uri: "netflix" },
                    { title: "Prime Video", uri: "amazon.amazonvideo" },
                    { title: "Disney+", uri: "com.disney.disneyplus" },
                    { title: "Spotify", uri: "spotify" },
                ].sort((a, b) => a.title.localeCompare(b.title));
                sendJson(res, 200, { result: [appList], id });
                return;
            }

            if (method === 'setActiveApp') {
                const params = reqJson.params;
                if (params && params[0] && params[0].uri) {
                    console.log(`[BRAVIA] 🚀 LAUNCH APP: ${params[0].uri}`);
                }
                sendJson(res, 200, { result: [{}], id });
                return;
            }

            sendJson(res, 200, { result: [{}], id });
        } catch (e) {
            sendJson(res, 400, { error: 'Bad request' });
        }
        return;
    }

    // Samsung-style API v2 (for compatibility)
    if (pathname === '/api/v2' || pathname === '/api/v2/') {
        sendJson(res, 200, {
            device: {
                name: '[TV] Mock Sony BRAVIA',
                wifiMac: 'AA:BB:CC:DD:EE:FF',
                modelYear: '2015',
                type: 'Sony SmartTV'
            }
        });
        return;
    }

    // App list
    if (pathname === '/api/v2/applications') {
        sendJson(res, 200, { data: APPS });
        return;
    }

    // App icon (placeholder PNG)
    const iconMatch = pathname.match(/^\/api\/v2\/applications\/(.+)\/icon$/);
    if (iconMatch) {
        res.writeHead(200, { 'Content-Type': 'image/png' });
        res.end(ICON_PNG);
        return;
    }

    // App launch
    const appLaunchMatch = pathname.match(/^\/api\/v2\/applications\/(.+)$/);
    if (appLaunchMatch) {
        const appId = appLaunchMatch[1];
        console.log(`[Legacy] 🚀 LAUNCH APP: ${appId}`);
        sendJson(res, 200, { status: 'ok' });
        return;
    }

    sendJson(res, 404, { error: 'Not found' });
}

// ── Start servers ──────────────────────────────────────────────────────────────
const googleTvServer = http.createServer((req, res) => {
    handleGoogleTv(req, res, url.parse(req.url).pathname);
});
googleTvServer.listen(8008, '0.0.0.0', () => {
    console.log('✅ Google TV API  started on port 8008');
});

const legacyServer = http.createServer((req, res) => {
    handleLegacyBravia(req, res, url.parse(req.url).pathname);
});
legacyServer.listen(80, '0.0.0.0', () => {
    console.log('✅ Legacy BRAVIA API started on port 80');
});

// ── Print info ────────────────────────────────────────────────────────────────
setTimeout(() => {
    const ips = Object.values(os.networkInterfaces()).flat()
        .filter(n => n.family === 'IPv4' && !n.internal)
        .map(n => n.address);

    console.log('\n' + '═'.repeat(56));
    console.log('📺  Mock Sony TV da chay!');
    console.log('═'.repeat(56));
    console.log('\nIP may tinh:');
    ips.forEach(ip => console.log(`  ➜  ${ip}`));
    console.log('\n📌 De ket noi:');
    console.log('   IP: ' + (ips[0] || '127.0.0.1'));
    console.log('   Port: 8008 (Google TV)');
    console.log('   Brand: Sony / Google TV');
    console.log('═'.repeat(56) + '\n');
}, 300);
