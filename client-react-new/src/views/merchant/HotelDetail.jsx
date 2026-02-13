import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Button, Descriptions, Image, List, Tag, Space, Spin, Alert } from 'antd';
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';

const { Title, Text } = Typography;

const MerchantHotelDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // 从API获取酒店详情
    const fetchHotelDetail = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setError('No token found');
          setLoading(false);
          return;
        }
        
        const response = await fetch(`http://10.146.128.248:3000/api/hotels/detail/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch hotel details');
        }
        
        const data = await response.json();
        if (data.success) {
          setHotel(data.hotel);
        } else {
          setError('Failed to fetch hotel details');
        }
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHotelDetail();
  }, [id]);

  // 获取酒店状态标签
  const getStatusTag = (status) => {
    switch (status) {
      case 'approved':
        return <Tag color="green">营业中</Tag>;
      case 'pending':
        return <Tag color="orange">待审核</Tag>;
      case 'rejected':
        return <Tag color="red">已拒绝</Tag>;
      case 'offline':
        return <Tag color="blue">暂停营业</Tag>;
      default:
        return <Tag color="default">未知</Tag>;
    }
  };

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}><Spin size="large" /></div>;
  }

  if (error) {
    return <div style={{ padding: '20px' }}><Alert message="Error" description={error} type="error" showIcon /></div>;
  }

  if (!hotel) {
    return <div style={{ padding: '20px' }}><Alert message="Not Found" description="Hotel not found" type="warning" showIcon /></div>;
  }

  return (
    <div style={{ padding: '20px', maxHeight: '100vh', overflowY: 'auto' }}>
      {/* 返回按钮 */}
      <Button 
        icon={<ArrowLeftOutlined />} 
        onClick={() => navigate('/merchant')}
        style={{ marginBottom: 24 }}
      >
        返回商家控制台
      </Button>

      <Title level={2}>{hotel.name.zh} <Text type="secondary">({hotel.name.en})</Text></Title>
      
      {/* 酒店基本信息 */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]}>
          <Col span={24} md={16}>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="酒店名称">{hotel.name.zh}</Descriptions.Item>
              <Descriptions.Item label="英文名称">{hotel.name.en}</Descriptions.Item>
              <Descriptions.Item label="所在城市">{hotel.city}</Descriptions.Item>
              <Descriptions.Item label="星级">{'★'.repeat(hotel.starLevel)}</Descriptions.Item>
              <Descriptions.Item label="地址">{hotel.address}</Descriptions.Item>
              <Descriptions.Item label="开业时间">{hotel.openingDate}</Descriptions.Item>
              <Descriptions.Item label="状态" span={2}>{getStatusTag(hotel.status)}</Descriptions.Item>
            </Descriptions>
          </Col>
          <Col span={24} md={8}>
            <Card title="操作">
              <Space orientation="vertical" style={{ width: '100%' }}>
                <Button 
                  type="primary" 
                  icon={<EditOutlined />} 
                  block
                  onClick={() => navigate(`/merchant/edit/${id}`)}
                >
                  编辑酒店信息
                </Button>
                <Button 
                  type="default" 
                  icon={<EditOutlined />} 
                  block
                  onClick={() => navigate(`/merchant/hotel/${id}/room-types`)}
                >
                  管理房型
                </Button>
                <Button 
                  danger 
                  icon={<DeleteOutlined />} 
                  block
                  onClick={() => {
                    if (window.confirm('确定要删除这家酒店吗？')) {
                      // 实现删除逻辑
                      console.log('Delete hotel:', id);
                    }
                  }}
                >
                  删除酒店
                </Button>
              </Space>
            </Card>
          </Col>
        </Row>
      </Card>

      {/* 酒店图片 */}
      {hotel.images && hotel.images.length > 0 && (
        <Card title="酒店图片" style={{ marginBottom: 24 }}>
          <Row gutter={[16, 16]}>
            {hotel.images.map((image, index) => (
              <Col span={24} sm={12} md={8} key={index}>
                <Card>
                  <Image 
                    src={image} 
                    alt={`Hotel image ${index + 1}`} 
                    style={{ width: '100%', height: 200, objectFit: 'cover' }} 
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </Card>
      )}

      {/* 周边信息 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {hotel.attractions && hotel.attractions.length > 0 && (
          <Col span={24} md={8}>
            <Card title="周边景点">
              <List
                dataSource={hotel.attractions}
                renderItem={item => (
                  <List.Item>
                    <Text>{item}</Text>
                  </List.Item>
                )}
              />
            </Card>
          </Col>
        )}
        
        {hotel.transportation && hotel.transportation.length > 0 && (
          <Col span={24} md={8}>
            <Card title="交通设施">
              <List
                dataSource={hotel.transportation}
                renderItem={item => (
                  <List.Item>
                    <Text>{item}</Text>
                  </List.Item>
                )}
              />
            </Card>
          </Col>
        )}
        
        {hotel.shoppingMalls && hotel.shoppingMalls.length > 0 && (
          <Col span={24} md={8}>
            <Card title="购物中心">
              <List
                dataSource={hotel.shoppingMalls}
                renderItem={item => (
                  <List.Item>
                    <Text>{item}</Text>
                  </List.Item>
                )}
              />
            </Card>
          </Col>
        )}
      </Row>

      {/* 酒店设施 */}
      {hotel.facilities && hotel.facilities.length > 0 && (
        <Card title="酒店设施" style={{ marginBottom: 24 }}>
          <Space wrap>
            {hotel.facilities.map((facility, index) => (
              <Tag key={index} color="blue">{facility}</Tag>
            ))}
          </Space>
        </Card>
      )}
    </div>
  );
};

export default MerchantHotelDetail;