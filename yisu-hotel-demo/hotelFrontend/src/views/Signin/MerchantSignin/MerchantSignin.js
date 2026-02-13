import React, { useState, useEffect } from 'react';
import 'antd/dist/reset.css';
import {
  Button,
  Checkbox,
  Form,
  Input,
  Upload,
  Select,
  message
} from 'antd';
import { PlusOutlined } from '@ant-design/icons'; 
// 新增：引入 Axios
import axios from 'axios';

// 密码强度判断函数（适配8-20位规则）
const getPasswordStrength = (password) => {
  if (password.length < 8) return '弱';
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/.test(password);
  
  if (hasLetter && hasNumber && hasSpecial) return '强';
  if ((hasLetter && hasNumber) || (hasLetter && hasSpecial) || (hasNumber && hasSpecial)) return '中';
  return '弱';
};

// 处理上传文件的格式化函数
const normFile = (e) => {
  if (Array.isArray(e)) {
    return e;
  }
  return e?.fileList;
};

// 经营主体类型选项
const businessTypeOptions = [
  { label: '企业', value: 'enterprise' },
  { label: '个体工商户', value: 'individual' },
  { label: '个人', value: 'personal' },
];

// 新增：配置 Axios 基础路径（避免重复写接口地址）
const request = axios.create({
  baseURL: 'http://localhost:3000', // 后端服务地址+端口
  timeout: 10000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json' // 默认JSON格式
  }
});

