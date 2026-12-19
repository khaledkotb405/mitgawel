# متجول - بروكسي ويب شخصي

موقع بروكسي بالعربي (RTL) مبني على محرك Rammerhead.

## التشغيل محلياً
```
npm install
npm run build
PORT=8080 node src/server.js
```
ثم افتح http://localhost:8080

## النشر على Render (مجاني، بدون بطاقة)
- New → Web Service → Public Git repository → الصق رابط المستودع
- Environment: Node
- Build command: `npm install && node src/build.js`
- Start command: `node src/server.js`
- Plan: Free

## الملفات
- `public/index.html`, `public/style.css`, `public/app.js` — واجهة الموقع العربية
- `config.js` — إعدادات التشغيل (المنفذ، الدومين، الجلسات)
- `src/` — محرك Rammerhead (AGPL-3.0)
