const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../src/index');

function request(server, method, path, body) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: server.address().port,
      path,
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(data) }));
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

describe('API Gateway', () => {
  let server;

  it('should start the server', async () => {
    server = app.listen(0);
  });

  it('GET / returns service info', async () => {
    const res = await request(server, 'GET', '/');
    assert.equal(res.status, 200);
    assert.equal(res.body.service, 'api-gateway');
  });

  it('GET /api/users returns user list', async () => {
    const res = await request(server, 'GET', '/api/users');
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body));
    assert.equal(res.body.length, 2);
  });

  it('POST /api/users creates a user', async () => {
    const res = await request(server, 'POST', '/api/users', { name: 'Charlie' });
    assert.equal(res.status, 201);
    assert.equal(res.body.name, 'Charlie');
  });

  it('POST /api/users without name returns 400', async () => {
    const res = await request(server, 'POST', '/api/users', {});
    assert.equal(res.status, 400);
  });

  it('should stop the server', () => {
    server.close();
  });
});
