const axios = require('axios');

async function testLoginErrorHandling() {
  try {
    console.log('Testing login error handling...');
    
    // 测试错误的密码
    console.log('\nTest 1: Wrong password');
    try {
      const response = await axios.post('http://localhost:3000/api/users/login', {
        email: '123@qq.com',
        password: 'wrongpassword'
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('Unexpected success:', response.data);
    } catch (error) {
      console.log('Expected error:', error.response?.data?.message);
      console.log('Status code:', error.response?.status);
    }
    
    // 测试不存在的用户
    console.log('\nTest 2: Nonexistent user');
    try {
      const response = await axios.post('http://localhost:3000/api/users/login', {
        email: 'nonexistent@example.com',
        password: '123456'
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('Unexpected success:', response.data);
    } catch (error) {
      console.log('Expected error:', error.response?.data?.message);
      console.log('Status code:', error.response?.status);
    }
    
    // 测试成功登录
    console.log('\nTest 3: Successful login');
    try {
      const response = await axios.post('http://localhost:3000/api/users/login', {
        email: '123@qq.com',
        password: '123456'
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('Success:', response.data.user.username, 'logged in');
    } catch (error) {
      console.log('Unexpected error:', error.response?.data?.message);
    }
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testLoginErrorHandling();
