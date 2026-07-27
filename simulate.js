/**
 * simulate.js
 *
 * Plays the role of the telco gateway + phone, so you can exercise the
 * full USSD session loop without an Africa's Talking account. Run
 * `npm start` in one terminal, then `npm run simulate` in another.
 *
 * This is exactly the loop a real gateway does: send everything typed
 * so far as `text`, print whatever comes back, stop on END.
 */

const readline = require('readline');

const URL = 'http://localhost:3000/ussd';
const sessionId = 'sim-' + Date.now();
const phoneNumber = '+256700000000';
let text = '';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

async function step() {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      sessionId, phoneNumber, serviceCode: '*384*1#', text,
    }),
  });
  const body = await res.text();
  const isEnd = body.startsWith('END');
  console.log('\n' + body.replace(/^(CON|END) /, '') + '\n');

  if (isEnd) {
    console.log('--- session ended ---');
    rl.close();
    return;
  }

  rl.question('> ', (answer) => {
    text = text ? `${text}*${answer}` : answer;
    step();
  });
}

console.log(`Dialing *384*1# ...`);
step();