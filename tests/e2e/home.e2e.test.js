'use strict';
// 首页浏览器用例：设置了 AIDH_SERVICE_WEB_URL 时对着该地址测；否则在进程内起本地服务再测。
// 只读页面，不造数、无需清理，可重复执行。
const test = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');

const BODY_LINE = '这是核验编号走查项目的首页。';
const WELCOME = '欢迎体验功能走查';
const COPYRIGHT = '© 2026 核验编号走查';

const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'mobile', width: 375, height: 667 },
  { name: 'narrow', width: 320, height: 568 },
];

let server;
let base;
let browser;

test.before(async () => {
  const url = process.env.AIDH_SERVICE_WEB_URL;
  if (url) {
    base = url.replace(/\/+$/, '');
  } else {
    const { loadPage, createServer } = require('../../src/server.js');
    server = createServer(loadPage());
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
  }
  browser = await chromium.launch();
});

test.after(async () => {
  if (browser) await browser.close();
  if (server) await new Promise((resolve) => server.close(resolve));
});

// 取元素中文字本身的包围盒（不是块级盒子），用于判断文字是否居中。
async function textBox(locator) {
  return locator.evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
  });
}

async function style(locator) {
  return locator.evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      fontSize: s.fontSize, color: s.color, fontWeight: s.fontWeight,
      fontFamily: s.fontFamily, textAlign: s.textAlign, display: s.display,
    };
  });
}

for (const vp of VIEWPORTS) {
  test(`首页（${vp.name} ${vp.width}×${vp.height}）`, async (t) => {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    t.after(() => context.close());

    const res = await page.goto(`${base}/`);
    assert.equal(res.status(), 200);

    const main = page.getByRole('main');
    const footer = page.getByRole('contentinfo');
    const bodyLine = main.locator('p');
    const footerParas = footer.locator('p');
    const welcome = footerParas.nth(0);
    const copyright = footerParas.nth(1);

    await t.test('AC1 页面可见内容只有三项，顺序为正文、欢迎语、版权说明', async () => {
      const lines = (await page.evaluate(() => document.body.innerText))
        .split('\n').map((s) => s.trim()).filter(Boolean);
      // 窄屏下文字可能折行，innerText 不会因自动折行插入换行，因此按段落核对即可
      assert.deepEqual(lines, [BODY_LINE, WELCOME, COPYRIGHT]);
      const others = await page.locator('a, img, nav, button, svg, video, iframe, input, picture, canvas').count();
      assert.equal(others, 0);
      assert.equal(await page.getByRole('link').count(), 0);
      assert.equal(await page.getByRole('img').count(), 0);
      assert.equal(await page.getByRole('navigation').count(), 0);
      assert.equal(await page.getByRole('button').count(), 0);
      assert.equal(await bodyLine.count(), 1);
      assert.equal(await footerParas.count(), 2);
    });

    await t.test('AC2 版权说明逐字一致', async () => {
      assert.equal(await copyright.textContent(), COPYRIGHT);
    });

    await t.test('AC3 欢迎语逐字一致', async () => {
      assert.equal(await welcome.textContent(), WELCOME);
    });

    await t.test('AC4 欢迎语紧挨在版权说明正上方并独占一行', async () => {
      const isNext = await welcome.evaluate((el, text) =>
        el.nextElementSibling !== null && el.nextElementSibling.textContent === text, COPYRIGHT);
      assert.ok(isNext, '欢迎语的下一个元素应是版权说明');
      const w = await welcome.boundingBox();
      const c = await copyright.boundingBox();
      assert.ok(w.y + w.height <= c.y + 0.5, '欢迎语应在版权说明上方');
      assert.ok(c.y - (w.y + w.height) <= 8, '二者应紧挨');
      assert.equal((await style(welcome)).display, 'block');
      const footerContentWidth = await footer.evaluate((el) => {
        const s = getComputedStyle(el);
        return el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      });
      assert.ok(Math.abs(w.width - footerContentWidth) <= 1, '欢迎语应独占一行');
    });

    await t.test('AC5 欢迎语水平居中', async () => {
      const box = await textBox(welcome);
      assert.ok(Math.abs(box.left - (vp.width - box.right)) <= 1, `左右留白应相等：${JSON.stringify(box)}`);
      assert.equal((await style(welcome)).textAlign, 'center');
    });

    await t.test('AC6/AC11 欢迎语与正文字号均为 16px，颜色、字重、字体相同', async () => {
      const ws = await style(welcome);
      const bs = await style(bodyLine);
      assert.equal(bs.fontSize, '16px');
      assert.equal(ws.fontSize, '16px');
      assert.equal(ws.color, bs.color);
      assert.equal(ws.fontWeight, bs.fontWeight);
      assert.equal(ws.fontFamily, bs.fontFamily);
    });

    await t.test('AC8 标签页标题', async () => {
      assert.equal(await page.title(), '核验编号走查');
    });

    await t.test('AC9 正文水平居中', async () => {
      const box = await textBox(bodyLine);
      assert.ok(Math.abs(box.left - (vp.width - box.right)) <= 1, `左右留白应相等：${JSON.stringify(box)}`);
      assert.equal((await style(bodyLine)).textAlign, 'center');
    });

    await t.test('AC10 页脚贴在可视区域底部，正文在上方', async () => {
      const f = await footer.boundingBox();
      assert.ok(Math.abs(f.y + f.height - vp.height) <= 1, `页脚底边应在视口底部：${JSON.stringify(f)}`);
      const b = await bodyLine.boundingBox();
      const w = await welcome.boundingBox();
      assert.ok(b.y + b.height < w.y, '正文应在欢迎语上方');
    });

    await t.test('LF-004 无横向滚动，三段文字都在视口内', async () => {
      const overflow = await page.evaluate(() =>
        document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(overflow <= 0, `不应有横向滚动：${overflow}`);
      for (const loc of [bodyLine, welcome, copyright]) {
        const box = await textBox(loc);
        assert.ok(box.left >= 0 && box.right <= vp.width, `文字应在视口内：${JSON.stringify(box)}`);
      }
    });

    await page.screenshot({ path: path.join(os.tmpdir(), `home-${vp.name}.png`), fullPage: true });
  });
}

test('AC7 首页以外的路径返回 404', async () => {
  const res = await fetch(`${base}/other`);
  assert.equal(res.status, 404);
  assert.ok(!(await res.text()).includes(WELCOME));
});
