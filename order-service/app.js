const http = require('http');
const url = require('url');
const mongoose = require('mongoose');
const orderController = require('./controllers/ordercontroller');

// MongoDB
mongoose
  .connect('mongodb://order-db:27017/orders_db')
  .then(() => console.log('Order DB Connected'))
  .catch(err => console.error(err));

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
    // POST /api/orders
    if (pathname === '/api/orders' && req.method === 'POST') {
      req.body = await parseBody(req);
      return orderController.create(req, res, sendJSON);
    }

    // GET /api/orders
    if (pathname === '/api/orders' && req.method === 'GET') {
      return orderController.list(req, res, sendJSON);
    }

    // 404
    sendJSON(res, 404, { message: 'Route not found' });
  } catch (error) {
    console.error('Error:', error);
    sendJSON(res, 500, { message: 'Server error', error: error.message });
  }
});

module.exports = server;
