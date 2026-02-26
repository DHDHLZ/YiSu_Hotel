const axios = require('axios');

// 测试更新订单状态
async function testUpdateOrderStatus() {
  try {
    console.log('测试更新订单状态...');
    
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
    
    // 2. 获取商家订单
    const ordersResponse = await axios.get('http://localhost:3000/api/orders/merchant', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    if (!ordersResponse.data.orders || ordersResponse.data.orders.length === 0) {
      console.error('没有订单');
      return;
    }
    
    const order = ordersResponse.data.orders[0];
    console.log('获取到订单:', {
      id: order.id,
      status: order.status,
      hotelId: order.hotelId
    });
    
    // 3. 尝试更新订单状态
    const updateResponse = await axios.put(`http://localhost:3000/api/orders/${order.id}/status`, {
      status: 'approved'
    }, {
      headers: {
        Authorization: `Bearer ${token}`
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

testUpdateOrderStatus();
