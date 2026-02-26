const axios = require('axios');

// 简单测试订单状态更新
async function testSimpleOrderUpdate() {
  try {
    console.log('简单测试订单状态更新...');
    
    // 1. 登录获取token
    console.log('1. 登录获取token...');
    const loginResponse = await axios.post('http://localhost:3000/api/users/login', {
      email: 'admin_test_new@example.com',
      password: 'password'
    });
    
    if (!loginResponse.data.token) {
      console.error('登录失败，未获取到token');
      return;
    }
    
    const token = loginResponse.data.token;
    console.log('登录成功，获取到token:', token);
    
    // 2. 直接测试更新订单状态
    console.log('2. 测试更新订单状态...');
    const orderId = 1;
    
    try {
      const updateResponse = await axios.put(`http://localhost:3000/api/orders/${orderId}/status`, {
        status: 'approved'
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('更新订单状态成功:', updateResponse.data);
      console.log('测试通过！');
    } catch (error) {
      console.error('更新订单状态失败:', error.message);
      if (error.response) {
        console.error('响应状态:', error.response.status);
        console.error('响应数据:', error.response.data);
        console.error('响应头:', error.response.headers);
      } else if (error.request) {
        console.error('请求发送失败，没有收到响应:', error.request);
      }
    }
    
  } catch (error) {
    console.error('测试失败:', error.message);
  }
}

testSimpleOrderUpdate();
