import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Checkbox, Form, Input, message } from 'antd';
import { deviceDetector } from '../utils/deviceDetector';
import { login } from '../services/auth';
import '../App.css';

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    // 页面加载时检测设备类型
    const isMobile = deviceDetector.isMobile();
    console.log('Device detected:', isMobile ? 'Mobile' : 'Desktop');
  }, []);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const { email, password } = values;
      console.log('Sending login request with email:', email);
      
      const result = await login(email, password);
      
      message.success('登录成功');
      console.log('Login result:', result);
      
      const { user } = result;
      console.log('User from response:', user);
      
      if (user && user.role) {
        const isMobile = deviceDetector.isMobile();
        console.log('Device type:', isMobile ? 'Mobile' : 'Desktop');
        
        // 访问控制逻辑
        if (isMobile && (user.role === 'merchant' || user.role === 'admin')) {
          message.error('商家和管理员账号只能在PC端登录');
          return;
        } else if (!isMobile && user.role === 'customer') {
          message.error('客户账号只能在手机端登录');
          return;
        }
        
        // 根据角色跳转
        if (user.role === 'customer') {
          console.log('Redirecting to customer page');
          navigate('/customer');
        } else if (user.role === 'merchant') {
          console.log('Redirecting to merchant page');
          navigate('/merchant');
        } else if (user.role === 'admin') {
          console.log('Redirecting to admin page');
          navigate('/admin');
        } else {
          console.log('Unknown user role:', user.role);
          message.error('未知用户角色');
        }
      } else {
        console.log('No user role found in response:', user);
        message.error('登录成功但无法获取用户信息');
      }
    } catch (error) {
      console.error('Login error:', error);
      message.error(error.message || '登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const goToRegister = () => {
    navigate('/register');
  };

  return (
    <div className="login-container">
      <div className="login-background"></div>
      <div className="login-form-wrapper">
        <div className="login-header">
          <h1>易宿酒店预订平台</h1>
          <p>欢迎登录</p>
        </div>
        
        <Form
          form={form}
          name="login"
          className="login-form"
          onFinish={onFinish}
        >
          <Form.Item
            name="email"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' }
            ]}
          >
            <Input
              placeholder="请输入邮箱"
              prefix={<span className="icon">✉️</span>}
              size="large"
            />
          </Form.Item>
          
          <Form.Item
            name="password"
            rules={[
              { required: true, message: '请输入密码' },
              { min: 6, message: '密码长度至少6位' }
            ]}
          >
            <Input.Password
              placeholder="请输入密码"
              prefix={<span className="icon">🔒</span>}
              size="large"
            />
          </Form.Item>
          
          <Form.Item className="login-actions">
            <Checkbox checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)}>
              记住密码
            </Checkbox>
            <a href="#" className="forgot-password">忘记密码？</a>
          </Form.Item>
          
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              className="login-btn"
              loading={loading}
            >
              立即登录
            </Button>
          </Form.Item>
          
          <Form.Item className="register-link">
            <span>还没有账号？</span>
            <Button type="link" onClick={goToRegister}>
              立即注册
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
};

export default Login;