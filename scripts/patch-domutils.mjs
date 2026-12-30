// package.json resolves domutils to 4.x, which dropped the domhandler re-exports that cheerio 1.2.0's
// selector packages call (DomUtils.isTag): without them every cheerio selector throws
// "adapter.isTag is not a function".
//
// This runs before the tests, not as an install script, so that it never runs for consumers of the
// published package.
//
// Remove this script and the resolutions in package.json once cheerio is released on domutils 4.
import { readFileSync, writeFileSync } from 'node:fs';

const PATCHED_VERSION = '4.1.2';
const REEXPORT =
  '\n/** @deprecated Use these methods from `domhandler` directly. */\n' +
  'export { isTag, isCDATA, isText, isComment, isDocument, hasChildren, } from "domhandler";\n';

const domutils = new URL('../node_modules/domutils/', import.meta.url);
const { version } = JSON.parse(
  readFileSync(new URL('package.json', domutils), 'utf8'),
);
if (version !== PATCHED_VERSION) {
  throw new Error(
    `scripts/patch-domutils.mjs expects domutils ${PATCHED_VERSION}, found ${version}. ` +
      'Check that cheerio still needs the re-exports, then update or remove the patch.',
  );
}

for (const file of ['dist/index.js', 'dist/index.d.ts']) {
  const url = new URL(file, domutils);
  const source = readFileSync(url, 'utf8');
  if (!source.includes(REEXPORT)) writeFileSync(url, source + REEXPORT);
}
