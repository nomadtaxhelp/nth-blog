// Fails the build when the organisation record on any built page does not list exactly the six profiles the main site
// lists (src/lib/pageSchema.ts in the main site's repo). A new profile is added in both repos and here.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const EXPECTED = [
  'https://www.instagram.com/nomadtaxhelp_/',
  'https://www.linkedin.com/company/nomad-tax-help/',
  'https://www.facebook.com/profile.php?id=61584571485302',
  'https://www.trustpilot.com/review/nomadtaxhelp.com',
  'https://x.com/nomadtaxhelp',
  'https://www.youtube.com/@nomad-tax-help',
].sort().join('\n');

export function profileProblems(outDir) {
  const problems = [];
  let records = 0;
  const visit = (node, file) => {
    if (Array.isArray(node)) return node.forEach((item) => visit(item, file));
    if (!node || typeof node !== 'object') return;
    // A bare { '@id' } is a reference to the record, not a copy of it.
    if (node['@id'] === 'https://nomadtaxhelp.com/#organization' && Object.keys(node).length > 1) {
      records += 1;
      if ([...(node.sameAs ?? [])].sort().join('\n') !== EXPECTED) problems.push(file);
    }
    Object.values(node).forEach((value) => visit(value, file));
  };
  for (const file of readdirSync(outDir, { recursive: true }).filter((name) => name.endsWith('.html'))) {
    const html = readFileSync(join(outDir, file), 'utf8');
    for (const [, json] of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) visit(JSON.parse(json), file);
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
        if (problems.length) throw new Error(`Organisation profiles differ from the main site's six on:\n  ${problems.join('\n  ')}`);
        logger.info('every organisation record lists the six profiles');
      },
    },
  };
}
