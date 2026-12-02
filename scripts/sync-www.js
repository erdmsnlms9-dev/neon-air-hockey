const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const wwwDir = path.join(root, 'www');
const files = [
  'index.html',
  'style.css',
  'game.js',
  'audio.js',
  'network.js',
  'manifest.json',
  'icon.svg',
  'icon-512.png',
  'vendor/peerjs.min.js',
];

fs.mkdirSync(wwwDir, { recursive: true });
for (const file of files) {
  const src = path.join(root, file);
  const dst = path.join(wwwDir, file);
  if (fs.existsSync(src)) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
}
console.log(`Synced ${files.length} files to www/`);
