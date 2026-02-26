import axios from 'axios';
import API_BASE_URL from '../config/api';

// 测试登录API
export const testLoginApi = async (email, password) => {
  try {
    console.log('=== 测试登录API ===');
    console.log('API基础URL:', API_BASE_URL);
    console.log('请求参数:', { email, password });
    
    const startTime = Date.now();
    
    const response = await axios.post(`${API_BASE_URL}/users/login`, {
      email,
      password
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    const endTime = Date.now();
    
    console.log('✅ 响应成功');
    console.log('响应时间:', endTime - startTime, 'ms');
    console.log('状态码:', response.status);
    console.log('响应数据:', response.data);
    
    return response.data;
  } catch (error) {
    console.log('❌ 响应失败');
    console.log('错误信息:', error.message);
    console.log('响应状态:', error.response?.status);
    console.log('响应数据:', error.response?.data);
    console.log('请求配置:', error.config);
    
    throw error;
  }
};

// 批量测试登录
export const runLoginTests = async () => {
  console.log('\n=== 开始批量登录测试 ===');
  
  const testCases = [
    { email: 'merchant1@gmail.com', password: 'password123', name: '正确的商家账号' },
    { email: 'merchant2@163.com', password: 'password123', name: '另一个正确的商家账号' },
    { email: '123@qq.com', password: '123456', name: '管理员账号' }
  ];
  
  for (const testCase of testCases) {
    console.log(`\n测试: ${testCase.name}`);
    console.log('邮箱:', testCase.email);
    console.log('密码:', testCase.password);
    
    try {
      const result = await testLoginApi(testCase.email, testCase.password);
      console.log('✅ 测试成功:', result);
    } catch (error) {
      console.log('❌ 测试失败:', error.message);
    }
  }
};
