import React from 'react';
import { Button, Card, Statistic, Row, Col, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context';

const AdminHome = () => {
  const navigate = useNavigate();
  const { user, logout } = useUser();

  const handleLogout = () => {
    logout();
    message.success('登出成功');
    navigate('/login');
  };

  return (
    <div className="admin-home-container">
      {/* 导航栏 */}
      <div className="admin-header">
        <h1>易宿酒店管理系统</h1>
        <div className="header-actions">
          <span className="user-info">欢迎，{user?.username || '管理员'}</span>
          <Button type="link" onClick={handleLogout}>
            登出
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="stats-section">
        <Row gutter={[16, 16]}>
          <Col span={8}>
            <Card>
              <Statistic 
                title="待审核酒店" 
                value={5} 
                suffix="家"
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic 
                title="已上线酒店" 
                value={23} 
                suffix="家"
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic 
                title="总用户数" 
                value={156} 
                suffix="个"
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
        </Row>
      </div>

      {/* 功能菜单 */}
      <div className="menu-section">
        <Row gutter={[16, 16]}>
          <Col span={8}>
            <Card 
              hoverable
              className="menu-card"
              actions={[
                <Button 
                  key="manage" 
                  type="primary" 
                  onClick={() => navigate('/admin/hotel/manage')}
                >
                  管理酒店
                </Button>
              ]}
            >
              <h3>酒店管理</h3>
              <p>管理已上线的酒店，包括修改信息、下线等操作</p>
            </Card>
          </Col>
          <Col span={8}>
            <Card 
              hoverable
              className="menu-card"
              actions={[
                <Button 
                  key="review" 
                  type="primary" 
                  onClick={() => navigate('/admin/hotel/review')}
                >
                  审核酒店
                </Button>
              ]}
            >
              <h3>酒店审核</h3>
              <p>审核商家提交的酒店信息，决定是否上线</p>
            </Card>
          </Col>
          <Col span={8}>
            <Card 
              hoverable
              className="menu-card"
              actions={[
                <Button 
                  key="create" 
                  type="primary" 
                  onClick={() => navigate('/admin/hotel/create')}
                >
                  创建酒店
                </Button>
              ]}
            >
              <h3>创建酒店</h3>
              <p>直接创建新的酒店信息并上线</p>
            </Card>
          </Col>
        </Row>
      </div>

      <style jsx>{`
        .admin-home-container {
          min-height: 100vh;
          background-color: #f0f2f5;
        }
        
        .admin-header {
          background-color: white;
          padding: 0 32px;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          margin-bottom: 24px;
        }
        
        .admin-header h1 {
          font-size: 20px;
          font-weight: 600;
          color: #333;
          margin: 0;
        }
        
        .header-actions {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        
        .user-info {
          font-size: 14px;
          color: #666;
        }
        
        .stats-section {
          padding: 0 32px 24px;
        }
        
        .menu-section {
          padding: 0 32px 40px;
        }
        
        .menu-card {
          height: 180px;
          display: flex;
          flex-direction: column;
        }
        
        .menu-card h3 {
          font-size: 18px;
          font-weight: 600;
          color: #333;
          margin: 0 0 12px 0;
        }
        
        .menu-card p {
          font-size: 14px;
          color: #666;
          margin: 0 0 24px 0;
          flex: 1;
        }
        
        /* 响应式样式 */
        @media (max-width: 768px) {
          .admin-header {
            padding: 0 16px;
            height: 56px;
          }
          
          .admin-header h1 {
            font-size: 16px;
          }
          
          .stats-section {
            padding: 0 16px 16px;
          }
          
          .menu-section {
            padding: 0 16px 24px;
          }
          
          .menu-card {
            height: auto;
            min-height: 160px;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminHome;