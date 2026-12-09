// Cloudflare Pages skips any folder named node_modules when it uploads a build,
// so assets Expo exports under dist/assets/node_modules (the Ionicons font and
// navigation images) would be missing. Move them to dist/assets/vendor and
// update the references in the exported files.
const fs = require('fs');
const path = require('path');

const dist = path.join(__dirname, '..', 'dist');
const from = path.join(dist, 'assets', 'node_modules');
const to = path.join(dist, 'assets', 'vendor');

if (fs.existsSync(from)) {
  fs.rmSync(to, { recursive: true, force: true });
  fs.renameSync(from, to);
}

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const file = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(file) : [file];
});

let updated = 0;
for (const file of walk(dist)) {
  if (!/\.(js|html|json|css)$/.test(file)) continue;
  const text = fs.readFileSync(file, 'utf8');
  if (!text.includes('/assets/node_modules/')) continue;
  fs.writeFileSync(file, text.split('/assets/node_modules/').join('/assets/vendor/'));
  updated++;
}

const left = walk(dist).filter((file) => file.split(path.sep).includes('node_modules'));
if (left.length) throw new Error(`Files still under node_modules: ${left.join(', ')}`);
console.log(`Moved exported node_modules assets to assets/vendor and updated ${updated} file(s).`);
