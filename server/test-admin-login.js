const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

async function testAdminLogin() {
  try {
    console.log('测试管理员登录...');
    
    // 1. 注册管理员账号（使用新邮箱）
    console.log('尝试注册管理员账号...');
    const registerResponse = await axios.post(`${API_BASE_URL}/users/register`, {
      username: 'admin_test_new',
      email: 'admin_test_new@example.com',
      password: 'password',
      role: 'admin'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('注册成功！');
    console.log('用户信息:', registerResponse.data.user);
    console.log('角色:', registerResponse.data.user.role);
    
    const token = registerResponse.data.token;
    console.log('获取到的Token:', token);
    
    // 2. 测试访问商户特定的 API 端点
    console.log('\n测试访问商户特定的 API 端点...');
    console.log('访问 URL:', `${API_BASE_URL}/hotels/merchant`);
    const merchantHotelsResponse = await axios.get(`${API_BASE_URL}/hotels/merchant`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('访问商户 API 端点成功！');
    console.log('商户酒店列表:', merchantHotelsResponse.data.hotels);
    
    // 3. 测试访问管理员特定的 API 端点
    console.log('\n测试访问管理员特定的 API 端点...');
    console.log('访问 URL:', `${API_BASE_URL}/hotels/`);
    const adminHotelsResponse = await axios.get(`${API_BASE_URL}/hotels/`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('访问管理员 API 端点成功！');
    console.log('所有酒店列表:', adminHotelsResponse.data.hotels);
    
    console.log('\n测试完成，修复成功！');
  } catch (error) {
    console.error('测试失败:', error.message);
    if (error.response) {
      console.error('错误响应状态码:', error.response.status);
      console.error('错误响应数据:', error.response.data);
    } else if (error.request) {
      console.error('请求发送失败，没有收到响应:', error.request);
    } else {
      console.error('请求配置错误:', error.message);
    }
  }
}

testAdminLogin();
