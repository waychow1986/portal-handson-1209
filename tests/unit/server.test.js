'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadPage, createServer } = require('../../src/server.js');

const ROOT = path.join(__dirname, '..', '..');
const BODY_LINE = '这是核验编号走查项目的首页。';
const WELCOME = '欢迎体验功能走查';
const COPYRIGHT = '© 2026 核验编号走查';

let server;
let base;

test.before(async () => {
  server = createServer(loadPage());
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => new Promise((resolve) => server.close(resolve)));

function count(haystack, needle) {
  return haystack.split(needle).length - 1;
}

test('GET / 返回首页，三段文字各恰好出现一次', async () => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'text/html; charset=utf-8');
  const html = await res.text();
  assert.equal(count(html, BODY_LINE), 1);
  assert.equal(count(html, WELCOME), 1);
  assert.equal(count(html, COPYRIGHT), 1);
  assert.match(html, /<title>核验编号走查<\/title>/);
});

test('GET /?a=1 同样返回首页', async () => {
  const res = await fetch(`${base}/?a=1`);
  assert.equal(res.status, 200);
  assert.ok((await res.text()).includes(WELCOME));
});

test('HEAD / 返回 200 且无正文', async () => {
  const res = await fetch(`${base}/`, { method: 'HEAD' });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'text/html; charset=utf-8');
  assert.equal(await res.text(), '');
});

for (const [method, p] of [['GET', '/other'], ['GET', '/index.html'], ['POST', '/']]) {
  test(`${method} ${p} 返回 404 纯文本`, async () => {
    const res = await fetch(`${base}${p}`, { method });
    assert.equal(res.status, 404);
    assert.equal(res.headers.get('content-type'), 'text/plain; charset=utf-8');
    const body = await res.text();
    assert.equal(body, 'Not Found');
    assert.ok(!body.includes(WELCOME));
  });
}

test('public/ 只有 index.html，且不含链接、图片、导航、脚本等元素', () => {
  assert.deepEqual(fs.readdirSync(path.join(ROOT, 'public')), ['index.html']);
  const html = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
  for (const tag of ['<a', '<img', '<nav', '<script', '<link', '<iframe']) {
    assert.ok(!new RegExp(`${tag}[\\s>]`, 'i').test(html), `不应包含 ${tag}`);
  }
});

test('欢迎语只出现在 public/index.html', () => {
  const hits = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (fs.readFileSync(full, 'utf8').includes(WELCOME)) hits.push(path.relative(ROOT, full));
    }
  };
  walk(path.join(ROOT, 'src'));
  walk(path.join(ROOT, 'public'));
  assert.deepEqual(hits, [path.join('public', 'index.html')]);
});
