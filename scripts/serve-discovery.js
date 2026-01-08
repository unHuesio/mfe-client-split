const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8080;
const discoveryFile = path.resolve(__dirname, '..', 'frontend-discovery.json');

const server = http.createServer((req, res) => {
  if (req.url === '/frontend-discovery.js' || req.url === '/frontend-discovery.json') {
    fs.readFile(discoveryFile, 'utf8', (err, data) => {
      if (err) {
        console.error('Failed to read discovery file:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Discovery file not found' }));
      }

      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(data);
    });
    return;
  }

  // Basic 404 for any other path
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`Discovery server listening on http://localhost:${PORT}`);
});
