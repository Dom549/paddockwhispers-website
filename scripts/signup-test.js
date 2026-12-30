// node scripts/signup-test.js: the sign-up box stays off, and refuses to switch on before the privacy notice is ready.
'use strict';
const assert = require('assert'); const fs = require('fs'); const path = require('path');
const { renderSignup } = require('./lib/signup');
const privacyNow = fs.readFileSync(path.join(__dirname, '../src/legal/privacy.html'), 'utf8');
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/newsletter.json'), 'utf8'));
assert.strictEqual(cfg.signup_live, false, 'newsletter.json should stay off until Dominic has a Brevo list');
assert.strictEqual(renderSignup(cfg, privacyNow), '');
const on = { ...cfg, signup_live: true, form_action: 'https://example.sibforms.com/serve/TEST' };
assert.throws(() => renderSignup({ ...on, form_action: '' }), /form_action/);
assert.throws(() => renderSignup(on, privacyNow), /privacy notice/);
const html = renderSignup(on, '<p>We send our newsletter through Brevo...</p>');
assert(/required/.test(html) && /type="checkbox"[^>]*required/.test(html) && !/checked/.test(html), 'consent box must be unticked and required');
assert(/\/privacy\//.test(html));
console.log('signup tests passed');
