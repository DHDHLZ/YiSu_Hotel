import axios from 'axios';
import API_BASE_URL from '../config/api';

// 登录
export const login = async (email, password) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/users/login`, {
      email,
      password
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    // 保存token到localStorage
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    
    return response.data;
  } catch (error) {
    // 只获取错误信息，不输出控制台错误
    const errorMessage = error.response?.data?.message || '登录失败';
    throw new Error(errorMessage);
  }
};

// 注册
export const register = async (username, password, role, email) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/users/register`, {
      username,
      password,
      role,
      email
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    // 保存token到localStorage
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    
    return response.data;
  } catch (error) {
    // 只获取错误信息，不输出控制台错误
    const errorMessage = error.response?.data?.message || '注册失败';
    throw new Error(errorMessage);
  }
};

// 获取当前用户信息
export const getCurrentUser = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('未登录');
    }
    
    const response = await axios.get(`${API_BASE_URL}/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    return response.data.user;
  } catch (error) {
    // 只有当错误不是"未登录"时才处理
    if (error.message !== '未登录') {
      // 处理401错误，清除无效token
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        throw new Error('登录已过期，请重新登录');
      }
      throw new Error(error.response?.data?.message || '获取用户信息失败');
    }
    throw error;
  }
};

// 登出
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// 初始化用户状态
export const initUser = () => {
  const storedUser = localStorage.getItem('user');
  if (storedUser) {
    return JSON.parse(storedUser);
  }
  return null;
};