const http = require('http');

// 测试后端API是否可访问
function testApiAccess() {
  const options = {
    hostname: '10.146.128.248',
    port: 3000,
    path: '/api/orders/check-availability?roomTypeId=1&checkIn=2026-02-15&checkOut=2026-02-17',
    method: 'GET'
  };

  console.log('测试API访问:', `http://${options.hostname}:${options.port}${options.path}`);

  const req = http.request(options, (res) => {
    console.log(`状态码: ${res.statusCode}`);
    console.log(`响应头: ${JSON.stringify(res.headers)}`);
    
    res.on('data', (chunk) => {
      console.log(`响应数据: ${chunk}`);
    });
    
    res.on('end', () => {
      console.log('响应结束');
    });
  });

  req.on('error', (e) => {
    console.error(`请求错误: ${e.message}`);
  });

  req.end();
}

// 运行测试
testApiAccess();