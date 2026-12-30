import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { relative } from "node:path";

const revision =
  process.env.VERCEL_GIT_COMMIT_SHA || process.env.DAYMIND_REVISION || "";
const revisionTag = /^[0-9a-f]{40}$/.test(revision)
  ? `<meta name="daymind-revision" content="${revision}">`
  : "";

const index = readFileSync("dist/index.html", "utf8")
  // Give tabs a fresh icon URL even if the original /favicon.ico is cached.
  .replace(/<link\b[^>]*\brel=["'](?:shortcut )?icon["'][^>]*>/gi, "")
  .replace(
    "</head>",
    `<link rel="icon" type="image/png" sizes="64x64" href="/starfish-64.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/app.webmanifest">${revisionTag}
<meta name="theme-color" content="#0D1423"><meta name="apple-mobile-web-app-capable" content="yes"><style>button:focus-visible,[role=button]:focus-visible{outline:3px solid #9883fa;outline-offset:-3px}html{background:#0D1423}</style></head>`,
  )
  .replace(
    "</body>",
    `<script>
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(registration=>{
    document.addEventListener('visibilitychange',()=>{
      if (!document.hidden && navigator.onLine) registration.update().catch(()=>{});
    });
  }).catch(console.warn);
}
</script></body>`,
  );
writeFileSync("dist/index.html", index);
// The original worker ignores query strings and serves its saved homepage.
// Use a new path for external launches, keeping planner storage on this origin.
writeFileSync("dist/launch.html", index);
const paths = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter(
    (f) =>
      f.isFile() && !["sw.js", "metadata.json", "launch.html"].includes(f.name),
  )
  .map(
    (f) =>
      "/" + relative("dist", f.parentPath + "/" + f.name).replaceAll("\\", "/"),
  )
  .sort();
const worker = readFileSync("scripts/service-worker.js", "utf8");
const hash = createHash("sha256").update(worker);
for (const path of paths) hash.update(path).update(readFileSync("dist" + path));
const version = "daymind-" + hash.digest("hex").slice(0, 16);
writeFileSync(
  "dist/sw.js",
  `const version=${JSON.stringify(version)}, paths=${JSON.stringify(paths)};\n${worker}`,
);
