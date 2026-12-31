// Newsletter sign-up box for posts and guides. OFF until src/data/newsletter.json has signup_live: true and a Brevo form_action.
'use strict';
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Returns '' while switched off. Throws if it is switched on before the privacy notice covers the newsletter.
function renderSignup(cfg, privacyHtml) {
  if (!cfg || !cfg.signup_live) return '';
  if (!/^https:\/\/[^\s"]+$/.test(cfg.form_action || '')) throw new Error('newsletter.json: signup_live is true but form_action is not an https URL');
  if (/does not ask for any personal information/i.test(privacyHtml || '') || !/newsletter/i.test(privacyHtml || ''))
    throw new Error('newsletter.json: update the privacy notice (src/legal/privacy.html) to cover the newsletter before switching the sign-up box on');
  return `<aside class="signup" aria-labelledby="signup-h">
<p class="tag">psst... want it in your inbox?</p>
<h2 id="signup-h">The Paddock Whispers GP email</h2>
<p>Twice a week: the race recap on Monday, the gossip (sourced and rated) on Wednesday. Free, and you can leave any time.</p>
<form method="post" action="${esc(cfg.form_action)}" target="_blank" rel="noopener">
<label for="signup-email">Email address</label>
<div class="signup-row"><input type="email" id="signup-email" name="${esc(cfg.email_field || 'EMAIL')}" autocomplete="email" required><button type="submit">Sign me up</button></div>
<p class="check"><input type="checkbox" id="signup-ok" name="${esc(cfg.consent_field || 'OPT_IN')}" value="1" required> <label for="signup-ok">Yes, send me the Paddock Whispers GP newsletter. I can unsubscribe at any time.</label></p>
<input type="text" name="${esc(cfg.honeypot_field || 'email_address_check')}" value="" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
<p class="meta">Sent by Brevo for Paddock Whispers GP. See our <a href="/privacy/">privacy notice</a>.</p>
</form>
</aside>`;
}
module.exports = { renderSignup };