export default function MerchantSignup() { 
  const [form] = Form.useForm(); 
  const [countdown, setCountdown] = useState(0); 
  const [canSendCode, setCanSendCode] = useState(true); 
  const [passwordStrength, setPasswordStrength] = useState('');
  // 记录登录账号类型（手机号/邮箱）
  const [accountType, setAccountType] = useState('');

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

  // 监听登录账号输入，判断类型（手机号/邮箱）
  useEffect(() => {
    const accountValue = form.getFieldValue('loginAccount');
    if (!accountValue) {
      setAccountType('');
      return;
    }
    // 手机号正则
    const phoneReg = /^1[3-9]\d{9}$/;
    // 邮箱正则
    const emailReg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    
    if (phoneReg.test(accountValue)) {
      setAccountType('phone');
    } else if (emailReg.test(accountValue)) {
      setAccountType('email');
    } else {
      setAccountType('');
    }
  }, [form.getFieldValue('loginAccount')]);

  // 发送验证码函数（适配手机号/邮箱）
  const handleSendCode = async () => {
    try {
      await form.validateFields(['loginAccount']);
      if (!accountType) {
        message.error('请输入正确的手机号或邮箱！');
        return;
      }
      setCanSendCode(false);
      setCountdown(60);
      // 【可选】后续对接后端验证码接口
      // const res = await request.post('/api/auth/send-code', {
      //   account: form.getFieldValue('loginAccount'),
      //   type: accountType
      // });
      message.success(`验证码已发送至${accountType === 'phone' ? '您的手机' : '您的邮箱'}，请注意查收！`);
    } catch (error) {
      message.error('请先填写正确的手机号/邮箱！');
    }
  };

  // 监听密码输入，实时更新强度
  const handlePasswordChange = (e) => {
    const password = e.target.value;
    setPasswordStrength(getPasswordStrength(password));
  };

  // 核心修改：表单提交函数 → 对接后端接口
  const onFinish = async (values) => {
    try {
      console.log('商户注册表单提交数据：', values);
      // 步骤1：映射前端表单字段 → 后端接口需要的字段
      const requestData = {
        // 后端必传字段（对应authService里的校验字段）
        username: values.loginAccount, // 前端登录账号 → 后端username
        license_no: values.businessLicenseNo, // 前端营业执照号 → 后端license_no
        id_card_no: values.idCardNo, // 前端身份证号 → 后端id_card_no
        password: values.password, // 前端密码 → 后端password
        // 可选字段（后端模型如果支持，可一并传递）
        merchant_name: values.merchantName,
        legal_person_name: values.legalPersonName,
        contact_phone: values.contactPhone,
        business_type: values.businessType
      };

      // 步骤2：发送POST请求到后端注册接口
      const response = await request.post('/api/auth/merchant/register', requestData);

      // 步骤3：接口调用成功（后端返回code=200）
      message.success(response.data.msg); // 显示后端返回的“注册成功，等待管理员审核”
      form.resetFields(); // 清空表单
    } catch (error) {
      // 步骤4：接口调用失败（如重复注册、参数错误）
      console.error('注册失败：', error);
      // 优先显示后端返回的错误信息，无则显示默认提示
      const errorMsg = error.response?.data?.msg || '注册失败，请稍后重试！';
      message.error(errorMsg);
    }
  };

  // 表单校验失败函数
  const onFinishFailed = (errorInfo) => {
    console.log('表单校验失败：', errorInfo);
    message.error('请检查表单填写内容是否正确！');
  };

  return (
    <div style={{ padding: 24, maxWidth: 600, margin: '0 auto' }}>
      <h2 style={{ textAlign: 'center', marginBottom: 24 }}>商户注册</h2>
      
      <Form
        form={form}
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 16 }}
        layout="horizontal"
        onFinish={onFinish}
        onFinishFailed={onFinishFailed}
        autoComplete="off"
        style={{ marginTop: 16 }}
      >
        {/* 以下表单内容和你原来的一致，无需修改 */}
        {/* 1. 登录账号（手机号/邮箱二选一） */}
        <Form.Item
          label="登录账号"
          name="loginAccount"
          rules={[
            { required: true, message: '请输入手机号/邮箱！' },
            { 
              validator(_, value) {
                if (!value) return Promise.resolve();
                const phoneReg = /^1[3-9]\d{9}$/;
                const emailReg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
                if (phoneReg.test(value) || emailReg.test(value)) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('请输入正确的手机号或邮箱格式！'));
              },
            }
          ]}
        >
          <Input placeholder="请输入手机号或邮箱作为登录账号" />
        </Form.Item>

        {/* 2. 验证码（短信/邮箱） */}
        <Form.Item
          label="验证码"
          name="code"
          rules={[{ required: true, message: '请输入验证码！' }]}
        >
          <div style={{ display: 'flex', gap: 8 }}>
            <Input placeholder={`请输入6位${accountType === 'phone' ? '短信' : accountType === 'email' ? '邮箱' : ''}验证码`} style={{ flex: 1 }} />
            <Button 
              type="primary" 
              onClick={handleSendCode}
              disabled={!canSendCode || !accountType}
              style={{ width: 120 }}
            >
              {countdown > 0 ? `${countdown}s后重发` : '获取验证码'}
            </Button>
          </div>
        </Form.Item>

        {/* 3. 登录密码（8-20位，字母+数字+特殊字符） */}
        <Form.Item
          label="登录密码"
          name="password"
          rules={[
            { required: true, message: '请设置密码！' },
            { min: 8, max: 20, message: '密码长度需在8-20位之间！' },
            { 
              pattern: /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])[a-zA-Z0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]{8,20}$/, 
              message: '密码需包含字母、数字和特殊字符！' 
            }
          ]}
        >
          <Input.Password 
            placeholder="请设置密码（8-20位，含字母、数字、特殊字符）" 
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




        {/* 5. 商户名称 */}
        <Form.Item
          label="商户名称"
          name="merchantName"
          rules={[{ required: true, message: '请输入商户名称（与营业执照一致）！' }]}
        >
          <Input placeholder="如：XX酒店有限公司、XX民宿（个体工商户）" />
        </Form.Item>

        {/* 6. 经营主体类型 */}
        <Form.Item
          label="经营主体类型"
          name="businessType"
          rules={[{ required: true, message: '请选择经营主体类型！' }]}
        >
          <Select
            placeholder="请选择经营主体类型"
            options={businessTypeOptions}
          />
        </Form.Item>

        {/* 7. 统一社会信用代码/营业执照注册号 + 上传 */}
        <Form.Item
          label="营业执照编号"
          name="businessLicenseNo"
          rules={[{ required: true, message: '请输入统一社会信用代码/营业执照注册号！' }]}
        >
          <Input placeholder="统一社会信用代码/营业执照注册号" />
        </Form.Item>
        <Form.Item
          label="营业执照照片"
          name="businessLicenseImg"
          valuePropName="fileList"
          getValueFromEvent={normFile}
          rules={[{ required: true, message: '请上传营业执照照片！' }]}
        >
          <Upload 
            action="/upload.do" // 后续对接文件上传接口
            listType="picture-card"
            maxCount={1}
          >
            <div style={{ marginTop: 8 }}>
              <PlusOutlined />
              <div style={{ fontSize: 12 }}>点击上传营业执照</div>
            </div>
          </Upload>
        </Form.Item>

        {/* 8. 法人/经营者姓名 */}
        <Form.Item
          label="法人/经营者姓名"
          name="legalPersonName"
          rules={[{ required: true, message: '请输入法人/经营者姓名（与身份证一致）！' }]}
        >
          <Input placeholder="如：张三" />
        </Form.Item>

        {/* 9. 法人/经营者身份证号 + 上传 */}
        <Form.Item
          label="身份证号"
          name="idCardNo"
          rules={[
            { required: true, message: '请输入法人/经营者身份证号！' },
            { 
              pattern: /(^\d{18}$)|(^\d{17}(\d|X|x)$)/, 
              message: '请输入正确的18位身份证号！' 
            }
          ]}
        >
          <Input placeholder="请输入18位身份证号" />
        </Form.Item>
        <Form.Item
          label="身份证正反面"
          name="idCardImgs"
          valuePropName="fileList"
          getValueFromEvent={normFile}
          rules={[{ required: true, message: '请上传身份证正反面照片！' }]}
        >
          <Upload 
            action="/upload.do" // 后续对接文件上传接口
            listType="picture-card"
            maxCount={2}
          >
            <div style={{ marginTop: 8 }}>
              <PlusOutlined />
              <div style={{ fontSize: 12 }}>点击上传身份证正面</div>
            </div>
          </Upload>

          <Upload 
            action="/upload.do" // 后续对接文件上传接口
            listType="picture-card"
            maxCount={2}
          >
            <div style={{ marginTop: 8 }}>
              <PlusOutlined />
              <div style={{ fontSize: 12 }}>点击上传身份证反面</div>
            </div>
          </Upload>
        </Form.Item>

        {/* 10. 联系电话（可选） */}
        <Form.Item
          label="联系电话"
          name="contactPhone"
          rules={[
            { 
              pattern: /^1[3-9]\d{9}$/, 
              message: '请输入正确的11位手机号！' 
            }
          ]}
        >
          <Input placeholder="经营对接电话（可与登录手机号一致）" />
        </Form.Item>

        {/* 11. 同意协议 */}
        <Form.Item
          name="agree"
          valuePropName="checked"
          rules={[{ required: true, message: '请阅读并同意用户协议和隐私政策！' }]}
          wrapperCol={{ offset: 6, span: 16 }}
        >
          <Checkbox>
            我已阅读并同意《商户入驻服务协议》《用户隐私政策》《平台规则》
          </Checkbox>
        </Form.Item>

        {/* 12. 提交按钮 */}
        <Form.Item wrapperCol={{ offset: 6, span: 16 }}>
          <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
            提交注册
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}