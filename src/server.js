'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PAGE_PATH = path.join(__dirname, '..', 'public', 'index.html');

function log(level, msg, extra) {
  const line = JSON.stringify({ level, msg, ...extra });
  (level === 'error' ? process.stderr : process.stdout).write(line + '\n');
}

/** 读取首页内容（启动时读入内存）。 */
function loadPage() {
  return fs.readFileSync(PAGE_PATH);
}

/** 创建 HTTP 服务：只有 GET/HEAD / 返回首页，其余一律 404。 */
function createServer(page) {
  return http.createServer((req, res) => {
    const pathname = (req.url || '').split('?')[0];
    if (pathname === '/' && (req.method === 'GET' || req.method === 'HEAD')) {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': page.length,
      });
      res.end(req.method === 'HEAD' ? undefined : page);
      return;
    }
    const body = 'Not Found';
    res.writeHead(404, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Length': Buffer.byteLength(body),
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  });
}

if (require.main === module) {
  process.on('uncaughtException', (err) => {
    log('error', `${err.name}: ${err.message}`);
    process.exit(1);
  });
  const port = Number(process.env.PORT) || 8080;
  const server = createServer(loadPage());
  server.on('error', (err) => {
    log('error', `${err.code || err.name}: listen failed`);
    process.exit(1);
  });
  server.listen(port, () => log('info', 'listening', { port }));
  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

module.exports = { loadPage, createServer };
