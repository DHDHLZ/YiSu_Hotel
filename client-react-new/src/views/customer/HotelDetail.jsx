import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Button, Typography, Image, Carousel, Rate, Space, Divider, Table, Tag, Alert, Spin } from 'antd';
import { ArrowLeftOutlined, CalendarOutlined, UserOutlined, DollarOutlined, StarOutlined, PhoneOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { getHotelDetail } from '../../services/hotel';

const { Title, Text, Paragraph } = Typography;

const HotelDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState(null);

  useEffect(() => {
    fetchHotelDetail();
  }, [id]);

  const fetchHotelDetail = async () => {
    setLoading(true);
    try {
      const response = await getHotelDetail(id);
      // 正确处理后端返回的数据结构
      if (response.success) {
        setHotel({
          ...response.hotel,
          roomTypes: response.roomTypes,
          discounts: response.discounts,
          // 确保字段名称一致
          starRating: response.hotel.starLevel,
          location: response.hotel.address,
          phone: response.hotel.phone || '暂无电话'
        });
      } else {
        console.error('获取酒店详情失败:', response.message);
      }
    } catch (error) {
      console.error('获取酒店详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleBookNow = (roomType) => {
    setSelectedRoom(roomType);
    // 这里可以添加预订逻辑，例如跳转到预订页面或显示预订模态框
    console.log('预订房间:', roomType);
  };

  // 房间类型表格列配置
  const roomColumns = [
    {
      title: '房型',
      dataIndex: 'name',
      key: 'name',
      render: (name) => name || '暂无名称',
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      render: (price) => <Text strong style={{ color: '#ff4d4f' }}>${price || 0}/晚</Text>,
    },
    {
      title: '原价',
      dataIndex: 'originalPrice',
      key: 'originalPrice',
      render: (originalPrice) => <Text type="secondary">${originalPrice || 0}/晚</Text>,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      render: (description) => description || '暂无描述',
    },
    {
      title: '设施',
      dataIndex: 'facilities',
      key: 'facilities',
      render: (facilities) => (
        <Space wrap>
          {Array.isArray(facilities) ? facilities.map((facility, index) => (
            <Tag key={index}>{facility}</Tag>
          )) : '暂无设施'}
        </Space>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, roomType) => (
        <Button type="primary" size="small" onClick={() => handleBookNow(roomType)}>
          立即预订
        </Button>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ padding: '40px 20px', textAlign: 'center' }}>
        <Spin size="large" />
        <Text style={{ display: 'block', marginTop: 16 }}>加载中...</Text>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div style={{ padding: '40px 20px', textAlign: 'center' }}>
        <Alert message="酒店信息不存在" type="error" />
        <Button type="primary" onClick={handleBack} style={{ marginTop: 16 }}>
          返回
        </Button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      {/* 顶部导航栏 */}
      <div style={{ background: 'white', padding: '16px 24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Button icon={<ArrowLeftOutlined />} onClick={handleBack} style={{ marginRight: 16 }}>
            返回
          </Button>
          <Title level={4} style={{ margin: 0 }}>{hotel.name?.zh || hotel.name || '酒店详情'}</Title>
        </div>
      </div>

      {/* 主要内容 */}
      <div style={{ padding: '24px', maxWidth: 1200, margin: '0 auto' }}>
        {/* 酒店基本信息 */}
        <Card style={{ marginBottom: 24, borderRadius: 8, overflow: 'hidden' }}>
          <Row gutter={[24, 24]}>
            <Col span={24} lg={16}>
              <Carousel 
                autoplay 
                style={{ marginBottom: 20, borderRadius: 8, overflow: 'hidden' }}
                dotPosition="bottom"
                dots={true}
              >
                {hotel.images && hotel.images.length > 0 ? (
                  hotel.images.map((image, index) => (
                    <div key={index} style={{ height: 400, overflow: 'hidden' }}>
                      <Image.PreviewGroup>
                        <Image
                          width="100%"
                          height={400}
                          src={image}
                          alt={`${hotel.name?.zh || hotel.name} - 图片 ${index + 1}`}
                          style={{ objectFit: 'cover' }}
                        />
                      </Image.PreviewGroup>
                    </div>
                  ))
                ) : (
                  <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f0f0' }}>
                    <Image
                      width="100%"
                      height={400}
                      src="https://via.placeholder.com/800x400?text=暂无图片"
                      alt={hotel.name?.zh || hotel.name || '酒店'}
                      style={{ objectFit: 'contain' }}
                    />
                  </div>
                )}
              </Carousel>
            </Col>
            <Col span={24} lg={8}>
              <div style={{ padding: '0 16px' }}>
                <Title level={3} style={{ marginBottom: 16 }}>{hotel.name?.zh || hotel.name || '酒店名称'}</Title>
                <Space style={{ marginBottom: 20 }}>
                  <Rate disabled value={hotel.starRating || 0} />
                  <Text>{hotel.starRating || 0}星级</Text>
                </Space>
                <div style={{ marginBottom: 16 }}>
                  <Paragraph style={{ marginBottom: 12 }}>
                    <EnvironmentOutlined style={{ marginRight: 8 }} /> 
                    {hotel.location || hotel.address || '暂无地址'}
                  </Paragraph>
                  <Paragraph style={{ marginBottom: 12 }}>
                    <PhoneOutlined style={{ marginRight: 8 }} /> 
                    {hotel.phone || '暂无电话'}
                  </Paragraph>
                  <Paragraph style={{ marginBottom: 12 }}>
                    <CalendarOutlined style={{ marginRight: 8 }} /> 
                    开业时间: {hotel.openingDate || '暂无信息'}
                  </Paragraph>
                </div>
                <Divider style={{ marginBottom: 20 }} />
                <Title level={4} style={{ marginBottom: 16 }}>酒店设施</Title>
                <div style={{ marginBottom: 20 }}>
                  {hotel.facilities && hotel.facilities.length > 0 ? (
                    <Space wrap>
                      {hotel.facilities.map((facility, index) => (
                        <Tag key={index} style={{ margin: '4px' }}>
                          {facility}
                        </Tag>
                      ))}
                    </Space>
                  ) : hotel.amenities && hotel.amenities.length > 0 ? (
                    <Space wrap>
                      {hotel.amenities.map((amenity, index) => (
                        <Tag key={index} style={{ margin: '4px' }}>
                          {amenity}
                        </Tag>
                      ))}
                    </Space>
                  ) : (
                    <Text type="secondary">暂无设施信息</Text>
                  )}
                </div>
                <Divider style={{ marginBottom: 20 }} />
                <Title level={4} style={{ marginBottom: 16 }}>优惠信息</Title>
                <div style={{ marginBottom: 20 }}>
                  {hotel.discounts && hotel.discounts.length > 0 ? (
                    <Space wrap>
                      {hotel.discounts.map((discount, index) => (
                        <Tag color="green" key={index} style={{ margin: '4px' }}>
                          {discount}
                        </Tag>
                      ))}
                    </Space>
                  ) : (
                    <Text type="secondary">暂无优惠</Text>
                  )}
                </div>
              </div>
            </Col>
          </Row>
        </Card>

        {/* 酒店描述 */}
        <Card title="酒店描述" style={{ marginBottom: 24, borderRadius: 8 }}>
          <Paragraph style={{ lineHeight: 1.8, fontSize: 16 }}>
            {hotel.description || '暂无描述信息'}
          </Paragraph>
        </Card>

        {/* 周边信息 */}
        {hotel.attractions || hotel.transportation || hotel.shoppingMalls ? (
          <Card title="周边信息" style={{ marginBottom: 24, borderRadius: 8 }}>
            <Row gutter={[24, 24]}>
              {hotel.attractions && hotel.attractions.length > 0 && (
                <Col span={24} md={8}>
                  <Title level={5} style={{ marginBottom: 16 }}>周边景点</Title>
                  <Space wrap>
                    {hotel.attractions.map((attraction, index) => (
                      <Tag key={index} style={{ margin: '4px' }}>
                        {attraction}
                      </Tag>
                    ))}
                  </Space>
                </Col>
              )}
              {hotel.transportation && hotel.transportation.length > 0 && (
                <Col span={24} md={8}>
                  <Title level={5} style={{ marginBottom: 16 }}>交通设施</Title>
                  <Space wrap>
                    {hotel.transportation.map((transport, index) => (
                      <Tag key={index} style={{ margin: '4px' }}>
                        {transport}
                      </Tag>
                    ))}
                  </Space>
                </Col>
              )}
              {hotel.shoppingMalls && hotel.shoppingMalls.length > 0 && (
                <Col span={24} md={8}>
                  <Title level={5} style={{ marginBottom: 16 }}>购物中心</Title>
                  <Space wrap>
                    {hotel.shoppingMalls.map((mall, index) => (
                      <Tag key={index} style={{ margin: '4px' }}>
                        {mall}
                      </Tag>
                    ))}
                  </Space>
                </Col>
              )}
            </Row>
          </Card>
        ) : null}

        {/* 房间类型 */}
        <Card title="房间类型" style={{ marginBottom: 24, borderRadius: 8 }}>
          {hotel.roomTypes && hotel.roomTypes.length > 0 ? (
            <Table
              dataSource={hotel.roomTypes}
              columns={roomColumns}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              size="middle"
            />
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <Text type="secondary">暂无房型信息</Text>
            </div>
          )}
        </Card>

        {/* 酒店政策 */}
        <Card title="酒店政策" style={{ marginBottom: 24, borderRadius: 8 }}>
          <Row gutter={[24, 24]}>
            <Col span={24} md={8}>
              <Title level={5} style={{ marginBottom: 12 }}>入住时间</Title>
              <Text>{hotel.checkInTime || '14:00后'}</Text>
            </Col>
            <Col span={24} md={8}>
              <Title level={5} style={{ marginBottom: 12 }}>退房时间</Title>
              <Text>{hotel.checkOutTime || '12:00前'}</Text>
            </Col>
            <Col span={24} md={8}>
              <Title level={5} style={{ marginBottom: 12 }}>取消政策</Title>
              <Text>{hotel.cancellationPolicy || '入住前24小时可免费取消'}</Text>
            </Col>
          </Row>
        </Card>
      </div>
    </div>
  );
};

export default HotelDetail;