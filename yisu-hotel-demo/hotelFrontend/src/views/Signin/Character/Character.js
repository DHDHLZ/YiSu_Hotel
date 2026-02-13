// pages/RoleSelectPage.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Typography } from 'antd';
import './Character.scss'; // 可选的样式文件，也可直接内联样式

// 修正：直接定义并导出组件，去掉多余的嵌套函数
export default function RoleSelectPage() { 
  // 把Typography解构移到组件内部（规范写法）
  const { Title, Paragraph } = Typography;
  // 路由跳转钩子
  const navigate = useNavigate();

  // 直接返回JSX，不再嵌套函数
  return (
    <div className="role-select-container">
      {/* 页面标题 */}
      <div className="page-header">
        <Title level={2}>管理酒店信息系统-注册角色选择</Title>
        <Paragraph>请选择你要注册的角色，进入对应注册页面</Paragraph>
      </div>

      {/* 角色选择卡片区域 */}
      <div className="role-card-wrapper">
        {/* 商户角色卡片 */}
        <Card
          className="role-card"
          hoverable // 鼠标悬浮有阴影效果
          onClick={() => navigate('/Character/MerchantSignin')} // 点击跳转到商户注册页
        >
          <Title level={3}>商户</Title>
          <Paragraph type="secondary">
            此账号上传/编辑酒店信息、管理酒店运营相关内容
          </Paragraph>
        </Card>

        {/* 管理员角色卡片 */}
        <Card
          className="role-card"
          hoverable
          onClick={() => navigate('/Character/InviteCodeVerify')} // 点击跳转到管理员注册页
        >
          <Title level={3}>管理员</Title>
          <Paragraph type="secondary">
            此账号审核酒店信息、管理平台内容及用户权限
          </Paragraph>
        </Card>
      </div>
    </div>
  );
}