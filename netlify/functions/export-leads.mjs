import { connectLambda, getStore } from '@netlify/blobs';

const STORE_NAME = 'nis2-leads';
function json(statusCode, body) { return { statusCode, headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body, null, 2) }; }

export const handler = async (event) => {
  connectLambda(event);
  const token = event.queryStringParameters?.token || event.headers['x-admin-token'];
  if (!process.env.ADMIN_TOKEN || token !== process.env.ADMIN_TOKEN) return json(401, { error: 'Unauthorized.' });
  try {
    const store = getStore(STORE_NAME);
    const list = await store.list();
    const leads = [];
    for (const blob of list.blobs || []) {
      const rec = await store.get(blob.key, { type: 'json' });
      if (rec) leads.push({ key: blob.key, ...rec });
    }
    leads.sort((a,b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return json(200, { ok: true, count: leads.length, leads });
  } catch (error) {
    console.error('Export error:', error);
    return json(500, { error: 'Export error. ' + (error?.message || '') });
  }
};
