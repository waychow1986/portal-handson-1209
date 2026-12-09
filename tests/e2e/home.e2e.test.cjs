'use strict';
// 端到端用例：对着部署后的首页（AIDH_SERVICE_WEB_URL）跑 E1 与 C1–C10。
// 不读写数据，可重复执行；缺少地址时直接失败。
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { registerHomeChecks } = require('../support/home-checks.cjs');

const BASE = process.env.AIDH_SERVICE_WEB_URL;

function homeUrl() {
  assert.ok(BASE, '缺少环境变量 AIDH_SERVICE_WEB_URL');
  return new URL('/', BASE).toString();
}

describe('E1 接口契约', () => {
  it('GET / 返回 200，text/html; charset=utf-8', async () => {
    const res = await fetch(homeUrl());
    assert.equal(res.status, 200);
    const type = (res.headers.get('content-type') || '').toLowerCase();
    assert.ok(type.includes('text/html'), `content-type: ${type}`);
    assert.ok(type.includes('charset=utf-8'), `content-type: ${type}`);
  });
});

registerHomeChecks(homeUrl);
