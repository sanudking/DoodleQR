import { get, put } from '@vercel/blob';

const path = 'visits.json';
const options = { access: 'private', storeId: 'store_YGtLmWwia3LGa4XX' };

async function readCount() {
  const current = await get(path, { ...options, useCache: false });
  if (!current) return { count: 0, etag: null };
  const { count } = await new Response(current.stream).json();
  if (!Number.isSafeInteger(count) || count < 0 || !current.blob.etag) {
    throw new Error('Invalid visit count');
  }
  return { count, etag: current.blob.etag };
}

async function increment() {
  for (let attempt = 0; attempt < 5; attempt++) {
    const { count, etag } = await readCount();
    const next = count + 1;
    try {
      await put(path, JSON.stringify({ count: next }), {
        ...options, contentType: 'application/json',
        addRandomSuffix: false, allowOverwrite: !!etag,
        ...(etag ? { ifMatch: etag } : {})
      });
      return next;
    } catch (error) {
      const conflict = /precondition|already exists|already been uploaded/i.test(error.name + ' ' + error.message);
      if (!conflict || attempt === 4) throw error;
      await new Promise(resolve => setTimeout(resolve, 30 * (attempt + 1) + Math.random() * 40));
    }
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (req.method === 'POST') {
    const origin = req.headers.origin;
    const host = req.headers.host;
    if (origin && origin !== 'https://' + host && origin !== 'http://' + host) {
      return res.status(403).json({ error: 'Invalid origin' });
    }
  }
  try {
    const count = req.method === 'POST' ? await increment() : (await readCount()).count;
    return res.status(200).json({ count });
  } catch (error) {
    console.error('Visit counter unavailable:', error.name);
    return res.status(503).json({ error: 'Counter unavailable' });
  }
}
