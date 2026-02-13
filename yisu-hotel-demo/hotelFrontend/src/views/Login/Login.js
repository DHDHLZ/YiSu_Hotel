
// import React from "react";
// import { Button, Form, Input, Checkbox, Typography, notification } from 'antd';
// import { useNavigate } from "react-router-dom";
// import "./Login.scss";
// import axios from 'axios';

// const request = axios.create({
//   baseURL: 'http://localhost:8080',
//   timeout: 10000,
//   headers: {
//     'Content-Type': 'application/json'
//   }
// });

// const { Link } = Typography;

// export default function Login() {
//   const [api, contextHolder] = notification.useNotification();
//   const [form] = Form.useForm();
//   const navigate = useNavigate();
//   const [loading, setLoading] = React.useState(false); // 新增加载状态

//   const openNotificationWithIcon = (type, description) => {
//     api[type]({
//       title: '系统提示',
//       description
//     });
//   };

//   const onFinish = async (values) => {
//     setLoading(true);
//     try {
//       const loginData = {
//         username: values.username, // 字段名统一为 username
//         password: values.password
//       };

//       const response = await request.post('/api/auth/merchant/login', loginData);
//       const { code, msg, data } = response.data;

//       if (code === 200) {
//         openNotificationWithIcon('success', msg || '登录成功！');
//         localStorage.setItem('merchantInfo', JSON.stringify(data));
//         navigate("/layout");
//       } else {
//         openNotificationWithIcon('error', msg || '登录失败，请检查账号密码！');
//       }
//     } catch (error) {
//       const errorMsg = error.response?.data?.msg || '网络异常，请稍后重试';
//       openNotificationWithIcon('error', errorMsg);
//       console.error('登录请求失败：', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="login">
//       <div className="content">
//         <h1>管理酒店信息系统</h1>
        
//         <Form
//           form={form}
//           onFinish={onFinish}
//           autoComplete="off"
//           layout="vertical"
//         >
//           {/* 关键修复：name 改为 username */}
//           <Form.Item
//             name="username"
//             rules={[{ required: true, message: '请输入您的账户!' }]}
//           >
//             <Input placeholder="用户名（手机号/邮箱）" />
//           </Form.Item>

//           <Form.Item
//             name="password"
//             rules={[{ required: true, message: '请输入您的密码!' }]}
//           >
//             <Input.Password placeholder="密码" />
//           </Form.Item>

//           <Form.Item>
//             <div className="login-extra">
//               <Form.Item name="remember" valuePropName="checked" noStyle>
//                 <Checkbox>记住密码</Checkbox>
//               </Form.Item>
//               <Link href="/forget" className="forget-link">忘记密码</Link>
//             </div>
//           </Form.Item>

//           <Form.Item>
//             <Button type="primary" htmlType="submit" block loading={loading}>
//               立即登录
//             </Button>
//           </Form.Item>

//           <Form.Item>
//             <div className="register-link">
//               <Link href="/Character">没有账号？立即注册</Link>
//             </div>
//           </Form.Item>
//         </Form>
//       </div>
//       {contextHolder}
//     </div>
//   );
// }


import React from "react";
import { Button, Form, Input, Checkbox, Typography, notification } from 'antd';
import { useNavigate } from "react-router-dom";
import "./Login.scss";
import axios from 'axios';

const request = axios.create({
  baseURL: 'http://localhost:8080',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

const { Link } = Typography;

export default function Login() {
  const [api, contextHolder] = notification.useNotification();
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);

  const openNotificationWithIcon = (type, description) => {
    api[type]({
      title: '系统提示',
      description
    });
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const loginData = {
        username: values.username,
        password: values.password
      };

      // 核心修改：调用统一登录接口（不再仅调用商户登录）
      const response = await request.post('/api/auth/login', loginData);
      const { code, msg, data } = response.data;

      if (code === 200) {
        openNotificationWithIcon('success', msg || '登录成功！');
        // 存储用户信息（含角色标识）
        localStorage.setItem('userInfo', JSON.stringify(data));
        
        // 根据角色跳转不同页面（核心逻辑）
        if (data.role === 'admin') {
          // 管理员跳转到管理员后台（替换为你的管理员页面路径）
          navigate("/AdministratorLayout"); 
        } else if (data.role === 'merchant') {
          // 商户跳转到原有商户后台
          navigate("/MerchartLayout");
        }
      } else {
        openNotificationWithIcon('error', msg || '登录失败，请检查账号密码！');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.msg || '网络异常，请稍后重试';
      openNotificationWithIcon('error', errorMsg);
      console.error('登录请求失败：', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <div className="content">
        <h1>管理酒店信息系统</h1>
        
        <Form
          form={form}
          onFinish={onFinish}
          autoComplete="off"
          layout="vertical"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入您的账户!' }]}
          >
            <Input placeholder="用户名（管理员/商户账号，手机号/邮箱）" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入您的密码!' }]}
          >
            <Input.Password placeholder="密码" />
          </Form.Item>

          <Form.Item>
            <div className="login-extra">
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox>记住密码</Checkbox>
              </Form.Item>
              <Link href="/forget" className="forget-link">忘记密码</Link>
            </div>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              立即登录
            </Button>
          </Form.Item>

          <Form.Item>
            <div className="register-link">
              <Link href="/Character">没有账号？立即注册</Link>
            </div>
          </Form.Item>
        </Form>
      </div>
      {contextHolder}
    </div>
  );
}