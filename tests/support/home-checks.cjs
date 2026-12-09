'use strict';
// 首页验收检查 C1–C10（编码计划 5.1）。开发者测试与端到端用例共用。
// 用镜像中全局安装的 playwright（NODE_PATH=/usr/lib/node_modules）。
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const COPYRIGHT = '© 2026 功能走查'; // "© 2026 功能走查"
const TOLERANCE = 1; // px，子像素取整

function near(actual, expected, label) {
  assert.ok(
    Math.abs(actual - expected) <= TOLERANCE,
    `${label}: 实际 ${actual}，期望 ${expected}（容差 ±${TOLERANCE}px）`,
  );
}

/**
 * 在当前 node:test 文件中注册首页检查。
 * @param {() => string} getUrl 返回首页地址（在 before 之后调用）
 */
function registerHomeChecks(getUrl) {
  let browser;

  before(async () => {
    browser = await chromium.launch();
  });
  after(async () => {
    if (browser) await browser.close();
  });

  async function openHome(options = {}) {
    const { viewport = { width: 1280, height: 800 }, ...rest } = options;
    const context = await browser.newContext({ viewport, ...rest });
    const page = await context.newPage();
    const requests = [];
    page.on('request', (r) => requests.push(r));
    const response = await page.goto(getUrl(), { waitUntil: 'load' });
    assert.ok(response, '首页没有响应');
    assert.equal(response.status(), 200, '首页状态码应为 200');
    return { context, page, requests };
  }

  async function withHome(options, fn) {
    const { context, page, requests } = await openHome(options);
    try {
      await fn(page, requests);
    } finally {
      await context.close();
    }
  }

  async function footerBox(page) {
    return page.evaluate(() => {
      const f = document.querySelector('footer');
      const r = f.getBoundingClientRect();
      const cs = getComputedStyle(f);
      return {
        top: r.top,
        bottom: r.bottom,
        innerHeight: window.innerHeight,
        paddingTop: cs.paddingTop,
        paddingBottom: cs.paddingBottom,
        position: cs.position,
        isLastChild: document.body.lastElementChild === f,
      };
    });
  }

  async function assertPinnedToBottom(page, label) {
    const b = await footerBox(page);
    near(b.bottom, b.innerHeight, `${label} footer 下边缘与窗口底边`);
    assert.equal(b.paddingTop, '16px', `${label} footer padding-top`);
    assert.equal(b.paddingBottom, '16px', `${label} footer padding-bottom`);
    assert.ok(b.isLastChild, `${label} footer 应是 body 的最后一个元素`);
  }

  async function assertCentered(page, label) {
    const m = await page.evaluate(() => {
      const f = document.querySelector('footer');
      const range = document.createRange();
      range.selectNodeContents(f);
      const r = range.getBoundingClientRect();
      const cw = document.documentElement.clientWidth;
      return { left: r.left, right: cw - r.right, width: r.width };
    });
    assert.ok(m.width > 0, `${label} 文字宽度应大于 0`);
    near(m.left, m.right, `${label} 文字左右两侧距离`);
  }

  describe('首页验收检查', () => {
    it('C1 版权说明是唯一的 contentinfo 地标，文字逐字一致', async () => {
      await withHome({}, async (page) => {
        const footer = page.getByRole('contentinfo');
        assert.equal(await footer.count(), 1, 'contentinfo 应恰有 1 个');
        const text = (await footer.textContent()).trim();
        assert.equal(text, COPYRIGHT);
        assert.deepEqual(
          [...text].map((c) => c.codePointAt(0)),
          [...COPYRIGHT].map((c) => c.codePointAt(0)),
          '逐字符（含 U+00A9 与 U+0020）比较',
        );
      });
    });

    it('C2 纯文字，不是链接，也不是链接样式', async () => {
      await withHome({}, async (page) => {
        assert.equal(await page.getByRole('link').count(), 0, '不应有 link');
        assert.equal(await page.locator('a').count(), 0, '不应有 a 元素');
        const s = await page.evaluate(() => {
          const cs = getComputedStyle(document.querySelector('footer'));
          return { cursor: cs.cursor, deco: cs.textDecorationLine };
        });
        assert.notEqual(s.cursor, 'pointer');
        assert.equal(s.deco, 'none');
      });
    });

    it('C3 浏览器语言为英文时文字不变', async () => {
      await withHome(
        { locale: 'en-US', extraHTTPHeaders: { 'Accept-Language': 'en-US' } },
        async (page) => {
          const text = (await page.getByRole('contentinfo').textContent()).trim();
          assert.equal(text, COPYRIGHT);
        },
      );
    });

    it('C4 不满一屏时贴窗口最底部，上下各 16px，窗口高度改变后仍贴底', async () => {
      for (const viewport of [{ width: 1280, height: 800 }, { width: 375, height: 667 }]) {
        await withHome({ viewport }, async (page) => {
          await assertPinnedToBottom(page, `${viewport.width}×${viewport.height}`);
          if (viewport.width === 1280) {
            await page.setViewportSize({ width: 1280, height: 500 });
            await assertPinnedToBottom(page, '改为 1280×500 后');
          }
        });
      }
    });

    it('C5 内容超过一屏时位于全部内容之后，随页面滚动', async () => {
      await withHome({}, async (page) => {
        await page.evaluate(() => {
          const filler = document.createElement('div');
          filler.id = 'test-filler';
          filler.style.height = '3000px';
          filler.style.flexShrink = '0';
          document.body.insertBefore(filler, document.body.firstChild);
          window.scrollTo(0, 0);
        });
        const before = await page.evaluate(() => {
          const f = document.querySelector('footer').getBoundingClientRect();
          const fill = document.getElementById('test-filler').getBoundingClientRect();
          return {
            position: getComputedStyle(document.querySelector('footer')).position,
            footerTop: f.top,
            fillerBottom: fill.bottom,
            innerHeight: window.innerHeight,
          };
        });
        assert.equal(before.position, 'static', 'footer 不应 fixed/sticky');
        assert.ok(before.footerTop >= before.fillerBottom - TOLERANCE, 'footer 应在全部内容之后');
        assert.ok(before.footerTop > before.innerHeight, '滚动前应看不到 footer');

        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        const afterScroll = await page.evaluate(() => {
          const f = document.querySelector('footer').getBoundingClientRect();
          return { top: f.top, bottom: f.bottom, innerHeight: window.innerHeight, scrollY: window.scrollY };
        });
        assert.ok(afterScroll.scrollY > 0, '页面应可滚动');
        near(afterScroll.bottom, afterScroll.innerHeight, '滚到末尾后 footer 下边缘与窗口底边');
        assert.ok(
          Math.abs(afterScroll.top - before.footerTop) > TOLERANCE,
          'footer 相对窗口的位置应随滚动变化',
        );
      });
    });

    it('C6 水平居中，窗口宽度改变后仍居中', async () => {
      for (const viewport of [{ width: 1280, height: 800 }, { width: 375, height: 667 }]) {
        await withHome({ viewport }, async (page) => {
          await assertCentered(page, `${viewport.width}×${viewport.height}`);
          if (viewport.width === 1280) {
            await page.setViewportSize({ width: 800, height: 800 });
            await assertCentered(page, '改为 800 宽后');
          }
        });
      }
    });

    it('C7 正文 16px，版权说明 14px', async () => {
      await withHome({}, async (page) => {
        const s = await page.evaluate(() => ({
          body: getComputedStyle(document.body).fontSize,
          footer: getComputedStyle(document.querySelector('footer')).fontSize,
        }));
        assert.equal(s.body, '16px');
        assert.equal(s.footer, '14px');
      });
    });

    it('C8 除版权说明外没有其他可见内容', async () => {
      await withHome({}, async (page) => {
        const s = await page.evaluate(() => ({
          text: document.body.innerText.trim(),
          media: document.querySelectorAll('img,svg,video,canvas,iframe,button,input').length,
        }));
        assert.equal(s.text, COPYRIGHT);
        assert.equal(s.media, 0, '不应有图片、按钮、输入框等元素');
      });
    });

    it('C9 标题“功能走查”，白底，文字 #333', async () => {
      await withHome({}, async (page) => {
        assert.equal(await page.title(), '功能走查');
        const s = await page.evaluate(() => ({
          bg: getComputedStyle(document.body).backgroundColor,
          bodyColor: getComputedStyle(document.body).color,
          footerColor: getComputedStyle(document.querySelector('footer')).color,
        }));
        assert.equal(s.bg, 'rgb(255, 255, 255)');
        assert.equal(s.bodyColor, 'rgb(51, 51, 51)');
        assert.equal(s.footerColor, 'rgb(51, 51, 51)');
      });
    });

    it('C10 系统字体栈，不加载额外字体或其他子资源', async () => {
      await withHome({}, async (page, requests) => {
        const s = await page.evaluate(() => ({
          family: getComputedStyle(document.body).fontFamily,
          fonts: document.fonts.size,
        }));
        assert.ok(s.family.startsWith('system-ui'), `font-family 应以 system-ui 开头：${s.family}`);
        assert.ok(s.family.includes('"PingFang SC"'), 'font-family 应含 "PingFang SC"');
        assert.ok(s.family.includes('"Microsoft YaHei"'), 'font-family 应含 "Microsoft YaHei"');
        assert.equal(s.fonts, 0, '不应有 @font-face');
        const fontReqs = requests.filter((r) => r.resourceType() === 'font');
        assert.equal(fontReqs.length, 0, '不应请求字体');
        const origin = new URL(getUrl()).origin;
        const sub = requests.filter((r) => {
          const u = new URL(r.url());
          return r.resourceType() !== 'document' && u.origin === origin && u.pathname !== '/favicon.ico';
        });
        assert.deepEqual(sub.map((r) => r.url()), [], '不应有其他子资源请求');
        const others = requests.filter((r) => new URL(r.url()).origin !== origin);
        assert.deepEqual(others.map((r) => r.url()), [], '不应请求外部资源');
      });
    });
  });
}

module.exports = { registerHomeChecks, COPYRIGHT };
