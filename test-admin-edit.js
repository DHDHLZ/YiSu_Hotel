const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

async function testAdminEditHotel() {
  try {
    console.log('=== 测试管理员编辑酒店信息 ===');
    
    // 1. 登录获取token
    console.log('1. 登录管理员账号...');
    const loginResponse = await axios.post(`${API_BASE_URL}/users/login`, {
      email: 'admin@example.com',
      password: 'password123'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    const token = loginResponse.data.token;
    console.log('登录成功，获取到token:', token);
    
    // 2. 测试编辑酒店信息
    console.log('\n2. 测试编辑酒店信息...');
    const editResponse = await axios.put(`${API_BASE_URL}/hotels/update/1039`, {
      name: {
        zh: '东方国际酒店',
        en: 'Oriental International Hotel'
      },
      city: '北京市',
      address: '北京市朝阳区建国路88号',
      starLevel: 5,
      openingDate: '2024-01-01'
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('编辑酒店信息成功！');
    console.log('响应数据:', editResponse.data);
    
  } catch (error) {
    console.error('测试失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
  }
}

testAdminEditHotel();
