import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Checkbox, Form, Input, message } from 'antd';
import { deviceDetector } from '../utils/deviceDetector';
import { login as loginAPI } from '../services/auth';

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
      
      const result = await loginAPI(email, password);
      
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
      
      <style jsx>{`
        .login-container {
          width: 100vw;
          height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          overflow: hidden;
          background: #f0f2f5;
          margin: 0;
          padding: 0;
        }
        
        .login-background {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          z-index: 0;
        }
        
        .login-background::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: url('https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=80') no-repeat center center;
          background-size: cover;
          opacity: 0.15;
        }
        
        .login-form-wrapper {
          width: 100%;
          max-width: 440px;
          padding: 50px 40px;
          background-color: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px) saturate(1.2);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 20px;
          position: relative;
          z-index: 2;
          text-align: center;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1),
                      0 2px 8px rgba(0, 0, 0, 0.05),
                      inset 0 1px 0 rgba(255, 255, 255, 0.2);
          animation: fadeInUp 0.4s ease-out;
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .login-header {
          margin-bottom: 40px;
        }
        
        .login-header h1 {
          font-size: 32px;
          font-weight: 700;
          color: #0a0a0a;
          margin: 0 0 12px 0;
          letter-spacing: 0.5px;
        }
        
        .login-header p {
          font-size: 15px;
          color: #666;
          margin: 0;
        }
        
        .login-form {
          margin-top: 20px;
        }
        
        .login-form .ant-form-item {
          margin-bottom: 24px;
        }
        
        .login-form .ant-input {
          padding: 12px 16px;
          border-radius: 12px;
        }
        
        .login-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          font-size: 15px;
        }
        
        .login-actions .ant-checkbox-label {
          font-size: 15px;
          color: #666;
        }
        
        .forgot-password {
          font-size: 15px;
          font-weight: 500;
          color: #1890ff;
          text-decoration: none;
        }
        
        .login-btn {
          width: 100%;
          height: 52px;
          background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%) !important;
          border: none !important;
          border-radius: 12px !important;
          font-size: 17px !important;
          font-weight: 600 !important;
          color: #fff !important;
          box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
          transition: all 0.3s ease;
        }
        
        .login-btn:hover {
          background: linear-gradient(135deg, #096dd9 0%, #0050b3 100%) !important;
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(24, 144, 255, 0.4);
        }
        
        .login-btn:active {
          transform: translateY(0);
          box-shadow: 0 2px 8px rgba(24, 144, 255, 0.3);
        }
        
        .register-link {
          text-align: center;
          margin-top: 24px;
          font-size: 15px;
          color: #666;
        }
        
        .register-link span {
          margin-right: 8px;
        }
        
        .register-link .ant-btn-link {
          font-size: 15px;
          font-weight: 500;
          color: #1890ff;
        }
        
        .register-link .ant-btn-link:hover {
          color: #096dd9;
        }
        
        .icon {
          margin-right: 8px;
        }
        
        /* 响应式样式 */
        @media (max-width: 768px) {
          .login-form-wrapper {
            max-width: 90%;
            padding: 40px 30px;
            border-radius: 16px;
          }
          
          .login-header h1 {
            font-size: 26px;
          }
          
          .login-header p {
            font-size: 14px;
          }
          
          .login-form .ant-input {
            padding: 10px 14px;
          }
          
          .login-actions {
            font-size: 14px;
            margin-bottom: 24px;
          }
          
          .login-actions .ant-checkbox-label {
            font-size: 14px;
          }
          
          .forgot-password {
            font-size: 14px;
          }
          
          .login-btn {
            height: 48px;
            font-size: 16px !important;
          }
          
          .register-link {
            font-size: 14px;
            margin-top: 20px;
          }
          
          .register-link .ant-btn-link {
            font-size: 14px;
          }
        }
        
        @media (min-width: 769px) {
          .login-form-wrapper {
            max-width: 480px;
            padding: 60px 50px;
          }
          
          .login-header h1 {
            font-size: 36px;
          }
          
          .login-header p {
            font-size: 16px;
          }
          
          .login-form .ant-input {
            padding: 14px 18px;
          }
          
          .login-actions {
            font-size: 16px;
          }
          
          .login-actions .ant-checkbox-label {
            font-size: 16px;
          }
          
          .forgot-password {
            font-size: 16px;
          }
          
          .login-btn {
            height: 56px;
            font-size: 18px !important;
          }
          
          .register-link {
            font-size: 16px;
          }
          
          .register-link .ant-btn-link {
            font-size: 16px;
          }
        }
      `}</style>
    </div>
  );
};

export default Login;