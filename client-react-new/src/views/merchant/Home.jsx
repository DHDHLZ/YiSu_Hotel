import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Statistic, Button, Table, Tag, Space, Divider, Spin, Alert } from 'antd';
import { HomeOutlined, CalendarOutlined, DollarOutlined, EditOutlined, PlusOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getMerchantHotels } from '../../services/hotel';

const { Title, Text } = Typography;

const MerchantHome = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalHotels: 0,
    totalRooms: 0,
    todayBookings: 0,
    totalRevenue: 0
  });
  const [hotels, setHotels] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // 从API获取实际的酒店列表
    const fetchHotels = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          console.error('No token found');
          setHotels([]);
          setStats({
            totalHotels: 0,
            totalRooms: 0,
            todayBookings: 0,
            totalRevenue: 0
          });
          return;
        }
        
        console.log('Before calling getMerchantHotels');
        const hotelList = await getMerchantHotels(token);
        console.log('Fetched hotels:', hotelList);
        console.log('Hotel list length:', hotelList.length);
        
        // 处理酒店数据，匹配表格期望的格式
        const formattedHotels = hotelList.map(hotel => ({
          id: hotel.id,
          name: hotel.name.zh,
          location: hotel.address,
          rooms: 0, // 暂时设为0，实际应该从房间类型中计算
          rating: 0, // 暂时设为0，实际应该从评价中计算
          status: hotel.status
        }));
        
        setHotels(formattedHotels);
        setStats({
          totalHotels: formattedHotels.length,
          totalRooms: 0, // 暂时设为0，实际应该从房间类型中计算
          todayBookings: 0,
          totalRevenue: 0
        });
      } catch (error) {
        console.error('Failed to fetch hotels:', error);
        setHotels([]);
        setStats({
          totalHotels: 0,
          totalRooms: 0,
          todayBookings: 0,
          totalRevenue: 0
        });
        setError('获取酒店列表失败，请检查您的登录状态');
      } finally {
        setLoading(false);
      }
    };

    fetchHotels();
  }, []);

  // 订单状态标签
  const getStatusTag = (status) => {
    switch (status) {
      case 'confirmed':
        return <Tag color="green">已确认</Tag>;
      case 'pending':
        return <Tag color="orange">待确认</Tag>;
      case 'cancelled':
        return <Tag color="red">已取消</Tag>;
      case 'completed':
        return <Tag color="blue">已完成</Tag>;
      default:
        return <Tag color="default">未知</Tag>;
    }
  };

  // 酒店状态标签
  const getHotelStatusTag = (status) => {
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

  // 查看酒店详情
  const handleViewHotel = (hotelId) => {
    // 导航到酒店详情页面
    navigate(`/merchant/hotel/${hotelId}`);
  };

  // 编辑酒店
  const handleEditHotel = (hotelId) => {
    // 导航到酒店编辑页面
    navigate(`/merchant/edit/${hotelId}`);
  };

  // 删除酒店
  const handleDeleteHotel = async (hotelId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found');
        return;
      }
      
      const response = await fetch(`http://10.146.128.248:3000/api/hotels/${hotelId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (data.success) {
        // 重新获取酒店列表
        const fetchHotels = async () => {
          setLoading(true);
          try {
            const token = localStorage.getItem('token');
            if (!token) {
              console.error('No token found');
              return;
            }
            
            const hotelList = await getMerchantHotels(token);
            const formattedHotels = hotelList.map(hotel => ({
              id: hotel.id,
              name: hotel.name.zh,
              location: hotel.address,
              rooms: 0, // 暂时设为0，实际应该从房间类型中计算
              rating: 0, // 暂时设为0，实际应该从评价中计算
              status: hotel.status
            }));
            
            setHotels(formattedHotels);
            setStats({
              totalHotels: formattedHotels.length,
              totalRooms: 0,
              todayBookings: 0,
              totalRevenue: 0
            });
          } catch (error) {
            console.error('Failed to fetch hotels:', error);
          } finally {
            setLoading(false);
          }
        };
        
        fetchHotels();
      } else {
        console.error('Failed to delete hotel:', data.message);
      }
    } catch (error) {
      console.error('Error deleting hotel:', error);
    }
  };

  // 酒店表格列配置
  const hotelColumns = [
    {
      title: '酒店名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '位置',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: '房间数',
      dataIndex: 'rooms',
      key: 'rooms',
      render: (rooms) => `${rooms}间`,
    },
    {
      title: '评分',
      dataIndex: 'rating',
      key: 'rating',
      render: (rating) => `${rating}/5.0`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getHotelStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button type="primary" size="small" icon={<EyeOutlined />} onClick={() => handleViewHotel(record.id)}>
            查看
          </Button>
          <Button size="small" icon={<EditOutlined />} onClick={() => handleEditHotel(record.id)}>
            编辑
          </Button>
          <Button danger size="small" icon={<DeleteOutlined />} onClick={() => handleDeleteHotel(record.id)}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  // 订单表格列配置
  const bookingColumns = [
    {
      title: '订单编号',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: '酒店名称',
      dataIndex: 'hotelName',
      key: 'hotelName',
    },
    {
      title: '客人姓名',
      dataIndex: 'guestName',
      key: 'guestName',
    },
    {
      title: '入住日期',
      dataIndex: 'checkIn',
      key: 'checkIn',
    },
    {
      title: '退房日期',
      dataIndex: 'checkOut',
      key: 'checkOut',
    },
    {
      title: '订单金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount) => <Text strong>${amount}</Text>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getStatusTag(status),
    },
  ];

  return (
    <div style={{ padding: '20px', maxHeight: '100vh', overflowY: 'auto' }}>
      <Title level={2}>商家控制台</Title>
      
      {/* 错误提示 */}
      {error && (
        <Alert 
          message="错误"
          description={error}
          type="error"
          showIcon
          style={{ marginBottom: 24 }}
          closable
          onClose={() => setError(null)}
        />
      )}

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="我的酒店"
              value={stats.totalHotels}
              prefix={<HomeOutlined />}
              suffix="家"
            />
          </Card>
        </Col>
        <Col span={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="总房间数"
              value={stats.totalRooms}
              prefix={<HomeOutlined />}
              suffix="间"
            />
          </Card>
        </Col>
        <Col span={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="今日订单"
              value={stats.todayBookings}
              prefix={<CalendarOutlined />}
              suffix="个"
              styles={{ content: { color: '#faad14' } }}
            />
          </Card>
        </Col>
        <Col span={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="总营业额"
              value={stats.totalRevenue}
              prefix={<DollarOutlined />}
              suffix="元"
              styles={{ content: { color: '#52c41a' } }}
            />
          </Card>
        </Col>
      </Row>

      {/* 快捷操作 */}
      <Card title="快捷操作" style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]}>
          <Col span={24} sm={12} md={8} lg={6}>
            <Button type="primary" icon={<PlusOutlined />} block onClick={() => navigate('/merchant/create')}>
              添加新酒店
            </Button>
          </Col>

          <Col span={24} sm={12} md={8} lg={6}>
            <Button type="default" icon={<CalendarOutlined />} block onClick={() => navigate('/merchant/bookings')}>
              查看所有订单
            </Button>
          </Col>
        </Row>
      </Card>

      {/* 酒店列表 */}
      <Card title="我的酒店" style={{ marginBottom: 24 }}>
        <Table
          dataSource={hotels}
          columns={hotelColumns}
          rowKey="id"
          pagination={false}
        />
      </Card>

      {/* 最近订单 */}
      <Card title="最近订单">
        <Table
          dataSource={recentBookings}
          columns={bookingColumns}
          rowKey="id"
          pagination={false}
        />
      </Card>
    </div>
  );
};

export default MerchantHome;