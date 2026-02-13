const axios = require('axios');

async function testUserStatsAPI() {
  try {
    console.log('Testing user stats API...');
    
    // 先登录获取token
    console.log('1. 登录管理员账号');
    const loginResponse = await axios.post('http://localhost:3000/api/users/login', {
      email: '123@qq.com',
      password: '123456'
    });
    
    const { token } = loginResponse.data;
    console.log('✅ 登录成功，获取到token');
    console.log('Token length:', token.length);
    
    // 测试用户统计API
    console.log('\n2. 测试用户统计API');
    const statsResponse = await axios.get('http://localhost:3000/api/users/stats', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('✅ 用户统计API调用成功');
    console.log('API响应:', JSON.stringify(statsResponse.data, null, 2));
    console.log('\n用户统计数据:');
    console.log('总用户数:', statsResponse.data.stats.totalUsers);
    console.log('客户账户数:', statsResponse.data.stats.customerCount);
    console.log('商家账户数:', statsResponse.data.stats.merchantCount);
    console.log('管理员账户数:', statsResponse.data.stats.adminCount);
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
  }
}

testUserStatsAPI();
