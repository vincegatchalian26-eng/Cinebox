const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Dynamic Build ID cached on server startup and refreshed periodically
let NEXT_BUILD_ID = 'o9oyo5k_YK-qaiw8FpXNh'; 

const STREAM_API_URL = 'https://api.wecollege.net';
const MOVY_URL = 'https://www.movy.sx';
const HEADERS = {
  'Referer': `${MOVY_URL}/`,
  'Origin': MOVY_URL,
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
};

// Cryptographic constants utilized by the stream cipher
const D_CONSTANTS = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174
];
const MAGIC_BYTES = [109, 118, 109, 49]; // ASCII for "mvm1"

// Core-js/XOR Crypto Functions
function o_hash(e) {
  e >>>= 0;
  e ^= e >>> 16;
  e = Math.imul(e, 0x85ebca6b) >>> 0;
  e ^= e >>> 13;
  e = Math.imul(e, 0xc2b2ae35) >>> 0;
  return (e ^= e >>> 16) >>> 0;
}

function u_rotate(e, a) {
  e >>>= 0;
  let shift = a & 31;
  if (shift === 0) return e >>> 0;
  return (e << shift | e >>> (32 - shift)) >>> 0;
}

function r_isEven(e) {
  return (e * (e + 1) & 1) == 0;
}

