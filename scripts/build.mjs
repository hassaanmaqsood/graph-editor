#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

function readSrc(name) {
  return readFileSync(resolve(rootDir, 'src', name), 'utf8');
}

function stripModuleSyntax(code) {
  return code
    .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\r?\n/gm, '')
    .replace(/^export\s+(?=(?:class|function|const|let|var)\s)/gm, '')
    .trim();
}

const pkg = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf8'));
const header = `/**
 * @fileoverview Graph Editor Web Component (generated from src/)
 * A lightweight, customizable node-based graph editor with zero dependencies.
 * @version ${pkg.version}
 * @license ${pkg.license}
 */`;

const stylesBody = stripModuleSyntax(readSrc('styles.js'));
const sanitizeBody = stripModuleSyntax(readSrc('sanitize.js'));
const editorBody = stripModuleSyntax(readSrc('graph-editor.js'));

const sharedBody = [stylesBody, sanitizeBody, editorBody].join('\n\n');

const esmOutput = `${header}

${sharedBody}

registerGraphEditor('graph-editor');

export { GraphEditor, registerGraphEditor, getEditorStyles, sanitizeHTML };
export default GraphEditor;
`;

const classicOutput = `${header}
(function (globalScope) {
  'use strict';

${sharedBody
  .split('\n')
  .map((line) => (line ? `  ${line}` : ''))
  .join('\n')}

  registerGraphEditor('graph-editor');

  if (globalScope && typeof globalScope === 'object') {
    globalScope.GraphEditor = GraphEditor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
`;

const checkMode = process.argv.includes('--check');
const distDir = resolve(rootDir, 'dist');
const esmPath = resolve(distDir, 'graph-editor.esm.js');
const classicPath = resolve(rootDir, 'graph-editor-unified.js');

if (checkMode) {
  const mismatches = [];
  if (!existsSync(esmPath) || readFileSync(esmPath, 'utf8') !== esmOutput) {
    mismatches.push('dist/graph-editor.esm.js');
  }
  if (!existsSync(classicPath) || readFileSync(classicPath, 'utf8') !== classicOutput) {
    mismatches.push('graph-editor-unified.js');
  }
  if (mismatches.length > 0) {
    console.error(`Build artifacts out of date: ${mismatches.join(', ')}. Run "npm run build".`);
    process.exit(1);
  }
  console.log('Build artifacts are up to date.');
} else {
  mkdirSync(distDir, { recursive: true });
  writeFileSync(esmPath, esmOutput, 'utf8');
  writeFileSync(classicPath, classicOutput, 'utf8');
  console.log(`Built dist/graph-editor.esm.js (${Buffer.byteLength(esmOutput)} bytes)`);
  console.log(`Built graph-editor-unified.js (${Buffer.byteLength(classicOutput)} bytes)`);
}
