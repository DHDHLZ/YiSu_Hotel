const http = require('http');

function testLogin(email, password) {
  const postData = JSON.stringify({
    email: email,
    password: password
  });

  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/users/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = http.request(options, (res) => {
    console.log(`状态码: ${res.statusCode}`);
    console.log(`响应头: ${JSON.stringify(res.headers)}`);
    res.setEncoding('utf8');
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    res.on('end', () => {
      console.log('响应体:', data);
      try {
        const jsonData = JSON.parse(data);
        console.log('解析后的响应:', jsonData);
      } catch (error) {
        console.error('解析JSON失败:', error);
      }
    });
  });

  req.on('error', (e) => {
    console.error(`请求遇到问题: ${e.message}`);
  });

  // 写入数据到请求体
  req.write(postData);
  req.end();
}

// 测试客户账户登录
console.log('测试客户账户登录...');
testLogin('155@qq.com', '123456');
