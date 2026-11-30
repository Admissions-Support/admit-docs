// Reads the E2E test mailbox (Cloudflare D1, see admit-web tools/e2e-mailbox), where mail to
// every demo address lands. Used for what Admit only sends by email, like a parent's
// confirmation code.
import { MAILBOX } from '../config.mjs';
import { vaultField } from './secrets.mjs';

let token;

async function query(sql, params) {
  token ??= process.env.CLOUDFLARE_API_TOKEN ?? vaultField(MAILBOX.tokenItem, 'credential');
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${MAILBOX.accountId}/d1/database/${MAILBOX.databaseId}/query`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sql, params }),
    },
  );
  const body = await res.json();
  if (!body.success) throw new Error(`Mailbox query failed: ${JSON.stringify(body.errors)}`);
  return body.result[0].results;
}

/**
 * Waits for the newest message to an address received after `since`, and returns it
 * ({ subject, text_body, received_at }). Mail usually lands within seconds.
 */
export async function waitForMail(address, { since, subject, timeoutMs = 120_000 } = {}) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const rows = await query(
      'SELECT subject, text_body, received_at FROM messages WHERE envelope_to = ? AND received_at > ? ORDER BY id DESC LIMIT 5',
      [address, (since ?? new Date(0)).toISOString()],
    );
    const match = rows.find((r) => !subject || subject.test(r.subject));
    if (match) return match;
    if (Date.now() > deadline) throw new Error(`No mail to ${address}${subject ? ` matching ${subject}` : ''} within ${timeoutMs / 1000}s`);
    await new Promise((r) => setTimeout(r, 3000));
  }
}
