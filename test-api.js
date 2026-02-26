const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

// 测试登录
async function testLogin() {
  try {
    console.log('=== 测试登录 ===');
    const response = await axios.post(`${API_BASE_URL}/users/login`, {
      email: 'merchant1@example.com',
      password: '123456'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    console.log('登录成功:', response.data);
    return response.data.token;
  } catch (error) {
    console.error('登录失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
    return null;
  }
}

// 测试获取商家订单
async function testGetMerchantOrders(token) {
  try {
    console.log('=== 测试获取商家订单 ===');
    const response = await axios.get(`${API_BASE_URL}/orders/merchant`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    console.log('获取商家订单成功:', response.data);
    return response.data.orders;
  } catch (error) {
    console.error('获取商家订单失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
    return [];
  }
}

// 测试更新订单状态
async function testUpdateOrderStatus(token, orderId, status) {
  try {
    console.log('=== 测试更新订单状态 ===');
    console.log('订单ID:', orderId);
    console.log('状态:', status);
    const response = await axios.put(`${API_BASE_URL}/orders/${orderId}/status`, {
      status
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    console.log('更新订单状态成功:', response.data);
    return response.data;
  } catch (error) {
    console.error('更新订单状态失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
    return null;
  }
}

// 主函数
async function main() {
  // 测试登录
  const token = await testLogin();
  if (!token) {
    console.log('登录失败，退出测试');
    return;
  }

  // 测试获取商家订单
  const orders = await testGetMerchantOrders(token);
  if (orders.length === 0) {
    console.log('没有订单，退出测试');
    return;
  }

  // 测试更新订单状态
  const order = orders[0];
  console.log('测试订单:', order);
  if (order.status === 'pending') {
    await testUpdateOrderStatus(token, order.id, '待入住');
  } else {
    console.log('订单状态不是待确认，跳过测试');
  }
}

// 运行测试
main();
