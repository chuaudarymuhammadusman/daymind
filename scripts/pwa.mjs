import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const index = readFileSync("dist/index.html", "utf8")
  .replace(
    "</head>",
    `<link rel="manifest" href="/app.webmanifest"><meta name="theme-color" content="#101019"><link rel="apple-touch-icon" href="/icon-192.png"><meta name="apple-mobile-web-app-capable" content="yes"><style>button:focus-visible,[role=button]:focus-visible{outline:3px solid #9883fa;outline-offset:-3px}html{background:#101019}</style></head>`,
  )
  .replace(
    "</body>",
    `<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(console.warn)</script></body>`,
  );
writeFileSync("dist/index.html", index);
const files = [
  "/",
  ...readdirSync("dist", { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && !["sw.js", "metadata.json"].includes(f.name))
    .map(
      (f) =>
        "/" +
        (f.parentPath + "/" + f.name)
          .replaceAll("\\", "/")
          .replace(/^dist\//, ""),
    ),
];
const cache =
  "daymind-" +
  createHash("sha256")
    .update(index + files.join())
    .digest("hex")
    .slice(0, 16);
writeFileSync(
  "dist/sw.js",
  `const name='${cache}';
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(${JSON.stringify(files)}))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('daymind-')&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(name).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))})`,
);
