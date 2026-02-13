const axios = require('axios');

async function testLoginValidation() {
  try {
    console.log('Testing login validation...');
    
    // 测试正确的商家账号
    console.log('\nTest 1: Correct merchant credentials');
    try {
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
    } catch (error) {
      console.error('❌ Login failed:', error.response?.data?.message || error.message);
      console.error('Status code:', error.response?.status);
    }
    
    // 测试管理员账号
    console.log('\nTest 2: Admin credentials');
    try {
      const response = await axios.post('http://localhost:3000/api/users/login', {
        email: '123@qq.com',
        password: '123456'
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Login successful!');
      console.log('User role:', response.data.user.role);
    } catch (error) {
      console.error('❌ Login failed:', error.response?.data?.message || error.message);
      console.error('Status code:', error.response?.status);
    }
    
    // 测试客户账号
    console.log('\nTest 3: Customer credentials');
    try {
      const response = await axios.post('http://localhost:3000/api/users/login', {
        email: '001@qq.com',
        password: '123456'
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Login successful!');
      console.log('User role:', response.data.user.role);
    } catch (error) {
      console.error('❌ Login failed:', error.response?.data?.message || error.message);
      console.error('Status code:', error.response?.status);
    }
    
  } catch (error) {
    console.error('Test script error:', error.message);
  }
}

testLoginValidation();
