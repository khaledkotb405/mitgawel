// إعدادات خاصة بموقع أحمد - تتجاوز src/config.js
const path = require('path');
const os = require('os');
const fs = require('fs');
const RammerheadJSMemCache = require('./src/classes/RammerheadJSMemCache.js');

const PORT = parseInt(process.env.PORT || '8080', 10);

module.exports = {
    bindingAddress: '0.0.0.0',
    port: PORT,
    crossDomainPort: null,
    publicDir: path.join(__dirname, 'public'),
    // كاش في الذاكرة بدل القرص (الاستضافة المجانية بدون قرص دائم)
    jsCache: new RammerheadJSMemCache(20 * 1024 * 1024),
    // جهاز واحد => بدون workers
    enableWorkers: false,
    workers: 1,
    ssl: null,
    // نستخدم دومين الاستضافة الحقيقي بدل localhost
    getServerInfo: (req) => {
        const host = (req && req.headers && req.headers.host) || ('localhost:' + PORT);
        const hostname = host.split(':')[0];
        const proto = ((req && req.headers && req.headers['x-forwarded-proto']) || 'http').split(',')[0].trim();
        const port = proto === 'https' ? 443 : PORT;
        return { hostname, port, crossDomainPort: port, protocol: proto + ':' };
    },
    // بدون كلمة سر: الموقع شخصي ومحمي بكلمة سر الموقع نفسها لاحقاً
    password: process.env.PROXY_PASSWORD || null,
    restrictSessionToIP: false,
    disableLocalStorageSync: false,
    disableHttp2: false,
    requestTimeoutAjax: 2 * 60 * 1000,
    requestTimeoutPage: 30 * 1000,
    stuckRequestTimeout: 3 * 60 * 1000,
    logLevel: 'info',
    getIP: (req) => ((req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress),
    fileCacheSessionConfig: {
        // create dir below
        saveDirectory: (function(){ const d = path.join(os.tmpdir(), 'ahmed-proxy-sessions'); fs.mkdirSync(d, { recursive: true }); return d; })(),
        cacheTimeout: 1000 * 60 * 20,
        cacheCheckInterval: 1000 * 60 * 10,
        deleteUnused: true,
        staleCleanupOptions: { staleTimeout: 1000 * 60 * 60 * 24 * 3, maxToLive: null, staleCheckInterval: 1000 * 60 * 60 * 6 },
        deleteCorruptedSessions: true
    }
};
