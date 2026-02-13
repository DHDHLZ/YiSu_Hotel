import React, { useState, useEffect } from 'react';
// 修复：移除InputPassword，只保留Input（密码框用Input.Password）
import { Form, Input, Button, Select, Upload, message } from 'antd';
import { 
  UserOutlined, LockOutlined, PhoneOutlined, IdcardOutlined, 
  AreaChartOutlined, UploadOutlined, CodeOutlined // 修复：替换CheckCodeOutlined为CodeOutlined
} from '@ant-design/icons';
// 修复：样式导入添加./（表示当前目录）
import './AdministratorSignin.scss';

// 管理区域选项
const AREA_OPTIONS = [
  { label: '华东区', value: 'east' },
  { label: '华北区', value: 'north' },
  { label: '华南区', value: 'south' },
  { label: '西南区', value: 'west' },
  { label: '全国', value: 'national' },
];

// 密码强度判断函数
const getPasswordStrength = (password) => {
  if (!password || password.length < 6) return { level: 'weak', text: '弱' };
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/.test(password);
  
  if (hasLetter && hasNumber && hasSpecial) return { level: 'strong', text: '强' };
  if ((hasLetter && hasNumber) || (hasLetter && hasSpecial) || (hasNumber && hasSpecial)) {
    return { level: 'medium', text: '中' };
  }
  return { level: 'weak', text: '弱' };
};

