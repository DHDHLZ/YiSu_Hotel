import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Tag, Button, Space, Typography, Divider, Spin, Alert, Modal, Form, DatePicker, message } from 'antd';
import { ArrowLeftOutlined, CheckCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { getRoomTypeDetail } from '../../services/roomType';
import { createOrder } from '../../services/order';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const RoomTypeDetail = () => {
  const { roomTypeId } = useParams();
  const navigate = useNavigate();
  const [roomType, setRoomType] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // 预订相关状态
  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const [bookingDates, setBookingDates] = useState([]);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [isAvailable, setIsAvailable] = useState(false);
  const [totalDays, setTotalDays] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [hotel, setHotel] = useState(null);

  useEffect(() => {
    const fetchRoomTypeDetail = async () => {
      try {
        setLoading(true);
        const data = await getRoomTypeDetail(roomTypeId);
        setRoomType(data);
        if (data.hotel) {
          setHotel(data.hotel);
        }
        setError(null);
      } catch (err) {
        setError('获取房型详情失败');
        console.error('获取房型详情失败:', err);
      } finally {
        setLoading(false);
      }
    };

    if (roomTypeId) {
      fetchRoomTypeDetail();
    }
  }, [roomTypeId]);

  const handleBack = () => {
    navigate(-1);
  };

  // 打开预订模态框
  const handleBookNow = () => {
    setBookingModalVisible(true);
  };

  // 处理日期选择
  const handleDateChange = (dates) => {
    setBookingDates(dates);
    if (dates && dates.length === 2) {
      const days = dates[1].diff(dates[0], 'day');
      setTotalDays(days);
      setTotalPrice(days * roomType.price);
      setIsAvailable(false);
    } else {
      setTotalDays(0);
      setTotalPrice(0);
      setIsAvailable(false);
    }
  };

  // 检查房间可用性
  const handleCheckAvailability = async () => {
    if (!bookingDates || bookingDates.length < 2) {
      message.error('请选择入住和离店日期');
      return;
    }

    setCheckingAvailability(true);
    try {
      // 这里应该调用API检查房间可用性
      // 暂时模拟检查成功
      setTimeout(() => {
        setIsAvailable(true);
        setCheckingAvailability(false);
      }, 1000);
    } catch (error) {
      console.error('检查房间可用性失败:', error);
      message.error('检查房间可用性失败');
      setCheckingAvailability(false);
    }
  };

  // 处理预订
  const handleBooking = async () => {
    if (!roomType || !hotel || !bookingDates || bookingDates.length < 2 || !isAvailable) {
      message.error('请先检查房间可用性');
      return;
    }

    const checkIn = bookingDates[0].format('YYYY-MM-DD');
    const checkOut = bookingDates[1].format('YYYY-MM-DD');

    // 准备酒店信息
    const hotelInfo = {
      id: hotel.id,
      name: hotel.name || { zh: '未知酒店', en: 'Unknown Hotel' },
      address: hotel.address || '未知地址',
      city: hotel.city || hotel.address?.split('市')[0] || '未知城市'
    };

    // 准备房型信息
    const roomTypeInfo = {
      id: roomType.id,
      name: roomType.name || '未知房型',
      price: roomType.price || 0
    };

    setBookingLoading(true);
    try {
      const response = await createOrder({
        hotelId: hotel.id,
        roomTypeId: roomType.id,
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

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
        <Text className="loading-text">加载中...</Text>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <Alert message={error} type="error" />
        <Button type="primary" onClick={handleBack} className="back-button">
          <ArrowLeftOutlined /> 返回
        </Button>
      </div>
    );
  }

  if (!roomType) {
    return (
      <div className="error-container">
        <Alert message="房型不存在" type="warning" />
        <Button type="primary" onClick={handleBack} className="back-button">
          <ArrowLeftOutlined /> 返回
        </Button>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* 顶部导航栏 */}
      <div className="header-bar">
        <div className="header-content">
          <Button icon={<ArrowLeftOutlined />} onClick={handleBack} className="back-button">
            返回酒店详情
          </Button>
          <Title level={4} className="page-title">{roomType.name}</Title>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="main-content">
        <Card className="room-type-card animate-fade-in">
          <div className="room-type-header">
            <Title level={3} className="room-type-title">{roomType.name}</Title>
            <div className="room-type-price">
              <Text strong className="current-price">¥{roomType.price}/晚</Text>
              {roomType.originalPrice > roomType.price && (
                <Text className="original-price">¥{roomType.originalPrice}/晚</Text>
              )}
            </div>
          </div>

          <Descriptions column={1} bordered className="room-type-descriptions">
            <Descriptions.Item label="房型简介">
              {roomType.description || '暂无简介'}
            </Descriptions.Item>
            <Descriptions.Item label="房间数量">
              {roomType.roomCount || 0} 间
            </Descriptions.Item>
            <Descriptions.Item label="房间设施">
              {roomType.facilities && roomType.facilities.length > 0 ? (
                <Space wrap>
                  {roomType.facilities.map((facility, index) => (
                    <Tag key={index} className="facility-tag">
                      {facility}
                    </Tag>
                  ))}
                </Space>
              ) : (
                '暂无设施信息'
              )}
            </Descriptions.Item>
          </Descriptions>

          <Divider titlePlacement="left" className="facilities-divider">设施详情</Divider>
          <div className="facilities-detail">
            {roomType.facilities && roomType.facilities.length > 0 ? (
              <div className="facilities-list">
                {roomType.facilities.map((facility, index) => (
                  <div key={index} className="facility-item">
                    <Text className="facility-text">{index + 1}. {facility}</Text>
                  </div>
                ))}
              </div>
            ) : (
              <Text type="secondary" className="no-facilities">该房型暂无设施信息</Text>
            )}
          </div>

          <div className="room-type-actions">
            <Button type="primary" onClick={handleBookNow} className="book-now-button animate-hover">
              立即预订
            </Button>
          </div>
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
                <Text strong className="total-price">总价格: ¥{totalPrice}</Text>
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

export default RoomTypeDetail;