import { put } from '@vercel/blob';
import { randomUUID } from 'node:crypto';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { origin, host } = req.headers;
  if (origin !== 'https://' + host && origin !== 'http://' + host) {
    return res.status(403).json({ error: 'Invalid origin' });
  }
  if (Number(req.headers['content-length'] || 0) > 8000) {
    return res.status(413).json({ error: 'Feedback too long' });
  }
  let body = req.body;
  try { if (typeof body === 'string') body = JSON.parse(body); } catch {
    return res.status(400).json({ error: 'Invalid feedback' });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body) || body.website) {
    return res.status(400).json({ error: 'Invalid feedback' });
  }
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const category = body.category;
  if (!['Bug','Idea','Other'].includes(category) || message.length < 5 || message.length > 1000) {
    return res.status(400).json({ error: 'Please enter 5–1000 characters' });
  }
  try {
    await put('feedback/' + randomUUID() + '.json', JSON.stringify({
      category, message, receivedAt: new Date().toISOString()
    }), {
      access: 'private', storeId: 'store_YGtLmWwia3LGa4XX',
      contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false
    });
    return res.status(201).json({ ok: true });
  } catch (error) {
    console.error('Feedback unavailable:', error.name);
    return res.status(503).json({ error: 'Could not save feedback' });
  }
}
