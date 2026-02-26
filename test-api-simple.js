const http = require('http');

// 测试酒店详情API
testHotelDetailApi();

function testHotelDetailApi() {
  console.log('=== 测试酒店详情API ===');
  
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/hotels/detail/1039',
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
    }
  };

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
