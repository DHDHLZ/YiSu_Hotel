const http = require('http');

const HOST = 'localhost';
const PORT = 3000;
const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOjM3Niwicm9sZSI6Im1lcmNoYW50IiwiaWF0IjoxNzcxODM4OTk0LCJleHAiOjE3NzE5MjUzOTR9.C0bBdPmst1woa_1g05pzc298WeCL-rYlacFWr09j028';

function testAuth() {
  const options = {
    hostname: HOST,
    port: PORT,
    path: '/api/users/me',
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${TOKEN}`,
      'Content-Type': 'application/json'
    }
  };

  console.log('Testing auth API...');
  console.log(`URL: http://${HOST}:${PORT}${options.path}`);
  console.log(`Token: ${TOKEN}`);

  const req = http.request(options, (res) => {
    console.log(`Response status: ${res.statusCode}`);
    console.log(`Response headers: ${JSON.stringify(res.headers)}`);

    res.on('data', (chunk) => {
      console.log('Response data:', chunk.toString());
    });

    res.on('end', () => {
      console.log('Request completed');
    });
  });

  req.on('error', (e) => {
    console.error('Error testing auth API:', e);
  });

  req.end();
}

testAuth();
