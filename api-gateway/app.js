const http = require('http');
const url = require('url');

// Helper to parse JSON from request body
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(err);
      }
    });
  });
}

// Helper to send JSON response
function sendJSON(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// Helper to forward request to backend service
function forwardRequest(req, res, targetHost, targetPort, targetPath) {
  const options = {
    hostname: targetHost,
    port: targetPort,
    path: targetPath,
    method: req.method,
    headers: {
      ...req.headers,
      'Host': `${targetHost}:${targetPort}`
    }
  };

  const proxyReq = http.request(options, (proxyRes) => {
    let data = '';
    proxyRes.on('data', chunk => {
      data += chunk;
    });
    proxyRes.on('end', () => {
      res.writeHead(proxyRes.statusCode, { 'Content-Type': 'application/json' });
      res.end(data);
    });
  });

  proxyReq.on('error', (error) => {
    console.error('Proxy error:', error);
    sendJSON(res, 503, { message: 'Service unavailable', error: error.message });
  });

  if (req.method === 'POST' || req.method === 'PUT') {
    proxyReq.write(JSON.stringify(req.body));
  }
  proxyReq.end();
}

// Request handler
const server = http.createServer(async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  try {
    // Health check
    if (pathname === '/health') {
      return sendJSON(res, 200, { gateway: 'UP' });
    }

    // Parse body for POST/PUT
    if (req.method === 'POST' || req.method === 'PUT') {
      req.body = await parseBody(req);
    }

    // USER SERVICE ROUTES
    if (pathname.startsWith('/api/users')) {
      const targetPath = pathname.replace(/^\/api\/users/, '/api/users');
      return forwardRequest(req, res, 'user-service', 4001, targetPath);
    }

    // PRODUCT SERVICE ROUTES
    if (pathname.startsWith('/api/products')) {
      const targetPath = pathname.replace(/^\/api\/products/, '/api/products');
      return forwardRequest(req, res, 'product-service', 4002, targetPath);
    }

    // ORDER SERVICE ROUTES
    if (pathname.startsWith('/api/orders')) {
      const targetPath = pathname.replace(/^\/api\/orders/, '/api/orders');
      return forwardRequest(req, res, 'order-service', 4003, targetPath);
    }

    // 404
    sendJSON(res, 404, { message: 'Gateway route not found' });
  } catch (error) {
    console.error('Error:', error);
    sendJSON(res, 500, { message: 'Server error', error: error.message });
  }
});

module.exports = server;
