const http = require('http');
const url = require('url');
const db = require('./config/db');
const userController = require('./controllers/userController');

// Initialize database
db();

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
    // POST /api/users/register
    if (pathname === '/api/users/register' && req.method === 'POST') {
      req.body = await parseBody(req);
      return userController.createUser(req, res, sendJSON);
    }

    // POST /api/users/login
    if (pathname === '/api/users/login' && req.method === 'POST') {
      req.body = await parseBody(req);
      return userController.login(req, res, sendJSON);
    }

    // 404
    sendJSON(res, 404, { message: 'Route not found' });
  } catch (error) {
    console.error('Error:', error);
    sendJSON(res, 500, { message: 'Server error', error: error.message });
  }
});

module.exports = server;
