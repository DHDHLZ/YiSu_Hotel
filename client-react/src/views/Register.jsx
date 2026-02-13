import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Form, Input, message, Select } from 'antd';
import { register as registerAPI } from '../services/auth';

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const { username, password, role, email } = values;
      
      const result = await registerAPI(username, password, role, email);
      
      message.success('注册成功');
      console.log('Register result:', result);
      
      // 注册成功后跳转到登录页
      navigate('/login');
    } catch (error) {
      console.error('Register error:', error);
      message.error(error.message || '注册失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const goToLogin = () => {
    navigate('/login');
  };

  return (
    <div className="register-container">
      <div className="register-form-wrapper">
        <div className="register-header">
          <h1>易宿酒店预订平台</h1>
          <p>欢迎注册</p>
        </div>
        
        <Form
          form={form}
          name="register"
          className="register-form"
          onFinish={onFinish}
        >
          <Form.Item
            name="username"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 3, message: '用户名长度至少3位' }
            ]}
          >
            <Input
              placeholder="请输入用户名"
              prefix={<span className="icon">👤</span>}
              size="large"
            />
          </Form.Item>
          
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
          
          <Form.Item
            name="role"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select
              placeholder="请选择角色"
              size="large"
            >
              <Select.Option value="customer">客户</Select.Option>
              <Select.Option value="merchant">商家</Select.Option>
              <Select.Option value="admin">管理员</Select.Option>
            </Select>
          </Form.Item>
          
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              className="register-btn"
              loading={loading}
            >
              立即注册
            </Button>
          </Form.Item>
          
          <Form.Item className="login-link">
            <span>已有账号？</span>
            <Button type="link" onClick={goToLogin}>
              立即登录
            </Button>
          </Form.Item>
        </Form>
      </div>
      
      <style jsx>{`
        .register-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 20px;
        }
        
        .register-form-wrapper {
          width: 100%;
          max-width: 500px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
          padding: 40px;
        }
        
        .register-header {
          text-align: center;
          margin-bottom: 30px;
        }
        
        .register-header h1 {
          font-size: 24px;
          font-weight: 600;
          color: #333;
          margin: 0 0 10px 0;
        }
        
        .register-header p {
          font-size: 14px;
          color: #666;
          margin: 0;
        }
        
        .register-form {
          margin-top: 20px;
        }
        
        .register-form .ant-form-item {
          margin-bottom: 20px;
        }
        
        .register-form .ant-input,
        .register-form .ant-select {
          padding: 12px;
          border-radius: 8px;
        }
        
        .register-btn {
          width: 100%;
          padding: 12px;
          font-size: 16px;
          font-weight: 600;
        }
        
        .login-link {
          text-align: center;
          margin-top: 20px;
          font-size: 14px;
          color: #666;
        }
        
        .login-link span {
          margin-right: 8px;
        }
        
        .login-link .ant-btn-link {
          font-size: 14px;
          font-weight: 500;
          color: #1890ff;
        }
        
        .login-link .ant-btn-link:hover {
          color: #096dd9;
        }
        
        .icon {
          margin-right: 8px;
        }
        
        /* 响应式样式 */
        @media (max-width: 768px) {
          .register-form-wrapper {
            padding: 30px 20px;
          }
          
          .register-header h1 {
            font-size: 20px;
          }
          
          .register-form .ant-input,
          .register-form .ant-select {
            padding: 10px;
          }
          
          .register-btn {
            padding: 10px;
            font-size: 15px;
          }
        }
      `}</style>
    </div>
  );
};

export default Register;