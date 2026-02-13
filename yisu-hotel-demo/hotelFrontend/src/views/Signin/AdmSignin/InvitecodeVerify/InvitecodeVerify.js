import React, { useState } from 'react';
import { Form, Input, Button, message, Card } from 'antd';
import { KeyOutlined, PhoneOutlined, ArrowRightOutlined } from '@ant-design/icons';
// 引入SCSS样式文件
import './InvitecodeVerify.scss';

// 邀请码验证组件（独立页面）
export default function InviteCodeVerify(props) {
  const { onVerifySuccess } = props; // 接收验证成功的回调函数
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false); // 按钮加载状态

  // 邀请码验证核心逻辑
  const handleVerify = async () => {
    try {
      // 表单校验
      const values = await form.validateFields();
      setLoading(true);

      // 模拟校验延迟（提升交互体验，实际项目替换为真实接口）
      setTimeout(() => {
        message.success('邀请码验证通过，即将进入注册表单！');
        // 验证成功，把绑定手机号传给父组件（用于回显）
        onVerifySuccess(values.bindPhone);
        setLoading(false);
      }, 800);
    } catch (error) {
      message.error('验证失败，请检查信息是否正确！');
      setLoading(false);
    }
  };

  return (
    <div className="verify-page-wrapper">
      <Card 
        className="verify-card" 
        title={<h2 className="page-title">管理员注册 · 邀请码验证</h2>} 
        bordered={false}
      >
        <p className="page-subtitle">
          请输入初始管理员发放的专属邀请码及绑定手机号，验证通过后可继续注册
        </p>

        <Form
          form={form}
          layout="vertical"
          autoComplete="off"
          initialValues={{}}
        >
          {/* 邀请码输入框 */}
          <Form.Item
            className="verify-form-item"
            label="管理员专属邀请码"
            name="inviteCode"
            rules={[
              { required: true, message: '请输入专属邀请码！' },
              { min: 6, message: '邀请码长度不少于6位！' },
            ]}
          >
            <Input
              placeholder="请输入6位及以上专属邀请码"
              prefix={<KeyOutlined style={{ color: '#165DFF', fontSize: 16 }} />}
              autoFocus
            />
          </Form.Item>

          {/* 绑定手机号输入框 */}
          <Form.Item
            className="verify-form-item"
            label="邀请码绑定手机号"
            name="bindPhone"
            rules={[
              { required: true, message: '请输入绑定的手机号！' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的11位手机号！' },
            ]}
          >
            <Input
              placeholder="请输入邀请码绑定的11位手机号"
              prefix={<PhoneOutlined style={{ color: '#165DFF', fontSize: 16 }} />}
              maxLength={11}
            />
          </Form.Item>

          {/* 验证按钮 */}
          <Button
            className="verify-button"
            type="primary"
            block
            size="large"
            onClick={handleVerify}
            loading={loading}
            icon={<ArrowRightOutlined />}
          >
            验证并继续
          </Button>
        </Form>
      </Card>
    </div>
  );
}