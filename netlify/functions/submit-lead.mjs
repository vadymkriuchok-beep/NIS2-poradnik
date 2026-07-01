import { connectLambda, getStore } from '@netlify/blobs';
import crypto from 'node:crypto';

const STORE_NAME = 'nis2-leads';
const VERSION = 'nis2-msp-template-v1';

function json(statusCode, body) {
  return { statusCode, headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) };
}
function validEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || ''); }
function hashToken(token) {
  const secret = process.env.DOWNLOAD_SECRET || 'dev-secret';
  return crypto.createHmac('sha256', secret).update(token).digest('hex');
}

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed. Use POST.' });
  connectLambda(event);
  let payload;
  try { payload = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'Invalid JSON.' }); }
  const email = String(payload.email || '').trim().toLowerCase();
  const segment = String(payload.segment || '').slice(0, 120);
  const consent = Boolean(payload.consent);
  if (!validEmail(email)) return json(400, { error: 'Invalid email.' });
  if (!consent) return json(400, { error: 'Consent required.' });
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(token);
  const now = new Date();
  const record = {
    email, segment, consent,
    source: String(payload.source || 'landing').slice(0,80),
    version: VERSION,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + 1000*60*60*24*14).toISOString(),
    userAgent: event.headers['user-agent'] || '',
    ipCountry: event.headers['x-country'] || event.headers['x-nf-client-connection-ip'] || ''
  };
  try {
    const store = getStore(STORE_NAME);
    await store.setJSON(tokenHash, record);
  } catch (error) {
    console.error('Lead storage error:', error);
    return json(500, { error: 'Lead storage error. ' + (error?.message || '') });
  }
  return json(200, { ok: true, redirect: `/thank-you/?token=${token}` });
};
