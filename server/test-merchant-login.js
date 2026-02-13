const axios = require('axios');

async function testMerchantLogin() {
  try {
    console.log('Testing merchant login...');
    
    // 测试正确的商家账号
    console.log('\nTest 1: Correct merchant credentials');
    try {
      const response = await axios.post('http://localhost:3000/api/users/login', {
        email: 'merchant1@gmail.com',
        password: 'password123'
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Login successful!');
      console.log('User role:', response.data.user.role);
      console.log('User email:', response.data.user.email);
    } catch (error) {
      console.error('❌ Login failed:', error.response?.data?.message || error.message);
      console.error('Status code:', error.response?.status);
    }
    
    // 测试用户输入的错误邮箱格式
    console.log('\nTest 2: Wrong email format (gmain instead of gmail)');
    try {
      const response = await axios.post('http://localhost:3000/api/users/login', {
        email: 'merchant1@gmain.com',
        password: 'password123'
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Login successful!');
      console.log('User role:', response.data.user.role);
      console.log('User email:', response.data.user.email);
    } catch (error) {
      console.error('❌ Login failed:', error.response?.data?.message || error.message);
      console.error('Status code:', error.response?.status);
    }
    
    // 测试错误的密码
    console.log('\nTest 3: Wrong password');
    try {
      const response = await axios.post('http://localhost:3000/api/users/login', {
        email: 'merchant1@gmail.com',
        password: 'wrongpassword'
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Login successful!');
      console.log('User role:', response.data.user.role);
      console.log('User email:', response.data.user.email);
    } catch (error) {
      console.error('❌ Login failed:', error.response?.data?.message || error.message);
      console.error('Status code:', error.response?.status);
    }
    
  } catch (error) {
    console.error('Test script error:', error.message);
  }
}

testMerchantLogin();
