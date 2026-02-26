const axios = require('axios');

// 测试更新订单状态的函数
async function testUpdateOrderStatus() {
  try {
    console.log('=== 开始测试更新订单状态 ===');
    
    const orderId = '1'; // 测试订单ID
    const newStatus = 'approved'; // 测试状态
    
    console.log('测试订单ID:', orderId);
    console.log('测试状态:', newStatus);
    
    // 发送PUT请求到测试订单路由
    const response = await axios.put(
      `http://localhost:3000/api/test-orders/${orderId}/status`,
      { status: newStatus },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    
    console.log('响应状态码:', response.status);
    console.log('响应数据:', response.data);
    console.log('=== 测试成功 ===');
  } catch (error) {
    console.error('=== 测试失败 ===');
    console.error('错误类型:', error.name);
    console.error('错误消息:', error.message);
    if (error.response) {
      console.error('响应状态码:', error.response.status);
      console.error('响应数据:', error.response.data);
    } else if (error.request) {
      console.error('请求已发送，但没有收到响应');
    } else {
      console.error('请求配置出错:', error.config);
    }
  }
}

// 测试测试路由
async function testTestRoute() {
  try {
    console.log('=== 开始测试测试路由 ===');
    
    const response = await axios.get('http://localhost:3000/api/test-orders/test');
    
    console.log('响应状态码:', response.status);
    console.log('响应数据:', response.data);
    console.log('=== 测试成功 ===');
  } catch (error) {
    console.error('=== 测试失败 ===');
    console.error('错误类型:', error.name);
    console.error('错误消息:', error.message);
    if (error.response) {
      console.error('响应状态码:', error.response.status);
      console.error('响应数据:', error.response.data);
    } else if (error.request) {
      console.error('请求已发送，但没有收到响应');
    } else {
      console.error('请求配置出错:', error.config);
    }
  }
}

// 运行测试
async function runTests() {
  console.log('开始运行所有测试...');
  
  // 先测试测试路由
  await testTestRoute();
  console.log('\n');
  
  // 再测试订单状态更新
  await testUpdateOrderStatus();
  
  console.log('\n所有测试运行完成');
}

runTests();
