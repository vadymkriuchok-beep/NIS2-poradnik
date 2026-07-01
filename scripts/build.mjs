import { rm, mkdir, cp, access } from 'node:fs/promises';
import { constants } from 'node:fs';

async function exists(path) {
  try { await access(path, constants.F_OK); return true; } catch { return false; }
}

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true });

const required = [
  'dist/index.html',
  'dist/thank-you/index.html',
  'dist/diagnostics/index.html',
  'dist/css/styles.css',
  'dist/js/main.js',
  'dist/js/thank-you.js',
  'netlify/functions/submit-lead.mjs',
  'netlify/functions/download-pdf.mjs',
  'netlify/functions/export-leads.mjs'
];
for (const file of required) {
  if (!(await exists(file))) {
    console.error(`Missing required file: ${file}`);
    process.exit(1);
  }
}
console.log('BUILD VALIDATION PASSED - nis2-msp-template-v1');