// 管理员注册表单组件
export default function AdminRegisterForm(props) {
  const { bindPhone, onSubmitSuccess } = props; // 接收回显的手机号、提交成功回调
  const [form] = Form.useForm();
  // 验证码倒计时
  const [countdown, setCountdown] = useState(0);
  const [canSendCode, setCanSendCode] = useState(true);
  // 密码强度
  const [pwdStrength, setPwdStrength] = useState({ level: 'weak', text: '弱' });
  // 表单加载状态
  const [submitting, setSubmitting] = useState(false);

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
    return () => clearInterval(timer);
  }, [countdown]);

  // 监听密码输入，更新强度
  const handlePasswordChange = (e) => {
    const password = e.target.value;
    setPwdStrength(getPasswordStrength(password));
  };

  // 发送验证码
  const handleSendCode = async () => {
    try {
      // 校验手机号字段
      await form.validateFields(['phone']);
      setCanSendCode(false);
      setCountdown(60);
      message.success('验证码已发送，请注意查收！');
    } catch (error) {
      message.error('请先填写正确的手机号！');
    }
  };

  // 模拟身份证上传（仅前端校验，无实际上传）
  const handleIdCardUpload = (file) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('只能上传图片格式（JPG/PNG）！');
      return false;
    }
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error('图片大小不能超过5MB！');
      return false;
    }
    message.success(`${file.name} 上传成功！`);
    return false; // 阻止默认上传行为
  };

  // 表单提交逻辑
  const handleSubmit = async (values) => {
    try {
      setSubmitting(true);
      // 模拟接口请求延迟
      setTimeout(() => {
        console.log('管理员注册提交数据：', values);
        message.success('管理员注册信息提交成功！');
        // 提交成功回调（父组件可跳转登录页）
        if (onSubmitSuccess) onSubmitSuccess();
        setSubmitting(false);
        // 重置表单
        form.resetFields();
      }, 1000);
    } catch (error) {
      message.error('注册失败，请检查表单内容！');
      setSubmitting(false);
    }
  };

  // 表单校验失败
  const handleSubmitFailed = (errorInfo) => {
    console.log('表单校验失败：', errorInfo);
    message.error('请检查表单填写内容是否正确！');
  };

  // 初始化表单值（回显手机号）
  useEffect(() => {
    if (bindPhone) {
      form.setFieldsValue({ phone: bindPhone });
    }
  }, [bindPhone, form]);

  return (
    <div className="admin-register-wrapper">
      <div className="register-card">
        {/* 表单标题 */}
        <div className="card-header">
          <h2 className="title">管理员账号注册</h2>
          <p className="subtitle">请完整填写以下信息，完成管理员账号注册</p>
        </div>

        {/* 表单主体 */}
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          onFinishFailed={handleSubmitFailed}
          autoComplete="off"
          initialValues={{ area: '' }}
        >
          {/* 1. 登录账号 */}
          <Form.Item
            className="form-item"
            label="登录账号"
            name="username"
            rules={[
              { required: true, message: '请输入登录账号！' },
              { pattern: /^[a-zA-Z0-9_]{6,20}$/, message: '账号仅支持6-20位字母、数字、下划线组合！' },
            ]}
          >
            <Input
              placeholder="请输入6-20位字母/数字/下划线组合的账号"
              prefix={<UserOutlined style={{ color: '#165DFF', fontSize: 16 }} />}
              autoFocus
            />
          </Form.Item>

          {/* 2. 登录密码 - 修复：InputPassword 改为 Input.Password */}
          <Form.Item
            className="form-item"
            label="登录密码"
            name="password"
            rules={[
              { required: true, message: '请设置登录密码！' },
              { min: 6, message: '密码长度不能少于6位！' },
              { 
                pattern: /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])[a-zA-Z0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]{6,20}$/, 
                message: '密码需包含字母、数字和特殊字符！' 
              },
            ]}
          >
            <Input.Password
              placeholder="请设置密码（含字母、数字、特殊字符）"
              prefix={<LockOutlined style={{ color: '#165DFF', fontSize: 16 }} />}
              onChange={handlePasswordChange}
            />
            {/* 密码强度提示 */}
            <div className="pwd-strength">
              <span className="strength-text">密码强度：</span>
              <span className={`strength-tag ${pwdStrength.level}`}>
                {pwdStrength.text}
              </span>
            </div>
          </Form.Item>

          {/* 3. 确认密码 - 修复：InputPassword 改为 Input.Password */}
          <Form.Item
            className="form-item"
            label="确认密码"
            name="confirmPassword"
            dependencies={['password']}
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
            <Input.Password
              placeholder="请再次输入登录密码"
              prefix={<LockOutlined style={{ color: '#165DFF', fontSize: 16 }} />}
            />
          </Form.Item>

          {/* 4. 姓名 */}
          <Form.Item
            className="form-item"
            label="真实姓名"
            name="realName"
            rules={[{ required: true, message: '请输入真实姓名！' }]}
          >
            <Input
              placeholder="请输入您的真实姓名"
              prefix={<UserOutlined style={{ color: '#165DFF', fontSize: 16 }} />}
            />
          </Form.Item>

          {/* 5. 身份证号 */}
          <Form.Item
            className="form-item"
            label="身份证号"
            name="idCard"
            rules={[
              { required: true, message: '请输入身份证号！' },
              { pattern: /^\d{17}[\dXx]$/, message: '请输入正确的18位身份证号！' },
            ]}
          >
            <Input
              placeholder="请输入18位身份证号"
              prefix={<IdcardOutlined style={{ color: '#165DFF', fontSize: 16 }} />}
              maxLength={18}
            />
          </Form.Item>

          {/* 6. 身份证正面 */}
          <Form.Item
            className="form-item upload-item"
            label="身份证正面"
            rules={[{ required: true, message: '请上传身份证正面照片！' }]}
          >
            <Upload
              name="idCardFront"
              beforeUpload={handleIdCardUpload}
              showUploadList
              listType="picture-card"
            >
              <div>
                <UploadOutlined style={{ color: '#999' }} />
                <p className="upload-text">点击上传身份证正面</p>
              </div>
            </Upload>
          </Form.Item>

          {/* 7. 身份证反面 */}
          <Form.Item
            className="form-item upload-item"
            label="身份证反面"
            rules={[{ required: true, message: '请上传身份证反面照片！' }]}
          >
            <Upload
              name="idCardBack"
              beforeUpload={handleIdCardUpload}
              showUploadList
              listType="picture-card"
            >
              <div>
                <UploadOutlined style={{ color: '#999' }} />
                <p className="upload-text">点击上传身份证反面</p>
              </div>
            </Upload>
          </Form.Item>

          {/* 8. 联系电话（回显+禁用） */}
          <Form.Item
            className="form-item"
            label="联系电话"
            name="phone"
            rules={[
              { required: true, message: '联系电话不能为空！' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的11位手机号！' },
            ]}
          >
            <Input
              placeholder="请输入11位手机号"
              prefix={<PhoneOutlined style={{ color: '#165DFF', fontSize: 16 }} />}
              disabled
              maxLength={11}
            />
          </Form.Item>

          {/* 9. 验证码 - 修复：CheckCodeOutlined 改为 CodeOutlined */}
          <Form.Item
            className="form-item"
            label="短信验证码"
            name="code"
            rules={[{ required: true, message: '请输入短信验证码！' }]}
          >
            <div className="code-input-wrapper">
              <Input
                placeholder="请输入6位验证码"
                prefix={<CodeOutlined style={{ color: '#165DFF', fontSize: 16 }} />}
                maxLength={6}
              />
              <Button
                className="code-btn"
                type="primary"
                onClick={handleSendCode}
                disabled={!canSendCode || !bindPhone}
              >
                {countdown > 0 ? `${countdown}s后重发` : '获取验证码'}
              </Button>
            </div>
          </Form.Item>

          {/* 10. 所属管理区域 */}
          <Form.Item
            className="form-item"
            label="所属管理区域"
            name="area"
            rules={[{ required: true, message: '请选择所属管理区域！' }]}
          >
            <Select
              placeholder="请选择管理区域"
              options={AREA_OPTIONS}
              prefix={<AreaChartOutlined style={{ color: '#165DFF', fontSize: 16 }} />}
            />
          </Form.Item>

          {/* 提交按钮 */}
          <Form.Item>
            <Button
              className="submit-btn"
              type="primary"
              htmlType="submit"
              loading={submitting}
            >
              提交注册
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}