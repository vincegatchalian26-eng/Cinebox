// Cinebox - Cloudflare Workers Serverless Backend
const STREAM_API_URL = 'https://api.wecollege.net';
const MOVY_URL = 'https://www.movy.sx';
const HEADERS = {
  'Referer': `${MOVY_URL}/`,
  'Origin': MOVY_URL,
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
};

const D_CONSTANTS = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174
];
const MAGIC_BYTES = [109, 118, 109, 49]; // "mvm1"

// Cryptography helper functions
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

// Fetch dynamic Next.js build ID
async function getBuildId() {
  try {
    const res = await fetch(MOVY_URL, { headers: HEADERS });
    if (res.ok) {
      const html = await res.text();
      const match = html.match(/"buildId":"([^"]+)"/);
      if (match && match[1]) return match[1];
    }
  } catch (e) {}
  return 'o9oyo5k_YK-qaiw8FpXNh'; // Default fallback
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // CORS preflight and setup
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': '*',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // 1. API Endpoints
    if (url.pathname.startsWith('/api/')) {
      const buildId = await getBuildId();

      // A. Browse Movies
      if (url.pathname === '/api/browse/movies') {
        const target = `${MOVY_URL}/_next/data/${buildId}/en/browse/movie.json`;
        const res = await fetch(target, { headers: HEADERS });
        const json = await res.json();
        return new Response(JSON.stringify(json.pageProps.initialGrid || {}), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // B. Browse TV Series
      if (url.pathname === '/api/browse/shows') {
        const target = `${MOVY_URL}/_next/data/${buildId}/en/browse/tv.json`;
        const res = await fetch(target, { headers: HEADERS });
        const json = await res.json();
        return new Response(JSON.stringify(json.pageProps.initialGrid || {}), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // C. Search
      if (url.pathname === '/api/search') {
        const query = url.searchParams.get('q') || '';
        const target = `${STREAM_API_URL}/4k-library?search=${encodeURIComponent(query)}`;
        const res = await fetch(target, { headers: HEADERS });
        const json = await res.json();
        return new Response(JSON.stringify(json.items || []), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // D. Details
      if (url.pathname === '/api/details') {
        const tmdbId = url.searchParams.get('tmdbId');
        const mediaType = url.searchParams.get('mediaType');
        if (!tmdbId || !mediaType) return new Response('Missing params', { status: 400 });

        const target = `${MOVY_URL}/_next/data/${buildId}/en/${mediaType}/${tmdbId}.json`;
        const res = await fetch(target, { headers: HEADERS });
        const json = await res.json();
        return new Response(JSON.stringify(json.pageProps.details || {}), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // E. Stream (Decrypter)
      if (url.pathname === '/api/stream') {
        const tmdbId = url.searchParams.get('tmdbId');
        const mediaType = url.searchParams.get('mediaType');
        const title = url.searchParams.get('title');
        const year = url.searchParams.get('year');
        const imdbId = url.searchParams.get('imdbId') || '';
        const seasonId = url.searchParams.get('seasonId');
        const episodeId = url.searchParams.get('episodeId');

        if (!tmdbId || !mediaType || !title || !year) {
          return new Response('Missing required stream parameters', { status: 400 });
        }

        try {
          // Fetch dynamic seed
          const seedUrl = `${STREAM_API_URL}/seed?mediaId=${tmdbId}`;
          const seedRes = await fetch(seedUrl, { headers: HEADERS });
          const seedJson = await seedRes.json();
          const seed = seedJson.seed;

          // Fetch encrypted payload
          const streamParams = new URLSearchParams({
            title: title,
            mediaType: mediaType,
            year: String(year),
            tmdbId: String(tmdbId),
            imdbId: imdbId,
            enc: '2',
            seed: seed
          });
          if (seasonId) streamParams.append('seasonId', String(seasonId));
          if (episodeId) streamParams.append('episodeId', String(episodeId));

          const sourcesUrl = `${STREAM_API_URL}/miami/sources?${streamParams.toString()}`;
          const sourcesRes = await fetch(sourcesUrl, { headers: HEADERS });
          const encryptedPayload = await sourcesRes.text();

          // Decrypt
          const decryptedString = decryptPayload(encryptedPayload, seed, tmdbId);
          const decryptedJson = JSON.parse(decryptedString);

          // Rewrite URLs to point to Cloudflare proxy
          const host = url.origin;
          if (decryptedJson.playlist) {
            decryptedJson.playlist = `${host}/api/proxy?url=${encodeURIComponent(decryptedJson.playlist)}`;
          }
          if (decryptedJson.sources && Array.isArray(decryptedJson.sources)) {
            decryptedJson.sources = decryptedJson.sources.map(src => {
              if (src.url) {
                src.url = `${host}/api/proxy?url=${encodeURIComponent(src.url)}`;
              }
              return src;
            });
          }
          if (decryptedJson.thumbnail) {
            decryptedJson.thumbnail = `${host}/api/proxy?url=${encodeURIComponent(decryptedJson.thumbnail)}`;
          }

          return new Response(JSON.stringify(decryptedJson), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        } catch (err) {
          return new Response(err.message, { status: 500 });
        }
      }

      // F. Stream Proxy (Bypasses CORS/Referer block on Cloudflare Edge)
      if (url.pathname === '/api/proxy') {
        const targetUrl = url.searchParams.get('url');
        if (!targetUrl) return new Response('Missing url', { status: 400 });

        try {
          const proxyHeaders = {
            'Referer': `${MOVY_URL}/`,
            'Origin': MOVY_URL,
            'User-Agent': request.headers.get('user-agent') || 'Mozilla/5.0'
          };

          const response = await fetch(targetUrl, { headers: proxyHeaders });
          if (!response.ok) {
            return new Response(`Upstream status ${response.status}`, { status: response.status });
          }

          const responseHeaders = new Headers(corsHeaders);
          const contentType = response.headers.get('content-type') || '';

          // If M3U8 file, parse and rewrite the links inside it
          if (contentType.includes('mpegurl') || contentType.includes('mpegURL') || targetUrl.includes('.m3u8')) {
            const text = await response.text();
            const lines = text.split('\n');
            const rewrittenLines = lines.map(line => {
              const trimmed = line.trim();
              if (trimmed === '' || trimmed.startsWith('#')) {
                if (trimmed.startsWith('#EXT-X-KEY') || trimmed.startsWith('#EXT-X-MAP')) {
                  return line.replace(/(URI|URL)="([^"]+)"/g, (match, paramName, uriValue) => {
                    let absoluteUrl = uriValue;
                    if (!uriValue.startsWith('http://') && !uriValue.startsWith('https://')) {
                      absoluteUrl = new URL(uriValue, targetUrl).href;
                    }
                    return `${paramName}="${url.origin}/api/proxy?url=${encodeURIComponent(absoluteUrl)}"`;
                  });
                }
                return line;
              }

              let absoluteUrl = trimmed;
              if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
                absoluteUrl = new URL(trimmed, targetUrl).href;
              }

              return `${url.origin}/api/proxy?url=${encodeURIComponent(absoluteUrl)}`;
            });

            responseHeaders.set('Content-Type', 'application/vnd.apple.mpegurl');
            return new Response(rewrittenLines.join('\n'), { headers: responseHeaders });
          }

          // For video chunks and keys, stream directly
          responseHeaders.set('Content-Type', contentType || 'video/mp2t');
          return new Response(response.body, { headers: responseHeaders });
        } catch (err) {
          return new Response(err.message, { status: 500, headers: corsHeaders });
        }
      }
    }

    // 2. Serve static frontend assets using Workers Assets binding
    return env.ASSETS.fetch(request);
  }
}
