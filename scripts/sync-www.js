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
];

fs.mkdirSync(wwwDir, { recursive: true });
for (const file of files) {
  const src = path.join(root, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(wwwDir, file));
  }
}
console.log(`Synced ${files.length} files to www/`);
