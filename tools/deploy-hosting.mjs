// Publica a pasta public/ no Firebase Hosting (carneiro-tennis.web.app) pela API REST.
// Usa um token de acesso temporário (variável ACCESS_TOKEN), gerado no GitHub Actions sem chave guardada.
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {join, relative, sep} from 'node:path';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';

const SITE = process.env.SITE || 'carneiro-tennis', DIR = process.env.DIR || 'public', TOKEN = process.env.ACCESS_TOKEN;
if (!TOKEN) { console.error('Falta ACCESS_TOKEN'); process.exit(1); }
const API = 'https://firebasehosting.googleapis.com/v1beta1/';
const H = {Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json'};
async function call(method, url, body, headers = H) {
  const r = await fetch(url, {method, headers, body: body === undefined ? undefined : (Buffer.isBuffer(body) ? body : JSON.stringify(body))});
  const t = await r.text(); if (!r.ok) throw new Error(`${method} ${url} → ${r.status} ${t.slice(0, 400)}`); return t ? JSON.parse(t) : {};
}
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); if (f.startsWith('.')) return []; return statSync(p).isDirectory() ? walk(p) : [p]; });

const files = {}, blobs = {};
for (const p of walk(DIR)) { const gz = gzipSync(readFileSync(p), {level: 9}), h = createHash('sha256').update(gz).digest('hex'); files['/' + relative(DIR, p).split(sep).join('/')] = h; blobs[h] = gz; }
console.log(`${Object.keys(files).length} arquivos`);

const ver = await call('POST', `${API}sites/${SITE}/versions`, {config: {headers: [{glob: '**/*.@(html|js|webmanifest)', headers: {'Cache-Control': 'no-cache'}}]}});
console.log('versão', ver.name);
const pop = await call('POST', `${API}${ver.name}:populateFiles`, {files});
const need = pop.uploadRequiredHashes || [];
for (const h of need) await call('POST', `${pop.uploadUrl}/${h}`, blobs[h], {Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/octet-stream'});
console.log(`${need.length} enviados`);
await call('PATCH', `${API}${ver.name}?update_mask=status`, {status: 'FINALIZED'});
const rel = await call('POST', `${API}sites/${SITE}/releases?versionName=${encodeURIComponent(ver.name)}`, {message: process.env.MSG || 'GitHub Actions'});
console.log('publicado:', rel.name, '→ https://' + SITE + '.web.app');
