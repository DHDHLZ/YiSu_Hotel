import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Card, Row, Col, Button, Typography, Image, Carousel, Rate, Space, Divider, Table, Tag, Alert, Spin, DatePicker, Modal, Form, message } from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined, CalendarOutlined, UserOutlined, DollarOutlined, StarOutlined, PhoneOutlined, EnvironmentOutlined, CheckCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getHotelDetail } from '../../services/hotel';
import { createOrder, checkRoomAvailability } from '../../services/order';

const { Title, Text, Paragraph } = Typography;

// 快捷标签定义
const quickTags = [
  { id: 1, name: '亲子酒店', icon: '👶' },
  { id: 2, name: '豪华酒店', icon: '👑' },
  { id: 3, name: '免费停车', icon: '🚗' },
  { id: 4, name: '靠近地铁', icon: '🚇' },
  { id: 5, name: '可携宠物', icon: '🐶' },
  { id: 6, name: '温泉酒店', icon: '♨️' },
  { id: 7, name: '海景房', icon: '🌊' },
  { id: 8, name: '会议室', icon: '🏢' }
];

const HotelDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const [bookingDates, setBookingDates] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [isAvailable, setIsAvailable] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [totalPrice, setTotalPrice] = useState(0);
  const [totalDays, setTotalDays] = useState(0);

  // 从URL参数中获取日期和酒店名称
  const [bannerHotelName, setBannerHotelName] = useState(null);
  
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');
    const hotelName = searchParams.get('hotelName');
    
    if (checkIn && checkOut) {
      setBookingDates([dayjs(checkIn), dayjs(checkOut)]);
    }
    
    if (hotelName) {
      setBannerHotelName(hotelName);
    }
  }, [location.search]);

  useEffect(() => {
    fetchHotelDetail();
  }, [id]);

  // 智能标签匹配函数
  const getMatchedTags = (hotel) => {
    if (!hotel) return [];
    
    const hotelName = hotel.name?.zh || hotel.name || '';
    const hotelAddress = hotel.address || '';
    const starRating = hotel.starRating || hotel.starLevel || 0;
    const facilities = hotel.facilities || [];
    const amenities = hotel.amenities || [];
    
    return quickTags.filter(tag => {
      switch(tag.name) {
        case '亲子酒店':
          return hotelName.includes('亲子') || hotelName.includes('family') || hotelName.includes('Family') || facilities.includes('儿童设施') || amenities.includes('儿童用品');
        case '豪华酒店':
          return hotelName.includes('豪华') || hotelName.includes('luxury') || hotelName.includes('Luxury') || starRating >= 4;
        case '免费停车':
          return hotelName.includes('免费停车') || hotelName.includes('free parking') || hotelName.includes('Free Parking') || facilities.includes('免费停车场') || amenities.includes('免费停车');
        case '靠近地铁':
          return hotelName.includes('地铁') || hotelAddress.includes('地铁') || hotelAddress.includes('地铁站');
        case '可携宠物':
          return hotelName.includes('宠物') || hotelName.includes('pet') || hotelName.includes('Pet') || facilities.includes('宠物友好') || amenities.includes('可携宠物');
        case '温泉酒店':
          return hotelName.includes('温泉') || hotelName.includes('spa') || hotelName.includes('Spa') || facilities.includes('温泉') || amenities.includes('温泉');
        case '海景房':
          return hotelName.includes('海景') || hotelName.includes('sea view') || hotelName.includes('Sea View') || hotelAddress.includes('海边') || hotelAddress.includes('海景');
        case '会议室':
          return hotelName.includes('会议') || hotelName.includes('conference') || hotelName.includes('Conference') || facilities.includes('会议室') || amenities.includes('会议室');
        default:
          return false;
      }
    });
  };

  const fetchHotelDetail = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await getHotelDetail(id, token);
      // 正确处理后端返回的数据结构
      if (response.success && response.hotel) {
        setHotel({
          ...response.hotel,
          roomTypes: response.roomTypes || [],
          discounts: response.discounts || [],
          // 确保字段名称一致
          starRating: response.hotel.starLevel || 0,
          location: response.hotel.address || '',
          phone: response.hotel.phone || '暂无电话',
          name: response.hotel.name || { zh: '未知酒店', en: 'Unknown Hotel' },
          address: response.hotel.address || '',
          city: response.hotel.city || '',
          status: response.hotel.status || 'approved',
          offlineDate: response.hotel.offlineDate || null,
          images: response.hotel.images || [],
          facilities: response.hotel.facilities || [],
          amenities: response.hotel.amenities || [],
          attractions: response.hotel.attractions || [],
          transportation: response.hotel.transportation || [],
          shoppingMalls: response.hotel.shoppingMalls || [],
          description: response.hotel.description || '',
          checkInTime: response.hotel.checkInTime || '',
          checkOutTime: response.hotel.checkOutTime || '',
          cancellationPolicy: response.hotel.cancellationPolicy || ''
        });
      } else {
        console.error('获取酒店详情失败:', response.message);
        setError(response.message || '获取酒店详情失败');
      }
    } catch (error) {
      console.error('获取酒店详情失败:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleBookNow = (roomType) => {
    setSelectedRoom(roomType);
    setBookingModalVisible(true);
  };

  // 处理日期选择
  const handleDateChange = (dates) => {
    setBookingDates(dates);
    setIsAvailable(false);
    setTotalPrice(0);
    setTotalDays(0);
  };

  // 检查房间可用性
  const handleCheckAvailability = async () => {
    if (!selectedRoom || !bookingDates || bookingDates.length < 2) {
      message.error('请选择入住和离店日期');
      return;
    }

    const checkIn = bookingDates[0].format('YYYY-MM-DD');
    const checkOut = bookingDates[1].format('YYYY-MM-DD');

    setCheckingAvailability(true);
    try {
      const response = await checkRoomAvailability(selectedRoom.id, checkIn, checkOut);
      if (response.success) {
        setIsAvailable(response.isAvailable);
        setTotalDays(response.totalDays);
        if (response.isAvailable && selectedRoom.price) {
          setTotalPrice(selectedRoom.price * response.totalDays);
        }
      } else {
        message.error('检查房间可用性失败');
      }
    } catch (error) {
      console.error('检查房间可用性失败:', error);
      message.error('检查房间可用性失败');
    } finally {
      setCheckingAvailability(false);
    }
  };

  // 处理预订
  const handleBooking = async () => {
    if (!selectedRoom || !bookingDates || bookingDates.length < 2 || !isAvailable) {
      message.error('请先检查房间可用性');
      return;
    }

    const checkIn = bookingDates[0].format('YYYY-MM-DD');
    const checkOut = bookingDates[1].format('YYYY-MM-DD');

    // 计算入住天数
    const totalDays = bookingDates[1].diff(bookingDates[0], 'day');
    // 计算总价
    const totalPrice = selectedRoom.price * totalDays;

    // 准备酒店信息
    const hotelInfo = {
      id: hotel.id,
      name: hotel.name || { zh: '未知酒店', en: 'Unknown Hotel' },
      address: hotel.address || '未知地址',
      city: hotel.city || hotel.address?.split('市')[0] || '未知城市'
    };

    // 准备房型信息
    const roomTypeInfo = {
      id: selectedRoom.id,
      name: selectedRoom.name || '未知房型',
      price: selectedRoom.price || 0
    };

    setBookingLoading(true);
    try {
      const response = await createOrder({
        hotelId: hotel.id,
        roomTypeId: selectedRoom.id,
        checkIn,
        checkOut,
        hotel: hotelInfo,
        roomType: roomTypeInfo,
        totalPrice: totalPrice
      });
      if (response.success) {
        message.success('预订成功！请等待商家确认');
        setBookingModalVisible(false);
        // 跳转到订单列表页
        setTimeout(() => {
          navigate('/customer/orders');
        }, 1000);
      } else {
        message.error(response.message || '预订失败');
      }
    } catch (error) {
      console.error('预订失败:', error);
      message.error('预订失败');
    } finally {
      setBookingLoading(false);
    }
  };

  // 处理查看房型详情
  const handleViewDetail = (roomType) => {
    navigate(`/customer/room-type/${roomType.id}`);
  };

  // 房间类型表格列配置
  const roomColumns = [
    {
      title: '房型',
      dataIndex: 'name',
      key: 'name',
      render: (name) => name || '暂无名称',
      width: 150,
    },
    {
      title: '现价',
      dataIndex: 'price',
      key: 'price',
      render: (price) => <Text strong style={{ color: '#ff4d4f' }}>${price || 0}/晚</Text>,
      width: 120,
    },
    {
      title: '操作',
      key: 'action',
      render: (_, roomType) => (
        <Space size="small">
          <Button size="small" onClick={() => handleViewDetail(roomType)}>
            查看详情
          </Button>
          <Button type="primary" size="small" onClick={() => handleBookNow(roomType)}>
            立即预订
          </Button>
        </Space>
      ),
      width: 180,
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

  if (error) {
    // 检查是否是酒店审核中的提示，显示为警告而不是错误
    const isReviewing = error.includes('审核中') || error.includes('pending');
    return (
      <div style={{ padding: '40px 20px', textAlign: 'center' }}>
        <Alert 
          title={error} 
          type={isReviewing ? "warning" : "error"} 
          showIcon
        />
        <Button type="primary" onClick={handleBack} style={{ marginTop: 16 }}>
          返回
        </Button>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="error-container">
        <Alert title="酒店信息不存在" type="error" />
        <Button type="primary" onClick={handleBack} className="back-button">
          返回
        </Button>
      </div>
    );
  }

  // 检查酒店是否已下线
  const isHotelOffline = hotel.status === 'offline' || (hotel.offlineDate && new Date(hotel.offlineDate) <= new Date());

  return (
    <div className="app-container">
      {/* 顶部导航栏 */}
      <div className="header-bar">
        <div className="header-content">
          <Button icon={<ArrowLeftOutlined />} onClick={handleBack} className="back-button">
            返回
          </Button>
          <Title level={4} className="page-title">{bannerHotelName || hotel.name?.zh || hotel.name || '酒店详情'}</Title>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="main-content">
        {/* 酒店基本信息 */}
        <Card className="hotel-info-card animate-fade-in">
          <Row gutter={[24, 24]}>
            <Col span={24} lg={16}>
              <div className="hotel-image-carousel">
                <Carousel 
                  autoplay 
                  className="carousel"
                  dotPlacement="bottom"
                  dots={true}
                  arrows={true}
                  prevArrow={<Button type="text" className="carousel-arrow prev" icon={<ArrowLeftOutlined />} />}
                  nextArrow={<Button type="text" className="carousel-arrow next" icon={<ArrowRightOutlined />} />}
                >
                  {Array.isArray(hotel.images) && hotel.images.length > 0 ? (
                    hotel.images.map((image, index) => (
                      <div key={index} className="carousel-item">
                        <Image.PreviewGroup>
                          <Image
                            width="100%"
                            height={500}
                            src={image}
                            alt={`${bannerHotelName || hotel.name?.zh || hotel.name} - 图片 ${index + 1}`}
                            className="hotel-image"
                          />
                        </Image.PreviewGroup>
                        {/* 酒店名称叠加层 */}
                        <div className="hotel-name-overlay">
                          <Typography.Title level={4} className="overlay-title">
                            {bannerHotelName || hotel.name?.zh || hotel.name || '酒店名称'}
                          </Typography.Title>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="carousel-item">
                      <Image
                        width="100%"
                        height={500}
                        src="https://via.placeholder.com/1200x500?text=暂无图片"
                        alt={hotel.name?.zh || hotel.name || '酒店'}
                        className="hotel-image-placeholder"
                      />
                      {/* 酒店名称叠加层 */}
                      <div className="hotel-name-overlay">
                        <Typography.Title level={4} className="overlay-title">
                          {bannerHotelName || hotel.name?.zh || hotel.name || '酒店名称'}
                        </Typography.Title>
                      </div>
                    </div>
                  )}
                </Carousel>
              </div>
            </Col>
            <Col span={24} lg={8}>
              <div className="hotel-info-side">
                <Title level={3} className="hotel-title">{bannerHotelName || hotel.name?.zh || hotel.name || '酒店名称'}</Title>
                <Space className="hotel-rating">
                  <Rate disabled value={hotel.starRating || 0} />
                  <Text>{hotel.starRating || 0}星级</Text>
                </Space>
                {/* 酒店标签 */}
                <div className="hotel-tags">
                  <Space wrap>
                    {hotel.tags && Array.isArray(hotel.tags) && hotel.tags.length > 0 ? (
                      hotel.tags.map((tagName, index) => {
                        const tag = quickTags.find(t => t.name === tagName);
                        return (
                          <Tag key={index} className="hotel-tag">
                            {tag && tag.icon && <span className="tag-icon">{tag.icon}</span>}
                            {tagName}
                          </Tag>
                        );
                      })
                    ) : (
                      <Text type="secondary">暂无标签</Text>
                    )}
                  </Space>
                </div>
                <div className="hotel-details">
                  <Paragraph className="hotel-detail-item">
                    <EnvironmentOutlined className="detail-icon" /> 
                    {hotel.location || hotel.address || '暂无地址'}
                  </Paragraph>
                  <Paragraph className="hotel-detail-item">
                    <PhoneOutlined className="detail-icon" /> 
                    {hotel.phone || '暂无电话'}
                  </Paragraph>
                  <Paragraph className="hotel-detail-item">
                    <CalendarOutlined className="detail-icon" /> 
                    开业时间: {hotel.openingDate || '暂无信息'}
                  </Paragraph>
                </div>

                <Divider className="info-divider" />
                <Title level={4} className="section-title">优惠信息</Title>
                <div className="hotel-discounts">
                  {Array.isArray(hotel.discounts) && hotel.discounts.length > 0 ? (
                    <Space wrap>
                      {hotel.discounts.map((discount, index) => (
                        <Tag key={index} className="discount-tag">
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
        <Card title="酒店描述" className="hotel-description-card animate-fade-in">
          <Paragraph className="hotel-description">
            {hotel.description || '暂无描述信息'}
          </Paragraph>
        </Card>

        {/* 周边信息 */}
        {Array.isArray(hotel.attractions) || Array.isArray(hotel.transportation) || Array.isArray(hotel.shoppingMalls) ? (
          <Card title="周边信息" className="hotel-surroundings-card animate-fade-in">
            <Row gutter={[24, 24]}>
              {Array.isArray(hotel.attractions) && hotel.attractions.length > 0 && (
                <Col span={24} md={8} className="surrounding-section">
                  <Title level={5} className="section-subtitle">周边景点</Title>
                  <Space wrap>
                    {hotel.attractions.map((attraction, index) => (
                      <Tag key={index} className="surrounding-tag">
                        {attraction}
                      </Tag>
                    ))}
                  </Space>
                </Col>
              )}
              {Array.isArray(hotel.transportation) && hotel.transportation.length > 0 && (
                <Col span={24} md={8} className="surrounding-section">
                  <Title level={5} className="section-subtitle">交通设施</Title>
                  <Space wrap>
                    {hotel.transportation.map((transport, index) => (
                      <Tag key={index} className="surrounding-tag">
                        {transport}
                      </Tag>
                    ))}
                  </Space>
                </Col>
              )}
              {Array.isArray(hotel.shoppingMalls) && hotel.shoppingMalls.length > 0 && (
                <Col span={24} md={8} className="surrounding-section">
                  <Title level={5} className="section-subtitle">购物中心</Title>
                  <Space wrap>
                    {hotel.shoppingMalls.map((mall, index) => (
                      <Tag key={index} className="surrounding-tag">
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
        <Card title="房间类型" className="hotel-rooms-card animate-fade-in">
          {isHotelOffline ? (
            <div className="offline-hotel">
              <Alert
                title="酒店已下线"
                description="该酒店目前处于下线状态，暂时无法预订"
                type="warning"
                showIcon
                className="offline-alert"
              />
              <Button type="primary" onClick={handleBack} className="back-button">
                返回酒店列表
              </Button>
            </div>
          ) : hotel.roomTypes && hotel.roomTypes.length > 0 ? (
            <Table
              dataSource={hotel.roomTypes}
              columns={roomColumns}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              size="middle"
              className="rooms-table"
            />
          ) : (
            <div className="no-rooms">
              <Text type="secondary">暂无房型信息</Text>
            </div>
          )}
        </Card>

        {/* 酒店政策 */}
        <Card title="酒店政策" className="hotel-policy-card animate-fade-in">
          <Row gutter={[24, 24]}>
            <Col span={24} md={8} className="policy-item">
              <Title level={5} className="policy-title">入住时间</Title>
              <Text className="policy-text">{hotel.checkInTime || '14:00后'}</Text>
            </Col>
            <Col span={24} md={8} className="policy-item">
              <Title level={5} className="policy-title">退房时间</Title>
              <Text className="policy-text">{hotel.checkOutTime || '12:00前'}</Text>
            </Col>
            <Col span={24} md={8} className="policy-item">
              <Title level={5} className="policy-title">取消政策</Title>
              <Text className="policy-text">{hotel.cancellationPolicy || '入住前24小时可免费取消'}</Text>
            </Col>
          </Row>
        </Card>
      </div>

      {/* 预订模态框 */}
      <Modal
        title="预订房间"
        open={bookingModalVisible}
        onCancel={() => setBookingModalVisible(false)}
        footer={null}
        width={500}
        destroyOnHidden
        className="booking-modal"
      >
        <Form layout="vertical">
          <Form.Item label="选择日期">
            <DatePicker.RangePicker
              style={{ width: '100%' }}
              value={bookingDates}
              onChange={handleDateChange}
              disabledDate={(current) => {
                return current && current < dayjs().startOf('day');
              }}
              format="YYYY-MM-DD"
              placeholder={['入住日期', '离店日期']}
              className="date-picker"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              block
              loading={checkingAvailability}
              onClick={handleCheckAvailability}
              disabled={!bookingDates || bookingDates.length < 2}
              className="check-availability-button animate-hover"
            >
              检查房间可用性
            </Button>
          </Form.Item>

          {isAvailable && (
            <div className="availability-success">
              <Space>
                <CheckCircleOutlined className="success-icon" />
                <Text className="success-text">房间可用</Text>
              </Space>
              <div className="availability-details">
                <Text>入住日期: {bookingDates[0].format('YYYY-MM-DD')}</Text>
                <br />
                <Text>离店日期: {bookingDates[1].format('YYYY-MM-DD')}</Text>
                <br />
                <Text>总天数: {totalDays} 天</Text>
                <br />
                <Text strong className="total-price">总价格: ${totalPrice}</Text>
              </div>
            </div>
          )}

          {!isAvailable && totalDays > 0 && (
            <div className="availability-error">
              <Space>
                <ExclamationCircleOutlined className="error-icon" />
                <Text className="error-text">房间不可用</Text>
              </Space>
              <div className="availability-details">
                <Text>所选日期内房间已被预订，请选择其他日期</Text>
              </div>
            </div>
          )}

          <Form.Item>
            <Button
              type="primary"
              block
              loading={bookingLoading}
              onClick={handleBooking}
              disabled={!isAvailable || !bookingDates || bookingDates.length < 2}
              className="confirm-booking-button animate-hover"
            >
              确认预订
            </Button>
          </Form.Item>

          <Form.Item>
            <Button
              block
              onClick={() => setBookingModalVisible(false)}
              disabled={bookingLoading}
              className="cancel-button animate-hover"
            >
              取消
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default HotelDetail;