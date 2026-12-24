// Fails the build when the company record on any built page changes or drops a line of src/data/company-record.json, or
// when that file is no longer the one the main site and the funnels project hold (src/data/ in both). To change the
// record, copy the new file into all three and put its new fingerprint in all three checks.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const FINGERPRINT = '7758c26c7796fefb'; // the same value in all three code bases
const file = readFileSync(new URL('../data/company-record.json', import.meta.url), 'utf8');
const RECORD = Object.entries(JSON.parse(file));

export function profileProblems(outDir) {
  const problems = createHash('sha256').update(file).digest('hex').slice(0, 16) === FINGERPRINT ? [] : ['src/data/company-record.json: not the file the other two code bases hold'];
  let records = 0;
  const visit = (node, page) => {
    if (Array.isArray(node)) return node.forEach((item) => visit(item, page));
    if (!node || typeof node !== 'object') return;
    // A bare { '@id' } is a reference to the record, not a copy of it.
    if (node['@id'] === 'https://nomadtaxhelp.com/#organization' && Object.keys(node).length > 1) {
      records += 1;
      for (const [key, value] of RECORD) if (!isDeepStrictEqual(node[key], value)) problems.push(`${page}: ${key}`);
    }
    Object.values(node).forEach((value) => visit(value, page));
  };
  for (const page of readdirSync(outDir, { recursive: true }).filter((name) => name.endsWith('.html'))) {
    const html = readFileSync(join(outDir, page), 'utf8');
    for (const [, json] of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) visit(JSON.parse(json), page);
  }
  if (!records) problems.push('no organisation record found on any page');
  return [...new Set(problems)];
}

export default function profileCheck() {
  return {
    name: 'nth-profile-check',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const problems = profileProblems(fileURLToPath(dir));
        if (problems.length) throw new Error(`The company record differs on:\n  ${problems.join('\n  ')}`);
        logger.info('every page prints the shared company record');
      },
    },
  };
}
