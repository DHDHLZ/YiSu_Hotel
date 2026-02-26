const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

async function testLogin(email, password) {
  try {
    console.log(`\n测试登录: ${email}`);
    console.log('------------------------');
    
    const response = await axios.post(`${API_BASE_URL}/users/login`, {
      email,
      password
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ 登录成功');
    console.log(`   状态码: ${response.status}`);
    console.log(`   响应:`, response.data);
    
    return true;
  } catch (error) {
    console.log('❌ 登录失败');
    console.log(`   状态码: ${error.response?.status || '无'}`);
    console.log(`   错误信息: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

async function runTests() {
  console.log('=== 测试登录API ===');
  console.log('==================');
  
  const testCases = [
    { email: 'merchant1@gmail.com', password: 'password123', expected: true },
    { email: 'merchant2@163.com', password: 'password123', expected: true },
    { email: 'merchant1@gmail.com', password: 'wrongpassword', expected: false },
    { email: 'nonexistent@example.com', password: 'password123', expected: false }
  ];
  
  let successCount = 0;
  let totalCount = testCases.length;
  
  for (const testCase of testCases) {
    const result = await testLogin(testCase.email, testCase.password);
    const expectedResult = testCase.expected;
    
    if (result === expectedResult) {
      console.log(`   ✅ 测试通过: ${result === true ? '登录成功' : '登录失败'}`);
      successCount++;
    } else {
      console.log(`   ❌ 测试失败: 期望 ${expectedResult === true ? '登录成功' : '登录失败'}, 实际 ${result === true ? '登录成功' : '登录失败'}`);
    }
  }
  
  console.log(`\n=== 测试结果 ===`);
  console.log(`通过: ${successCount}/${totalCount}`);
  console.log(`成功率: ${((successCount / totalCount) * 100).toFixed(0)}%`);
}

runTests();
