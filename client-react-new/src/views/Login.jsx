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
    deviceDetector.isMobile();
  }, []);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const { email, password } = values;
      
      // 调用登录函数
      const result = await login(email, password);
      
      message.success('登录成功');
      
      const { user } = result;
      
      if (user && user.role) {
        const isMobile = deviceDetector.isMobile();
        
        // 访问控制逻辑
        if (isMobile && (user.role === 'merchant' || user.role === 'admin')) {
          message.error('商家和管理员账号只能在PC端登录');
          return;
        }
        
        // 根据角色跳转
        const redirectPath = user.role === 'customer' ? '/customer' : user.role === 'merchant' ? '/merchant' : '/admin';
        
        navigate(redirectPath);
      } else {
        message.error('登录成功但无法获取用户信息');
      }
    } catch (error) {
      const errorMessage = error.message || '登录失败，请重试';
      const detailedMessage = error.code === 'ERR_NETWORK' ? '网络连接失败，请检查后端服务器是否正在运行' : errorMessage;
      message.error(detailedMessage);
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