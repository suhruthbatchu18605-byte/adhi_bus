import fs from 'fs';
import path from 'path';

const distAssets = path.resolve(import.meta.dirname, 'dist', 'assets');
const frontendAssets = path.resolve(import.meta.dirname, 'assets');
const rootAssets = path.resolve(import.meta.dirname, '..', 'assets');

if (!fs.existsSync(frontendAssets)) fs.mkdirSync(frontendAssets, { recursive: true });
if (!fs.existsSync(rootAssets)) fs.mkdirSync(rootAssets, { recursive: true });

if (fs.existsSync(distAssets)) {
  for (const file of fs.readdirSync(distAssets)) {
    const src = path.join(distAssets, file);
    fs.copyFileSync(src, path.join(frontendAssets, file));
    fs.copyFileSync(src, path.join(rootAssets, file));
    console.log(`Synced ${file} to frontend/assets and root assets`);
  }
}
