const axios = require('axios');

async function testCorrectMerchantLogin() {
  try {
    console.log('Testing merchant login with correct email...');
    
    // 使用正确的商家邮箱登录
    const response = await axios.post('http://localhost:3000/api/users/login', {
      email: '002@qq.com',
      password: 'password123'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Login successful!');
    console.log('User role:', response.data.user.role);
    console.log('User email:', response.data.user.email);
    console.log('User username:', response.data.user.username);
    console.log('Token generated:', response.data.token ? 'Yes' : 'No');
    
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data?.message || error.message);
    console.error('Status code:', error.response?.status);
  }
}

testCorrectMerchantLogin();
