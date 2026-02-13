import React from 'react';
import { Button, Card, Statistic, Row, Col, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context';

const MerchantHome = () => {
  const navigate = useNavigate();
  const { user, logout } = useUser();

  const handleLogout = () => {
    logout();
    message.success('登出成功');
    navigate('/login');
  };

  return (
    <div className="merchant-home-container">
      {/* 导航栏 */}
      <div className="merchant-header">
        <h1>易宿酒店商家管理</h1>
        <div className="header-actions">
          <span className="user-info">欢迎，{user?.username || '商家'}</span>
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
                title="我的酒店" 
                value={3} 
                suffix="家"
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic 
                title="已上线" 
                value={2} 
                suffix="家"
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic 
                title="待审核" 
                value={1} 
                suffix="家"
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
                  key="create" 
                  type="primary" 
                  onClick={() => navigate('/merchant/hotel/create')}
                >
                  创建酒店
                </Button>
              ]}
            >
              <h3>创建酒店</h3>
              <p>提交新的酒店信息，等待审核上线</p>
            </Card>
          </Col>
          <Col span={8}>
            <Card 
              hoverable
              className="menu-card"
              actions={[
                <Button 
                  key="manage" 
                  type="primary" 
                  onClick={() => navigate('/merchant')}
                >
                  管理酒店
                </Button>
              ]}
            >
              <h3>管理酒店</h3>
              <p>查看和修改已提交的酒店信息</p>
            </Card>
          </Col>
          <Col span={8}>
            <Card 
              hoverable
              className="menu-card"
              actions={[
                <Button 
                  key="analytics" 
                  type="primary" 
                  onClick={() => navigate('/merchant')}
                >
                  数据分析
                </Button>
              ]}
            >
              <h3>数据分析</h3>
              <p>查看酒店经营数据和预订情况</p>
            </Card>
          </Col>
        </Row>
      </div>

      <style jsx>{`
        .merchant-home-container {
          min-height: 100vh;
          background-color: #f0f2f5;
        }
        
        .merchant-header {
          background-color: white;
          padding: 0 32px;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          margin-bottom: 24px;
        }
        
        .merchant-header h1 {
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
          .merchant-header {
            padding: 0 16px;
            height: 56px;
          }
          
          .merchant-header h1 {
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

export default MerchantHome;