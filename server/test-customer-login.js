const axios = require('axios');

async function testCustomerLogin() {
  try {
    console.log('Testing customer login...');
    
    // 使用客户账号登录
    const response = await axios.post('http://localhost:3000/api/users/login', {
      email: '001@qq.com',
      password: '123456'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Login successful!');
    console.log('Response data:', response.data);
    console.log('User role:', response.data.user.role);
    console.log('Token length:', response.data.token.length);
    
  } catch (error) {
    console.error('Login failed!');
    console.error('Error:', error.response?.data?.message || error.message);
    console.error('Status code:', error.response?.status);
  }
}

testCustomerLogin();
