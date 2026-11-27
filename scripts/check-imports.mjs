#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const gameDir = path.resolve(scriptDir, '..', 'game');
const indexPath = path.join(gameDir, 'index.html');
const srcDir = path.join(gameDir, 'src');

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

function exists(file) {
  return fs.existsSync(file);
}

function resolveImport(baseFile, specifier) {
  return path.resolve(path.dirname(baseFile), specifier);
}

function importedBindings(importClause) {
  const clause = importClause.trim();
  if (!clause || clause === '*') return [];
  if (clause.startsWith('* as ')) return [];

  const parts = [];
  let start = 0;
  let depth = 0;
  for (let i = 0; i < clause.length; i += 1) {
    const ch = clause[i];
    if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    else if (ch === ',' && depth === 0) {
      parts.push(clause.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(clause.slice(start).trim());

  const bindings = [];
  for (const part of parts) {
    if (!part) continue;
    if (!part.includes('{') && !part.includes(' as ')) continue; // default import only
    const named = part.slice(part.indexOf('{') + 1, part.indexOf('}')).trim();
    if (!named) continue;
    for (const raw of named.split(',')) {
      const item = raw.trim();
      if (!item) continue;
      const tokens = item.split(/\s+as\s+/);
      const exportedName = tokens[0].trim();
      const localName = tokens[1]?.trim() ?? exportedName;
      if (exportedName) bindings.push({ exportedName, localName });
    }
  }
  return bindings;
}

function importStatements(text, file) {
  const matches = [];
  const re = /import\s+([\s\S]*?)\s+from\s+["']([^"']+)["']/g;
  let match;
  while ((match = re.exec(text))) matches.push({ clause: match[1], specifier: match[2] });
  return matches;
}

function exportNames(text) {
  const names = new Set();
  const declarations = /export\s+(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/g;
  let match;
  while ((match = declarations.exec(text))) names.add(match[1]);

  const braceExports = /export\s*\{([\s\S]*?)\}/g;
  let braces;
  while ((braces = braceExports.exec(text))) {
    for (const raw of braces[1].split(',')) {
      const item = raw.trim();
      if (!item) continue;
      const tokens = item.split(/\s+as\s+/);
      const exported = tokens[1]?.trim() ?? tokens[0].trim();
      if (exported) names.add(exported);
    }
  }
  return names;
}

let exitCode = 0;
const checked = new Set();
const filesToAudit = new Set();

function queue(file) {
  if (!exists(file)) {
    console.error(`MISSING FILE: ${path.relative(process.cwd(), file)}`);
    exitCode = 1;
    return;
  }
  const resolved = path.resolve(file);
  if (!checked.has(resolved)) {
    checked.add(resolved);
    filesToAudit.add(resolved);
  }
}

function enqueueEntryImports() {
  queue(indexPath);
  const html = read(indexPath);
  const scriptRe = /<script[^>]*\btype\s*=\s*["']module["'][^>]*\bsrc\s*=\s*["']([^"']+)["']/g;
  let match;
  while ((match = scriptRe.exec(html))) queue(resolveImport(indexPath, match[1]));
}

function auditEverySourceImport() {
  for (const file of fs.readdirSync(srcDir)) {
    if (!file.endsWith('.js')) continue;
    queue(path.join(srcDir, file));
  }
}

enqueueEntryImports();
auditEverySourceImport();

for (const file of [...filesToAudit].sort()) {
  let text;
  try {
    text = read(file);
  } catch {
    console.error(`UNREADABLE FILE: ${path.relative(process.cwd(), file)}`);
    exitCode = 1;
    continue;
  }
  const imports = importStatements(text, path.relative(process.cwd(), file));
  for (const imported of imports) {
    const target = resolveImport(file, imported.specifier);
    const relative = path.relative(process.cwd(), target);
    if (!exists(target)) {
      console.error(`MISSING FILE: ${path.relative(process.cwd(), file)} imports ${imported.specifier} -> ${relative}`);
      exitCode = 1;
      continue;
    }
    let targetText;
    try {
      targetText = read(target);
    } catch {
      console.error(`UNREADABLE FILE: ${path.relative(process.cwd(), file)} imports ${imported.specifier} -> ${relative}`);
      exitCode = 1;
      continue;
    }
    const exports = exportNames(targetText);
    for (const binding of importedBindings(imported.clause)) {
      if (!exports.has(binding.exportedName)) {
        console.error(`MISSING EXPORT: ${path.relative(process.cwd(), file)} imports ${binding.localName} from ${imported.specifier}, but ${path.relative(process.cwd(), target)} does not export ${binding.exportedName}`);
        exitCode = 1;
      }
    }
  }
}

if (exitCode === 0) console.log('OK: all audited static imports resolve to matching exports.');
process.exit(exitCode);
