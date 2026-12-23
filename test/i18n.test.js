// The i18n and the themes that use it. Run with: npm test
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const src = name => fs.readFileSync(path.join(__dirname, '../src', name), 'utf8');
const i18n = {};
for (const file of fs.readdirSync(path.join(__dirname, '../src/i18n')).filter(name => name.endsWith('.json'))) {
  i18n[file.replace('.json', '')] = JSON.parse(src('i18n/' + file));
}
const keys = Object.keys(i18n.en).sort();
// Every folder in src/themes/ is a theme
const themes = fs.readdirSync(path.join(__dirname, '../src/themes'), {withFileTypes: true}).filter(entry => entry.isDirectory()).map(entry => entry.name);
const has = file => fs.existsSync(path.join(__dirname, '../src', file));

test('every language has every i18n key', () => {
  for (const lang of Object.keys(i18n)) {
    assert.deepEqual(Object.keys(i18n[lang]).sort(), keys, lang);
    for (const key of keys) assert.ok(i18n[lang][key].trim(), lang + '.' + key);
  }
});

// {count} and {date} are filled in by the script, whatever the language
test('every language fills in what English fills in', () => {
  const filled = text => (text.match(/\{\w+\}/g) || []).sort();
  for (const lang of Object.keys(i18n)) {
    for (const key of keys) assert.deepEqual(filled(i18n[lang][key]), filled(i18n.en[key]), lang + '.' + key);
  }
});

test('every i18n key a theme names exists', () => {
  for (const name of themes) {
    for (const [, key] of src('themes/' + name + '/booking.html').matchAll(/\{(\w+)\}/g)) assert.ok(key in i18n.en, name + ': {' + key + '}');
  }
});

// What the widget's code looks for in a theme, whatever it looks like
test('every theme has what the widget needs', () => {
  assert.ok(themes.length, 'no themes');
  for (const name of themes) {
    for (const file of ['booking.html', 'booking.css', 'slots.css']) assert.ok(has('themes/' + name + '/' + file), name + ': ' + file);
    const html = src('themes/' + name + '/booking.html');
    assert.match(html, /^<\w+ class="([^"]* )?mb-card[ "]/, name + ': its outermost element is .mb-card');
    for (const step of ['category', 'service', 'provider', 'time', 'details', 'done']) assert.ok(html.includes('data-step="' + step + '"'), name + ': the step ' + step);
    for (const part of ['category', 'service', 'provider', 'event', 'day', 'slot']) assert.ok(html.includes('<template data-part="' + part + '"'), name + ': the part ' + part);
    assert.ok(html.includes('data-logo'), name + ': the logo');
  }
});

test('the default theme is a theme', () => {
  const [, name] = src('makeplans-booking.js').match(/var bookingDefaultTheme = '([\w-]+)';/);
  assert.ok(themes.includes(name), name);
});

test('the built file is there and parses', () => {
  const built = fs.readFileSync(path.join(__dirname, '../dist/makeplans-widget.js'), 'utf8');
  assert.doesNotThrow(() => new Function(built));
});
