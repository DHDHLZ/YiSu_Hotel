const http = require('http');

// 测试登录
function testLogin() {
  console.log('测试登录...');
  
  const postData = JSON.stringify({
    email: 'admin_test_new@example.com',
    password: 'password'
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
    console.log(`登录响应状态码: ${res.statusCode}`);
    console.log(`登录响应头: ${JSON.stringify(res.headers)}`);
    
    res.on('data', (chunk) => {
      console.log('登录响应数据:', chunk.toString());
      const loginData = JSON.parse(chunk.toString());
      if (loginData.token) {
        testUpdateOrderStatus(loginData.token);
      }
    });
  });
  
  req.on('error', (e) => {
    console.error(`登录请求失败: ${e.message}`);
  });
  
  req.write(postData);
  req.end();
}

// 测试更新订单状态
function testUpdateOrderStatus(token) {
  console.log('\n测试更新订单状态...');
  
  const postData = JSON.stringify({
    status: 'approved'
  });
  
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/orders/1/status',
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'Authorization': `Bearer ${token}`
    }
  };
  
  const req = http.request(options, (res) => {
    console.log(`更新订单状态响应状态码: ${res.statusCode}`);
    console.log(`更新订单状态响应头: ${JSON.stringify(res.headers)}`);
    
    res.on('data', (chunk) => {
      console.log('更新订单状态响应数据:', chunk.toString());
    });
  });
  
  req.on('error', (e) => {
    console.error(`更新订单状态请求失败: ${e.message}`);
  });
  
  req.write(postData);
  req.end();
}

// 开始测试
testLogin();
