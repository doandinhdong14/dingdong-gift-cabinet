#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkPortableFolderBoundaries } from './check.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../..');

function parseArgs() {
  const args = process.argv.slice(2);
  const result = {
    id: '',
    out: '',
    overwrite: false,
    includeTests: false,
  };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--id' && args[i + 1]) {
      result.id = args[++i];
    } else if (args[i] === '--out' && args[i + 1]) {
      result.out = args[++i];
    } else if (args[i] === '--overwrite') {
      result.overwrite = true;
    } else if (args[i] === '--include-tests') {
      result.includeTests = true;
    }
  }
  return result;
}

function copyFolder(src, dest, includeTests) {
  fs.mkdirSync(dest, { recursive: true });
  for (const item of fs.readdirSync(src)) {
    if (item === '.git' || item === 'node_modules') continue;
    if (!includeTests && item === 'tests') continue;
    const srcPath = path.join(src, item);
    const destPath = path.join(dest, item);
    const stat = fs.statSync(srcPath);
    if (stat.isDirectory()) {
      copyFolder(srcPath, destPath, includeTests);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

async function main() {
  const opts = parseArgs();
  if (!opts.id) {
    console.error('Error: Missing required --id parameter.');
    console.error('Usage: npm run cards:export -- --id <card-id> [--out <target-dir>] [--overwrite]');
    process.exit(1);
  }

  const srcDir = path.join(repoRoot, 'src', 'greeting-cards', opts.id);
  if (!fs.existsSync(srcDir)) {
    console.error(`Error: Greeting card not found at ${srcDir}`);
    process.exit(1);
  }

  const destDir = opts.out
    ? path.resolve(repoRoot, opts.out)
    : path.join(repoRoot, '.local', 'exported-cards', opts.id);

  if (fs.existsSync(destDir)) {
    if (!opts.overwrite) {
      console.error(`Error: Destination already exists: ${destDir}. Pass --overwrite to replace.`);
      process.exit(1);
    }
    fs.rmSync(destDir, { recursive: true, force: true });
  }

  // Verify boundaries before export
  const violations = checkPortableFolderBoundaries(srcDir, repoRoot);
  if (violations.length > 0) {
    console.error('Refusing export: portability boundary violations detected:');
    for (const v of violations) {
      console.error(`  - ${v.file}: "${v.import}" -> ${v.reason}`);
    }
    process.exit(1);
  }

  copyFolder(srcDir, destDir, opts.includeTests);

  // Verify boundaries on exported copy as well
  const exportedViolations = checkPortableFolderBoundaries(destDir, destDir);
  if (exportedViolations.length > 0) {
    console.error('Export verification failed:', exportedViolations);
    process.exit(1);
  }

  console.log(`\n========================================`);
  console.log(`EXPORTED PORTABLE GREETING CARD: ${opts.id}`);
  console.log(`========================================`);
  console.log(`Folder: ${destDir}`);
  console.log(`\nHow to use in your other React project:`);
  console.log(`  1. Install peer deps (if not installed):`);
  console.log(`     npm install react react-dom three @react-three/fiber @react-three/drei lucide-react`);
  console.log(`  2. Edit ONE file for content & images:`);
  console.log(`     ${path.join(destDir, 'cardData.ts')}`);
  console.log(`  3. Render anywhere:`);
  console.log(`     import GreetingCard from './${opts.id}';`);
  console.log(`     <GreetingCard />`);
  console.log(`========================================\n`);
}

main().catch((err) => {
  console.error('Export failed:', err);
  process.exit(1);
});
