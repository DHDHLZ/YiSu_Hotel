const http = require('http');

// 测试酒店详情API（带认证）
async function testHotelDetailWithAuth() {
  console.log('=== 测试酒店详情API（带认证） ===');
  
  // 1. 先登录获取token
  const token = await login();
  if (!token) {
    console.error('登录失败，无法测试API');
    return;
  }
  
  // 2. 使用token测试酒店详情API
  await testHotelDetail(token);
}

// 登录获取token
function login() {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      email: 'merchant375@hotmail.com',
      password: '123456'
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
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          console.log('登录响应:', result);
          if (result.success && result.token) {
            resolve(result.token);
          } else {
            resolve(null);
          }
        } catch (error) {
          console.error('解析登录响应失败:', error);
          resolve(null);
        }
      });
    });

    req.on('error', (e) => {
      console.error('登录请求错误:', e.message);
      resolve(null);
    });

    req.write(postData);
    req.end();
  });
}

// 测试酒店详情API
function testHotelDetail(token) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/hotels/detail/1039',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      console.log(`酒店详情API状态码: ${res.statusCode}`);
      console.log(`响应头: ${JSON.stringify(res.headers)}`);
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        console.log(`酒店详情API响应: ${data}`);
        resolve();
      });
    });

    req.on('error', (e) => {
      console.error(`酒店详情API请求错误: ${e.message}`);
      resolve();
    });

    req.end();
  });
}

// 执行测试
testHotelDetailWithAuth();