function base64ToBytes(str) {
  const pad = str.replace(/-/g, "+").replace(/_/g, "/").padEnd(4 * Math.ceil(str.length / 4), "=");
  const binary = atob(pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function keySchedule(seed, mediaId) {
  let s = Array(61);
  let n = o_hash(function(e) {
    let a = 0x811c9dc5;
    for (let t = 0; t < e.length; t++) {
      a = Math.imul(a ^ e.charCodeAt(t), 0x1000193) >>> 0;
    }
    return o_hash(a);
  }(seed) ^ o_hash((mediaId | 0) >>> 0 ^ 0x9e3779b9)) >>> 0;

  for (let e = 0; e < 8; e++) {
    if (r_isEven(e)) {
      let a = n % 61;
      n = u_rotate(n + 0x9e3779b9 >>> 0, 7 + (7 & e));
      s[a] = (n ^ o_hash(n)) >>> 0;
      n = o_hash(n + a >>> 0);
    } else {
      s[e] = D_CONSTANTS[15 & e];
    }
  }
  return { S: s, acc: o_hash(0xa5a5a5a5 ^ n) >>> 0 };
}

function nextRandomWord(e, a) {
  let n = e.S;
  let l = e.acc;
  let d_val = l % 61;
  let i_val = 0 - Number(d_val in n);
  let r_val = n[d_val] >>> 0;
  let c_val = Math.imul(0x9e3779b9, a + 1) >>> 0;
  let b_val = (((l ^ (r_val ^ c_val) >>> 0) >>> 0 | (l & (r_val ^ c_val) & i_val) >>> 0) >>> 0) >>> 0;
  b_val = (u_rotate(b_val + l >>> 0, 31 & d_val) ^ u_rotate(l, 31 & Math.imul(d_val, 7))) >>> 0;
  l = o_hash(b_val + 0x9e3779b9 >>> 0);
  n[d_val] = l >>> 0;
  e.acc = l;
  return l >>> 0;
}

function generateKeyBytes(seed, mediaId, length) {
  let state = keySchedule(seed, mediaId);
  let n_bytes = new Uint8Array(length);
  let l_idx = 0;
  for (let e = 0; e < length; ) {
    let a_val = nextRandomWord(state, l_idx++);
    n_bytes[e++] = a_val & 255;
    if (e < length) n_bytes[e++] = (a_val >>> 8) & 255;
    if (e < length) n_bytes[e++] = (a_val >>> 16) & 255;
    if (e < length) n_bytes[e++] = (a_val >>> 24) & 255;
  }
  return n_bytes;
}

function decryptPayload(payloadBase64, seed, mediaId) {
  let n = base64ToBytes(payloadBase64);
  let t = n.length;
  let l_bytes = generateKeyBytes(seed, mediaId, t);
  for (let e = 0; e < n.length; e++) {
    n[e] ^= l_bytes[e];
  }
  for (let e = 0; e < MAGIC_BYTES.length; e++) {
    if (n[e] !== MAGIC_BYTES[e]) {
      throw Error("decrypt failed: bad seed or tampered payload");
    }
  }
  let s = n.subarray(MAGIC_BYTES.length);
  return new TextDecoder("utf-8").decode(s);
}

// Fetch current build ID dynamically from Movy
async function fetchBuildId() {
  try {
    const res = await fetch(MOVY_URL, { headers: HEADERS });
    if (res.ok) {
      const html = await res.text();
      const match = html.match(/"buildId":"([^"]+)"/);
      if (match && match[1]) {
        NEXT_BUILD_ID = match[1];
        console.log(`[Cinebox] Dynamic build ID updated: ${NEXT_BUILD_ID}`);
      }
    }
  } catch (error) {
    console.error('[Cinebox] Failed to fetch build ID dynamically, using fallback:', error.message);
  }
}

// Routes Definition
app.use(express.static(path.join(__dirname, 'public')));

// 1. Browse Movies Grid Endpoint
app.get('/api/browse/movies', async (req, res) => {
  try {
    const url = `${MOVY_URL}/_next/data/${NEXT_BUILD_ID}/en/browse/movie.json`;
    const response = await fetch(url, { headers: HEADERS });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    res.json(json.pageProps.initialGrid || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Browse TV Shows Grid Endpoint
app.get('/api/browse/shows', async (req, res) => {
  try {
    const url = `${MOVY_URL}/_next/data/${NEXT_BUILD_ID}/en/browse/tv.json`;
    const response = await fetch(url, { headers: HEADERS });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    res.json(json.pageProps.initialGrid || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Search Endpoint (Queries the 4k-library database on api.wecollege.net)
app.get('/api/search', async (req, res) => {
  const query = req.query.q || '';
  try {
    const url = `${STREAM_API_URL}/4k-library?search=${encodeURIComponent(query)}`;
    const response = await fetch(url, { headers: HEADERS });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    res.json(json.items || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Details Endpoint (Fetches specific metadata for details page)
app.get('/api/details', async (req, res) => {
  const { tmdbId, mediaType } = req.query;
  if (!tmdbId || !mediaType) return res.status(400).json({ error: 'Missing tmdbId or mediaType' });
  try {
    const url = `${MOVY_URL}/_next/data/${NEXT_BUILD_ID}/en/${mediaType}/${tmdbId}.json`;
    const response = await fetch(url, { headers: HEADERS });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    res.json(json.pageProps.details || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Stream Endpoint (Decrypts and serves raw playable streams)
app.get('/api/stream', async (req, res) => {
  const { tmdbId, mediaType, title, year, imdbId, seasonId, episodeId } = req.query;
  if (!tmdbId || !mediaType || !title || !year) {
    return res.status(400).json({ error: 'Missing required parameters: tmdbId, mediaType, title, year' });
  }

  try {
    // A. Fetch Dynamic Seed
    const seedUrl = `${STREAM_API_URL}/seed?mediaId=${tmdbId}`;
    const seedRes = await fetch(seedUrl, { headers: HEADERS });
    if (!seedRes.ok) throw new Error(`Seed status ${seedRes.status}`);
    const seedJson = await seedRes.json();
    const seed = seedJson.seed;

    // B. Fetch Encrypted Sources Payload
    const streamParams = new URLSearchParams({
      title: title, // Already encoded when building query or keep raw
      mediaType: mediaType,
      year: String(year),
      tmdbId: String(tmdbId),
      imdbId: imdbId || '',
      enc: '2',
      seed: seed
    });
    if (seasonId) streamParams.append('seasonId', String(seasonId));
    if (episodeId) streamParams.append('episodeId', String(episodeId));

    const sourcesUrl = `${STREAM_API_URL}/miami/sources?${streamParams.toString()}`;
    const sourcesRes = await fetch(sourcesUrl, { headers: HEADERS });
    if (!sourcesRes.ok) throw new Error(`Sources status ${sourcesRes.status}`);
    const encryptedPayload = await sourcesRes.text();

    // C. Decrypt and parse the JSON
    const decryptedString = decryptPayload(encryptedPayload, seed, tmdbId);
    const decryptedJson = JSON.parse(decryptedString);

    // D. Rewrite stream links to route through our stream proxy to bypass CORS/Referer hotlink blocks
    if (decryptedJson.playlist) {
      decryptedJson.playlist = `/api/proxy?url=${encodeURIComponent(decryptedJson.playlist)}`;
    }
    if (decryptedJson.sources && Array.isArray(decryptedJson.sources)) {
      decryptedJson.sources = decryptedJson.sources.map(src => {
        if (src.url) {
          src.url = `/api/proxy?url=${encodeURIComponent(src.url)}`;
        }
        return src;
      });
    }
    if (decryptedJson.thumbnail) {
      decryptedJson.thumbnail = `/api/proxy?url=${encodeURIComponent(decryptedJson.thumbnail)}`;
    }

    res.json(decryptedJson);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. Stream Proxy Endpoint (bypasses CORS & Referer hotlink blocks on media servers)
app.get('/api/proxy', async (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl) return res.status(400).send('Missing url parameter');

  try {
    const proxyHeaders = {
      'Referer': 'https://www.movy.sx/',
      'Origin': 'https://www.movy.sx',
      'User-Agent': req.headers['user-agent'] || 'Mozilla/5.0'
    };

    const response = await fetch(targetUrl, { headers: proxyHeaders });
    if (!response.ok) {
      return res.status(response.status).send(`Upstream returned error status ${response.status}`);
    }

    // Set CORS headers so the browser can play it
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');

    const contentType = response.headers.get('content-type') || '';
    
    // Check if it is an M3U8 playlist file (master or segment index)
    if (contentType.includes('mpegurl') || contentType.includes('mpegURL') || targetUrl.includes('.m3u8')) {
      const text = await response.text();
      
      // Parse the .m3u8 content and rewrite absolute or relative URLs
      const lines = text.split('\n');
      const rewrittenLines = lines.map(line => {
        const trimmed = line.trim();
        if (trimmed === '' || trimmed.startsWith('#')) {
          // Rewrite potential URIs inside tags (like AES-128 keys)
          if (trimmed.startsWith('#EXT-X-KEY') || trimmed.startsWith('#EXT-X-MAP')) {
            return line.replace(/(URI|URL)="([^"]+)"/g, (match, paramName, uriValue) => {
              let absoluteUrl = uriValue;
              if (!uriValue.startsWith('http://') && !uriValue.startsWith('https://')) {
                absoluteUrl = new URL(uriValue, targetUrl).href;
              }
              return `${paramName}="/api/proxy?url=${encodeURIComponent(absoluteUrl)}"`;
            });
          }
          return line;
        }

        // It is a streaming URL. Resolve relative path to absolute
        let absoluteUrl = trimmed;
        if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
          absoluteUrl = new URL(trimmed, targetUrl).href;
        }

        return `/api/proxy?url=${encodeURIComponent(absoluteUrl)}`;
      });

      res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
      return res.send(rewrittenLines.join('\n'));
    }

    // For video segment files (.ts chunks) or other binary assets, stream directly to the client
    const destContentType = contentType || 'video/mp2t';
    res.setHeader('Content-Type', destContentType);
    
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return res.send(buffer);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

// Listen on server start
app.listen(PORT, async () => {
  console.log(`[Cinebox] Server started at http://localhost:${PORT}`);
  await fetchBuildId();
});
