import { defineStore } from 'pinia';
import axios from 'axios';
import API_BASE_URL from '../config/api';

export const useUserStore = defineStore('user', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || '',
    loading: false,
    error: null
  }),
  getters: {
    isLoggedIn: (state) => !!state.token,
    getUser: (state) => state.user
  },
  actions: {
    // 登录
    async login(email, password) {
      this.loading = true;
      this.error = null;
      try {
        console.log('Sending login request with email:', email);
        const response = await axios.post(`${API_BASE_URL}/users/login`, {
          email,
          password
        }, {
          headers: {
            'Content-Type': 'application/json'
          }
        });
        console.log('Login response:', response.data);
        this.token = response.data.token;
        this.user = response.data.user;
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        return response.data;
      } catch (error) {
        console.error('Login error:', error);
        console.error('Error response:', error.response);
        this.error = error.response?.data?.message || '登录失败';
        // 直接返回错误信息，不抛出错误，让前端显示友好提示
        throw new Error(this.error);
      } finally {
        this.loading = false;
      }
    },
    
    // 注册
    async register(username, password, role, email) {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.post(`${API_BASE_URL}/users/register`, {
          username,
          password,
          role,
          email
        });
        this.token = response.data.token;
        this.user = response.data.user;
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || '注册失败';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    // 登出
    logout() {
      this.token = '';
      this.user = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    
    // 获取当前用户信息
    async getCurrentUser() {
      if (!this.token) return;
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.get(`${API_BASE_URL}/users/me`, {
          headers: {
            Authorization: `Bearer ${this.token}`
          }
        });
        this.user = response.data.user;
        localStorage.setItem('user', JSON.stringify(response.data.user));
        return response.data.user;
      } catch (error) {
        this.error = error.response?.data?.message || '获取用户信息失败';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    // 初始化用户状态
    init() {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        this.user = JSON.parse(storedUser);
      }
    }
  }
});