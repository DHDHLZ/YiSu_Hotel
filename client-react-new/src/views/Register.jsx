import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Form, Input, message, Select } from 'antd';
import { register } from '../services/auth';

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const [role, setRole] = useState('customer');

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const { username, password, role, email, platformKey } = values;
      
      // 验证管理员平台密钥
      if (role === 'admin' && platformKey !== 'password') {
        message.error('平台密钥错误');
        return;
      }
      
      const result = await register(username, password, role, email);
      
      message.success('注册成功');
      
      // 注册成功后跳转到登录页
      navigate('/login');
    } catch (error) {
      message.error(error.message || '注册失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const goToLogin = () => {
    navigate('/login');
  };

  return (
    <div className="auth-container">
      <div className="auth-form-wrapper animate-fade-in">
        <div className="auth-header">
          <h1 className="auth-title">易宿酒店预订平台</h1>
          <p className="auth-subtitle">欢迎注册</p>
        </div>
        
        <Form
          form={form}
          name="register"
          className="auth-form"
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
              className="auth-input"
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
              className="auth-input"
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
              className="auth-input"
            />
          </Form.Item>
          
          <Form.Item
            name="role"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select
              placeholder="请选择角色"
              size="large"
              onChange={setRole}
              className="auth-input"
            >
              <Select.Option value="customer">客户</Select.Option>
              <Select.Option value="merchant">商家</Select.Option>
              <Select.Option value="admin">管理员</Select.Option>
            </Select>
          </Form.Item>
          
          {role === 'admin' && (
            <Form.Item
              name="platformKey"
              rules={[
                { required: true, message: '请输入平台密钥' }
              ]}
            >
              <Input.Password
                placeholder="请输入平台密钥"
                prefix={<span className="icon">🔑</span>}
                size="large"
                className="auth-input"
              />
            </Form.Item>
          )}
          
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              className="auth-btn"
              loading={loading}
            >
              立即注册
            </Button>
          </Form.Item>
          
          <Form.Item className="auth-link">
            <span>已有账号？</span>
            <Button type="link" onClick={goToLogin} className="auth-link-btn">
              立即登录
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
};

export default Register;