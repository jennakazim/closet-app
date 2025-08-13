// server/index.js
// Requires: Node 18+  (built-in fetch + FormData via undici)
// Install deps:  npm i express cors dotenv

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

// CORS + JSON body (big enough for base64 images)
app.use(cors());
app.use(express.json({ limit: '25mb' }));

// Simple health check for your client auto-endpoint picker
app.get('/ping', (_req, res) => {
  res.json({ ok: true, time: Date.now(), env: process.env.NODE_ENV || 'development' });
});

// Proxy endpoint that calls remove.bg
app.post('/remove-bg', async (req, res) => {
  try {
    const { imageBase64, size = 'auto' } = req.body || {};
    if (!imageBase64) {
      return res.status(400).json({ error: 'imageBase64 is required' });
    }
    if (!process.env.REMOVE_BG_API_KEY) {
      return res.status(500).json({ error: 'Server misconfigured: missing REMOVE_BG_API_KEY' });
    }

    console.log('📥 /remove-bg request — base64 length:', imageBase64.length);

    // Build form data for remove.bg: accept base64 directly
    const form = new FormData();
    form.append('image_file_b64', imageBase64);
    form.append('size', size);              // 'auto' keeps the original size within limits
    // form.append('bg', 'transparent');    // default is transparent for PNG (optional)
    // form.append('type', 'auto');         // optional hints to remove.bg

    console.log('↗️  Forwarding to remove.bg…');
    const r = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: { 'X-Api-Key': process.env.REMOVE_BG_API_KEY },
      body: form,
    });

    const buf = Buffer.from(await r.arrayBuffer());
    if (!r.ok) {
      const snippet = buf.toString('utf8').slice(0, 500);
      console.warn('🛑 remove.bg error:', r.status, snippet);
      return res.status(r.status).json({ error: snippet });
    }

    const pngBase64 = buf.toString('base64');
    console.log('✅ remove.bg success — bytes:', buf.byteLength);

    // Return JSON that your app expects
    return res.json({ pngBase64 });
  } catch (err) {
    console.error('🔥 Server error:', err);
    return res.status(500).json({ error: err?.message ?? 'Unknown server error' });
  }
});

// Optional: root route
app.get('/', (_req, res) => {
  res.type('text').send('remove-bg proxy is running. Try GET /ping or POST /remove-bg');
});

// Start server
const PORT = process.env.PORT || 8788;
app.listen(PORT, () => {
  console.log(`🚀 remove-bg proxy listening on http://localhost:${PORT}`);
});
