// The texts and the templates that use them. Run with: npm test
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const src = name => fs.readFileSync(path.join(__dirname, '../src', name), 'utf8');
const texts = JSON.parse(src('texts.json'));
const keys = Object.keys(texts.en).sort();

test('every language has every text', () => {
  for (const lang of Object.keys(texts)) {
    assert.deepEqual(Object.keys(texts[lang]).sort(), keys, lang);
    for (const key of keys) assert.ok(texts[lang][key].trim(), lang + '.' + key);
  }
});

test('every text a template names exists', () => {
  for (const file of fs.readdirSync(path.join(__dirname, '../src/templates')).filter(name => name.endsWith('.html'))) {
    for (const [, key] of src('templates/' + file).matchAll(/\{(\w+)\}/g)) assert.ok(key in texts.en, file + ': {' + key + '}');
  }
});

test('the built file is there and parses', () => {
  const built = fs.readFileSync(path.join(__dirname, '../dist/makeplans-widget.js'), 'utf8');
  assert.doesNotThrow(() => new Function(built));
});
