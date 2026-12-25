// The stylesheets another project loads from the package. Run with: npm test
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const components = ['buttons', 'calendar', 'card', 'days', 'description', 'done', 'events', 'focus', 'form', 'logo', 'meta', 'popup', 'providers', 'services', 'slots-grid', 'slots-row', 'standard', 'states', 'steps', 'summary'];

test('the component stylesheets another project loads are there', () => {
  components.forEach(name => {
    assert.ok(fs.existsSync(path.join(root, 'src/components', name + '.css')), name + '.css is missing: a rename goes in the changelog under "Changed names", and in the list here');
  });
});

test('every component stylesheet is in the list', () => {
  const found = fs.readdirSync(path.join(root, 'src/components')).filter(name => name.endsWith('.css')).map(name => name.replace('.css', '')).sort();
  assert.deepStrictEqual(found, components);
});

test('the package names the stylesheets in its exports', () => {
  const exported = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).exports;
  assert.strictEqual(exported['./src/schemes.css'], './src/schemes.css');
  assert.strictEqual(exported['./src/components/*.css'], './src/components/*.css');
});

test('the schemes set their variables on a page too', () => {
  const schemes = fs.readFileSync(path.join(root, 'src/schemes.css'), 'utf8');
  assert.match(schemes, /:host,\s*:root\s*\{/);
  ['dark', 'auto', 'warm', 'mono'].forEach(name => {
    assert.ok(schemes.includes(':host([scheme="' + name + '"]),'), 'no :host rule for ' + name);
    assert.ok(schemes.includes(':root[data-mb-scheme="' + name + '"] {'), 'no :root rule for ' + name);
  });
});

test('a chosen day or slot is styled as a toggle button wherever it is as a radio button', () => {
  ['days', 'slots-grid', 'focus'].forEach(name => {
    const css = fs.readFileSync(path.join(root, 'src/components', name + '.css'), 'utf8');
    const count = attribute => (css.match(new RegExp('\\.bk-(day|slot)\\[' + attribute + '="true"\\]', 'g')) || []).length;
    assert.ok(count('aria-checked') > 0, name + '.css has no chosen day or slot');
    assert.strictEqual(count('aria-pressed'), count('aria-checked'), name + '.css');
  });
});
