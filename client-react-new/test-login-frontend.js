// 前端登录测试脚本
import axios from 'axios';
const API_BASE_URL = 'http://localhost:3000/api';

async function testFrontendLogin() {
  try {
    console.log('=== 测试前端登录流程 ===');
    
    // 模拟前端登录请求
    const response = await axios.post(`${API_BASE_URL}/users/login`, {
      email: '155@qq.com',
      password: '123456'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('登录请求成功，状态码:', response.status);
    console.log('登录响应数据:', response.data);
    
    // 检查响应数据结构
    if (response.data.success) {
      console.log('登录成功！');
      console.log('用户信息:', response.data.user);
      console.log('Token:', response.data.token);
      
      // 检查用户信息是否完整
      if (response.data.user && response.data.user.role) {
        console.log('用户角色:', response.data.user.role);
        console.log('登录流程测试通过！');
      } else {
        console.error('登录成功但用户信息不完整');
      }
    } else {
      console.error('登录失败:', response.data.message);
    }
    
  } catch (error) {
    console.error('登录请求失败:', error.message);
    if (error.response) {
      console.error('响应状态码:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
  }
}

testFrontendLogin();
