/**
 * server.js
 *
 * Minimal USSD demo modeled on Africa's Talking's callback contract
 * (the most common USSD aggregator for East Africa). The same request/
 * response shape is close enough to most other telco/aggregator gateways
 * that the concepts transfer directly.
 *
 * HOW USSD WORKS (the part that trips people up coming from normal HTTP):
 * - The user dials a shortcode, e.g. *384*1#.
 * - Every single keypress triggers a NEW HTTP POST to your webhook.
 *   There is no persistent connection and no cookie/session header —
 *   the gateway just resends the FULL history of inputs so far in `text`,
 *   e.g. text="1*2" means: at the root menu the user chose "1", then at
 *   the next menu chose "2".
 * - You reply with plain text prefixed:
 *     "CON <text>"  -> keep the session open, show <text> as the next screen
 *     "END <text>"  -> close the session, show <text> as the final screen
 * - There's no separate "back" signal from the gateway — you infer the
 *   current menu level entirely from how much of `text` has accumulated.
 *
 * Run:  npm install && npm start
 * Test locally without a telco account: npm run simulate (separate terminal)
 * Test for real: expose this with ngrok and register the URL as your
 * Africa's Talking sandbox callback URL.
 */

const express = require('express');
const { getSession, setSession, clearSession } = require('./sessionKeeper');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const BUNDLES = {
  1: { label: '500MB - 1,000 UGX', mb: 500, price: 1000 },
  2: { label: '1GB - 1,800 UGX', mb: 1000, price: 1800 },
  3: { label: '2GB - 3,200 UGX', mb: 2000, price: 3200 },
};

app.post('/ussd', (req, res) => {
  const { sessionId, phoneNumber, text = '' } = req.body;

  // `text` is the FULL accumulated input history for this session,
  // e.g. "" -> root menu, "2" -> picked option 2, "2*1" -> then picked 1.
  const inputs = text.split('*').filter(Boolean);
  const level = inputs.length;
  const last = inputs[inputs.length - 1];

  let response;

  if (level === 0) {
    // Root menu
    response = menu('CON Welcome to QuickNet WiFi\n' +
      '1. Check balance\n' +
      '2. Buy data bundle\n' +
      '3. Enter voucher code\n' +
      '4. Exit');

  } else if (level === 1 && inputs[0] === '1') {
    // Check balance -- pretend lookup, this is where you'd hit your real DB
    const balanceMb = 250; // stub
    response = `END Your remaining balance is ${balanceMb}MB.`;

  } else if (level === 1 && inputs[0] === '2') {
    let list = 'CON Choose a bundle:\n';
    Object.entries(BUNDLES).forEach(([key, b]) => {
      list += `${key}. ${b.label}\n`;
    });
    list += '0. Back';
    response = list;

  } else if (level === 2 && inputs[0] === '2' && BUNDLES[last]) {
    const bundle = BUNDLES[last];
    // Persist the tentative selection so the NEXT request (PIN entry)
    // knows what the user is confirming -- this is the part a plain
    // text-parse can't do, so it goes through sessionKeeper.
    setSession(sessionId, { pendingBundle: last, phoneNumber });
    response = `CON You selected ${bundle.label}.\nEnter your Mobile Money PIN to confirm:`;

  } else if (level === 3 && inputs[0] === '2') {
    const state = getSession(sessionId);
    if (!state || !state.pendingBundle) {
      response = 'END Session expired. Please dial in again.';
    } else {
      const bundle = BUNDLES[state.pendingBundle];
      // In production: kick off the actual MoMo STK/charge request here,
      // and handle the async callback the same way the WiFi billing
      // system handles MTN/Airtel payment callbacks -- idempotency key
      // per sessionId+bundle so a retried USSD step never double-charges.
      clearSession(sessionId);
      response = `END Purchase confirmed: ${bundle.label}.\nYou'll receive an SMS once payment is verified.`;
    }

  } else if (level === 1 && inputs[0] === '3') {
    response = 'CON Enter your voucher code:';

  } else if (level === 2 && inputs[0] === '3') {
    // Stub voucher validation
    const valid = last.toUpperCase() === 'DEMO123';
    response = valid
      ? 'END Voucher accepted. You now have 1GB for 24 hours.'
      : 'END Invalid voucher code.';

  } else if (level === 1 && inputs[0] === '4') {
    response = 'END Thank you for using QuickNet WiFi.';

  } else {
    response = 'END Invalid input. Please try again.';
  }

  res.set('Content-Type', 'text/plain');
  res.send(response);
});

function menu(text) {
  return text;
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`USSD demo listening on :${PORT}`));