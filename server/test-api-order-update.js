const axios = require('axios');

// 测试API调用更新订单状态
async function testApiOrderUpdate() {
  try {
    console.log('测试API调用更新订单状态...');
    
    // 1. 先登录获取token
    const loginResponse = await axios.post('http://localhost:3000/api/users/login', {
      email: 'admin_test_new@example.com',
      password: 'password'
    });
    
    if (!loginResponse.data.token) {
      console.error('登录失败，未获取到token');
      return;
    }
    
    const token = loginResponse.data.token;
    console.log('登录成功，获取到token');
    
    // 2. 创建一个测试订单
    console.log('创建测试订单...');
    
    // 2.1 直接使用已知的酒店ID和房型ID
    const hotelId = 1;
    const roomTypeId = 1;
    
    // 2.2 创建订单，使用未来的日期
    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() + 10); // 10天后入住
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkIn.getDate() + 2); // 住2天
    
    const createOrderResponse = await axios.post('http://localhost:3000/api/orders', {
      hotelId: hotelId,
      roomTypeId: roomTypeId,
      checkIn: checkIn.toISOString().split('T')[0],
      checkOut: checkOut.toISOString().split('T')[0]
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!createOrderResponse.data.order) {
      console.error('创建订单失败');
      return;
    }
    
    const order = createOrderResponse.data.order;
    console.log('创建订单成功:', {
      id: order.id,
      status: order.status,
      hotelId: order.hotelId
    });
    
    // 3. 尝试更新订单状态
    console.log('更新订单状态为 approved...');
    const updateResponse = await axios.put(`http://localhost:3000/api/orders/${order.id}/status`, {
      status: 'approved'
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('更新订单状态成功:', updateResponse.data.order);
    console.log('测试通过！');
    
  } catch (error) {
    console.error('测试失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
  }
}

testApiOrderUpdate();
