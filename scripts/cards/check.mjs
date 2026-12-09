#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../..');

function parseArgs() {
  const args = process.argv.slice(2);
  const result = { id: '' };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--id' && args[i + 1]) {
      result.id = args[++i];
    }
  }
  return result;
}

function runCommand(command, args, cwd) {
  return new Promise((resolve) => {
    const isWindows = process.platform === 'win32';
    const cmd =
      isWindows && !command.endsWith('.cmd') && !command.endsWith('.exe')
        ? `${command}.cmd`
        : command;

    const proc = spawn(cmd, args, {
      cwd,
      stdio: 'inherit',
      shell: isWindows,
    });

    proc.on('close', (code) => resolve(code === 0));
    proc.on('error', (err) => {
      console.error(`Failed to execute ${command}:`, err.message);
      resolve(false);
    });
  });
}

const ALLOWED_EXTERNAL_PACKAGES = new Set([
  'react',
  'react-dom',
  'three',
  '@react-three/fiber',
  '@react-three/drei',
  'lucide-react',
]);

const ALLOWED_TEST_PACKAGES = new Set([
  'vitest',
  '@testing-library/react',
  '@testing-library/jest-dom',
]);

const IMPORT_REGEX =
  /(?:import\s+(?:[\w*\s{},]*\s+from\s+)?['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|export\s+(?:[\w*\s{},]*\s+from\s+)?['"]([^'"]+)['"])/g;

function getPackageRoot(specifier) {
  if (specifier.startsWith('@')) {
    const parts = specifier.split('/');
    return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : specifier;
  }
  return specifier.split('/')[0];
}

export function checkPortableFolderBoundaries(cardDir, baseRoot = cardDir) {
  const violations = [];
  const normalizedCardDir = path.resolve(cardDir);

  function scanDir(dir) {
    for (const item of fs.readdirSync(dir)) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        if (item === 'node_modules' || item === '.git') continue;
        scanDir(fullPath);
      } else if (/\.(ts|tsx|js|jsx|mts|mjs)$/.test(item)) {
        const content = fs.readFileSync(fullPath, 'utf8');
        const isTestFile = /[\\/]tests[\\/]|(?:\.test|\.spec)\.[jt]sx?$/.test(fullPath);
        IMPORT_REGEX.lastIndex = 0;
        let match;
        while ((match = IMPORT_REGEX.exec(content)) !== null) {
          const importTarget = match[1] || match[2] || match[3];
          if (!importTarget) continue;

          if (importTarget.startsWith('.')) {
            const resolved = path.resolve(path.dirname(fullPath), importTarget);
            const relToCard = path.relative(normalizedCardDir, resolved);
            if (relToCard.startsWith('..') || path.isAbsolute(relToCard)) {
              violations.push({
                file: path.relative(baseRoot, fullPath),
                import: importTarget,
                reason:
                  'Escapes greeting-card folder! A portable greeting card must not import anything outside its own folder.',
              });
            }
          } else {
            const pkg = getPackageRoot(importTarget);
            const allowed =
              ALLOWED_EXTERNAL_PACKAGES.has(pkg) ||
              (isTestFile && ALLOWED_TEST_PACKAGES.has(pkg));
            if (!allowed) {
              violations.push({
                file: path.relative(baseRoot, fullPath),
                import: importTarget,
                reason: `Disallowed external/alias import "${pkg}". Only standard peer packages (${Array.from(ALLOWED_EXTERNAL_PACKAGES).join(', ')}) are permitted.`,
              });
            }
          }
        }
      }
    }
  }

  scanDir(normalizedCardDir);
  return violations;
}

async function main() {
  const { id } = parseArgs();
  if (!id) {
    console.error('Error: Missing required --id parameter.');
    console.error('Usage: npm run cards:check -- --id <card-id>');
    process.exit(1);
  }

  const cardDir = path.join(repoRoot, 'src', 'greeting-cards', id);
  if (!fs.existsSync(cardDir)) {
    console.error(`Error: Greeting card directory not found: ${cardDir}`);
    process.exit(1);
  }

  console.log(`\n========================================`);
  console.log(`Checking Portable Greeting Card "${id}"`);
  console.log(`========================================\n`);

  let allPassed = true;

  // 1. Required files & manifest check
  console.log('[1/4] Checking manifest.json and required files...');
  const requiredFiles = [
    'manifest.json',
    'cardData.ts',
    'config.ts',
    'controls.ts',
    'presets.ts',
    'index.ts',
    'README.md',
  ];
  for (const rel of requiredFiles) {
    if (!fs.existsSync(path.join(cardDir, rel))) {
      console.error(`FAIL: Missing required file "${rel}"`);
      allPassed = false;
    }
  }

  const manifestPath = path.join(cardDir, 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    try {
      const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (m.id !== id) {
        console.error(`FAIL: manifest.id "${m.id}" does not match folder "${id}"`);
        allPassed = false;
      } else if (!Array.isArray(m.sourceCards) || m.sourceCards.length === 0) {
        console.error(`FAIL: manifest.sourceCards must be a non-empty array of card IDs`);
        allPassed = false;
      } else {
        console.log(`PASS: manifest.json valid (sourceCards: ${m.sourceCards.join(', ')}).`);
      }
    } catch (err) {
      console.error('FAIL: Invalid manifest.json:', err.message);
      allPassed = false;
    }
  }

  // 2. Strict 1-Folder Portability Boundary Check
  console.log('\n[2/4] Checking 1-folder standalone import isolation...');
  const violations = checkPortableFolderBoundaries(cardDir, repoRoot);
  if (violations.length > 0) {
    console.error(`FAIL: Found ${violations.length} portability violation(s):`);
    for (const v of violations) {
      console.error(`  - ${v.file}: "${v.import}" -> ${v.reason}`);
    }
    allPassed = false;
  } else {
    console.log('PASS: 100% self-contained! Zero imports escape the greeting card folder.');
  }

  // 3. Unit Tests
  console.log('\n[3/4] Running greeting card tests...');
  const testsDir = path.join(cardDir, 'tests');
  if (fs.existsSync(testsDir)) {
    const testOk = await runCommand(
      'npx',
      ['vitest', 'run', path.relative(repoRoot, testsDir).replace(/\\/g, '/')],
      repoRoot
    );
    if (!testOk) {
      console.error('FAIL: Unit tests failed.');
      allPassed = false;
    } else {
      console.log('PASS: Greeting card unit tests passed.');
    }
  } else {
    console.error('FAIL: Missing tests/ folder in greeting card package.');
    allPassed = false;
  }

  // 4. Typecheck
  console.log('\n[4/4] Running TypeScript typecheck...');
  const tscOk = await runCommand('npx', ['tsc', '--noEmit'], repoRoot);
  if (!tscOk) {
    console.error('FAIL: TypeScript compilation failed.');
    allPassed = false;
  } else {
    console.log('PASS: TypeScript compilation clean.');
  }

  console.log('\n========================================');
  if (allPassed) {
    console.log(`ALL PORTABLE CHECKS PASSED for "${id}"!`);
    console.log('========================================\n');
    process.exit(0);
  } else {
    console.error(`PORTABLE CHECKS FAILED for "${id}".`);
    console.log('========================================\n');
    process.exit(1);
  }
}

if (path.resolve(process.argv[1] || '') === __filename) {
  main().catch((err) => {
    console.error('Check runner failed:', err);
    process.exit(1);
  });
}
