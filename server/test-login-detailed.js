const axios = require('axios');

async function testLogin(email, password, description) {
  try {
    console.log(`\nTesting login for ${description}...`);
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    
    const response = await axios.post('http://localhost:3000/api/users/login', {
      email,
      password
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Login successful!');
    console.log('User role:', response.data.user.role);
    console.log('Token length:', response.data.token.length);
    return true;
  } catch (error) {
    console.error('❌ Login failed!');
    console.error('Error:', error.response?.data?.message || error.message);
    console.error('Status code:', error.response?.status);
    return false;
  }
}

async function runAllTests() {
  console.log('Running comprehensive login tests...');
  
  // 测试管理员用户
  await testLogin('123@qq.com', '123456', 'Admin user');
  
  // 测试商家用户
  await testLogin('002@qq.com', '123456', 'Merchant user');
  
  // 测试客户用户
  await testLogin('001@qq.com', '123456', 'Customer user');
  
  // 测试其他用户
  await testLogin('testmerchant@example.com', '123456', 'Test merchant');
  await testLogin('testcustomer@example.com', '123456', 'Test customer');
  
  // 测试错误的密码
  await testLogin('123@qq.com', 'wrongpassword', 'Wrong password');
  
  // 测试不存在的用户
  await testLogin('nonexistent@example.com', '123456', 'Nonexistent user');
  
  console.log('\nAll tests completed!');
}

runAllTests();
