'use strict';
// 开发者测试：本地静态服务 + Chromium 跑 C1–C10，另加 U1（源码与页面文件清单）。
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { startStaticServer, ROOT } = require('../support/static-server.cjs');
const { registerHomeChecks } = require('../support/home-checks.cjs');

let server;
before(async () => {
  server = await startStaticServer();
});
after(async () => {
  if (server) await server.close();
});

describe('U1 只有一个页面文件，源码不引用外部资源与脚本', () => {
  it('web/public/ 下只有 index.html', () => {
    assert.deepEqual(fs.readdirSync(ROOT).sort(), ['index.html']);
  });
  it('index.html 不含链接、脚本、外链样式与字体', () => {
    const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    for (const banned of ['<a', '<script', '<link', '<img', '@font-face', '@import', 'url(']) {
      assert.ok(!src.toLowerCase().includes(banned.toLowerCase()), `不应出现 ${banned}`);
    }
  });
});

registerHomeChecks(() => `${server.url}/`);
