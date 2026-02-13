import React, { useState, useEffect } from 'react';
import {
  Button,
  Checkbox,
  Form,
  Input,
  Select,
  message
} from 'antd';

// 密码强度判断函数（简单版，可根据需求扩展）
const getPasswordStrength = (password) => {
  if (password.length < 6) return '弱';
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/.test(password);
  
  if (hasLetter && hasNumber && hasSpecial) return '强';
  if ((hasLetter && hasNumber) || (hasLetter && hasSpecial) || (hasNumber && hasSpecial)) return '中';
  return '弱';
};

export default function RegisterForm() {
  const [form] = Form.useForm(); // 获取Form实例，用于表单操作
  const [countdown, setCountdown] = useState(0); // 验证码倒计时
  const [canSendCode, setCanSendCode] = useState(true); // 是否可发送验证码
  const [passwordStrength, setPasswordStrength] = useState(''); // 密码强度

  // 验证码倒计时逻辑
  useEffect(() => {
    let timer = null;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    } else {
      setCanSendCode(true);
    }
    return () => clearInterval(timer); // 清除定时器，防止内存泄漏
  }, [countdown]);

  // 发送验证码函数
  const handleSendCode = async () => {
    // 先校验手机号字段
    try {
      await form.validateFields(['phone']);
      setCanSendCode(false);
      setCountdown(60);
      // 这里可对接后端短信接口，示例仅做前端倒计时
      message.success('验证码已发送，请注意查收！');
    } catch (error) {
      message.error('请先填写正确的手机号！');
    }
  };

  // 监听密码输入，实时更新强度
  const handlePasswordChange = (e) => {
    const password = e.target.value;
    setPasswordStrength(getPasswordStrength(password));
  };

  // 表单提交函数
  const onFinish = (values) => {
    console.log('注册表单提交数据：', values);
    // 这里对接后端注册接口
    message.success('注册信息提交成功！');
  };

  // 表单校验失败函数
  const onFinishFailed = (errorInfo) => {
    console.log('表单校验失败：', errorInfo);
    message.error('请检查表单填写内容是否正确！');
  };

  return (
    <div style={{ padding: 24, maxWidth: 600, margin: '0 auto' }}>
      <h2 style={{ textAlign: 'center', marginBottom: 24 }}>用户注册</h2>
      
      <Form
        form={form}
        labelCol={{ span: 6 }} // 标签宽度调整，适配注册表单
        wrapperCol={{ span: 16 }}
        layout="horizontal"
        onFinish={onFinish}
        onFinishFailed={onFinishFailed}
        autoComplete="off"
        style={{ marginTop: 16 }}
      >
        {/* 1. 角色选择 */}
        <Form.Item
          label="用户角色"
          name="role"
          rules={[{ required: true, message: '请选择用户角色！' }]}
        >
          <Select
            placeholder="请选择角色"
            options={[
              { label: '商户', value: 'merchant' },
              { label: '管理员', value: 'admin' }
            ]}
          />
        </Form.Item>

        {/* 2. 账号/用户名 */}
        <Form.Item
          label="登录账号"
          name="username"
          rules={[
            { required: true, message: '请输入登录账号！' },
            { 
              pattern: /^[a-zA-Z0-9]{6,20}$/, 
              message: '账号仅支持6-20位字母和数字组合！' 
            }
          ]}
        >
          <Input placeholder="请输入6-20位字母/数字组合的账号" />
        </Form.Item>

        {/* 3. 设置密码 */}
        <Form.Item
          label="设置密码"
          name="password"
          rules={[
            { required: true, message: '请设置密码！' },
            { min: 6, message: '密码长度不能少于6位！' },
            { 
              pattern: /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])[a-zA-Z0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]{6,20}$/, 
              message: '密码需包含字母、数字和特殊字符！' 
            }
          ]}
        >
          <Input.Password 
            placeholder="请设置密码（含字母、数字、特殊字符）" 
            onChange={handlePasswordChange}
          />
          {/* 密码强度提示 */}
          {passwordStrength && (
            <div style={{ marginTop: 8, fontSize: 12 }}>
              密码强度：<span style={{ 
                color: passwordStrength === '强' ? 'green' : 
                       passwordStrength === '中' ? 'orange' : 'red' 
              }}>
                {passwordStrength}
              </span>
            </div>
          )}
        </Form.Item>

        {/* 4. 确认密码 */}
        <Form.Item
          label="确认密码"
          name="confirmPassword"
          dependencies={['password']} // 依赖密码字段，密码变化时重新校验
          rules={[
            { required: true, message: '请确认密码！' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('两次输入的密码不一致！'));
              },
            }),
          ]}
        >
          <Input.Password placeholder="请再次输入密码" />
        </Form.Item>

        {/* 5. 手机号 */}
        <Form.Item
          label="手机号"
          name="phone"
          rules={[
            { required: true, message: '请输入手机号！' },
            { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的11位手机号！' }
          ]}
        >
          <Input placeholder="请输入11位手机号" />
        </Form.Item>

        {/* 6. 短信验证码 */}
        <Form.Item
          label="验证码"
          name="code"
          rules={[{ required: true, message: '请输入短信验证码！' }]}
        >
          <div style={{ display: 'flex', gap: 8 }}>
            <Input placeholder="请输入6位验证码" style={{ flex: 1 }} />
            <Button 
              type="primary" 
              onClick={handleSendCode}
              disabled={!canSendCode}
              style={{ width: 120 }}
            >
              {countdown > 0 ? `${countdown}s后重发` : '获取验证码'}
            </Button>
          </div>
        </Form.Item>

        {/* 7. 邮箱 */}
        <Form.Item
          label="邮箱"
          name="email"
          rules={[
            { required: true, message: '请输入邮箱！' },
            { type: 'email', message: '请输入正确的邮箱格式！' }
          ]}
        >
          <Input placeholder="请输入邮箱地址" />
        </Form.Item>

        {/* 8. 同意协议 */}
        <Form.Item
          name="agree"
          valuePropName="checked"
          rules={[{ required: true, message: '请阅读并同意用户协议和隐私政策！' }]}
          wrapperCol={{ offset: 6, span: 16 }} // 对齐表单字段
        >
          <Checkbox>
            我已阅读并同意《用户协议》和《隐私政策》
          </Checkbox>
        </Form.Item>

        {/* 提交按钮 */}
        <Form.Item wrapperCol={{ offset: 6, span: 16 }}>
          <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
            提交注册
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}