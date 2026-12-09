#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../..');

function parseArgs() {
  const args = process.argv.slice(2);
  const result = {
    id: '',
    name: '',
    desc: '',
    cards: '13,15,25',
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--id' && args[i + 1]) {
      result.id = args[++i];
    } else if (args[i] === '--name' && args[i + 1]) {
      result.name = args[++i];
    } else if (args[i] === '--desc' && args[i + 1]) {
      result.desc = args[++i];
    } else if (args[i] === '--cards' && args[i + 1]) {
      result.cards = args[++i];
    }
  }

  return result;
}

const KEBAB_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

async function main() {
  const opts = parseArgs();

  if (!opts.id) {
    console.error('Error: Missing required --id parameter.');
    console.error('Usage: npm run cards:create -- --id <card-id> --cards 13,15,25 [--name "..."] [--desc "..."]');
    process.exit(1);
  }

  if (!KEBAB_REGEX.test(opts.id)) {
    console.error(`Error: Invalid ID "${opts.id}". Must be lowercase kebab-case (e.g. "christmas-trio-01").`);
    process.exit(1);
  }

  const targetDir = path.join(repoRoot, 'src', 'greeting-cards', opts.id);
  const templateDir = path.join(repoRoot, 'templates', 'greeting-card');

  if (fs.existsSync(targetDir)) {
    console.error(`Error: Greeting card folder already exists at ${targetDir}. Refusing to overwrite.`);
    process.exit(1);
  }

  if (!fs.existsSync(templateDir)) {
    console.error(`Error: Template directory not found at ${templateDir}`);
    process.exit(1);
  }

  const cardName =
    opts.name ||
    opts.id
      .split('-')
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(' ');
  const sourceCards = opts.cards
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const cardDesc =
    opts.desc ||
    `Thiệp hoàn chỉnh ghép từ Card ${sourceCards.join(', ')} — đóng gói gọn trong 1 folder độc lập.`;

  console.log(`Creating portable greeting card "${opts.id}" at ${targetDir}...`);

  function copyRecursive(src, dest) {
    const stats = fs.statSync(src);
    if (stats.isDirectory()) {
      fs.mkdirSync(dest, { recursive: true });
      for (const child of fs.readdirSync(src)) {
        copyRecursive(path.join(src, child), path.join(dest, child));
      }
    } else {
      const ext = path.extname(src);
      const isBinary = ['.webp', '.png', '.jpg', '.glb', '.mp3'].includes(ext);
      if (isBinary) {
        fs.copyFileSync(src, dest);
      } else {
        let content = fs.readFileSync(src, 'utf8');
        content = content
          .replaceAll('__CARD_ID__', opts.id)
          .replaceAll('__CARD_NAME__', cardName)
          .replaceAll('__CARD_DESC__', cardDesc)
          .replaceAll('__SOURCE_CARDS_JSON__', JSON.stringify(sourceCards))
          .replaceAll('__SOURCE_CARDS_LABEL__', sourceCards.join(' • '));
        fs.writeFileSync(dest, content, 'utf8');
      }
    }
  }

  copyRecursive(templateDir, targetDir);

  console.log(`\nCreated portable greeting card package at: ${targetDir}`);
  console.log(`Source cards: ${sourceCards.join(', ')}`);
  console.log(`Next steps:`);
  console.log(`  1. Implement/adapt card stages inside ${path.relative(repoRoot, targetDir)}/stages/`);
  console.log(`  2. Check portability & tests: npm run cards:check -- --id ${opts.id}`);
  console.log(`  3. Export to another project: npm run cards:export -- --id ${opts.id} --out ../other-app/src/${opts.id}`);
}

main().catch((err) => {
  console.error('Failed to create greeting card:', err);
  process.exit(1);
});
