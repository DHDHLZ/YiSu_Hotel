import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Statistic, Button, Table, Tag, Space, Divider, Spin, Alert, Modal, Descriptions, DatePicker, Form, Input, message } from 'antd';
import { HomeOutlined, CalendarOutlined, DollarOutlined, EditOutlined, PlusOutlined, DeleteOutlined, EyeOutlined, LogoutOutlined, InfoCircleOutlined, DownCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getMerchantHotels } from '../../services/hotel';
import { getMerchantOrderStats } from '../../services/order';
import { useUser } from '../../context/UserContext';
import API_BASE_URL from '../../config/api';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const MerchantHome = () => {
  const navigate = useNavigate();
  const { user, logout } = useUser();
  const [stats, setStats] = useState({
    totalHotels: 0,
    totalRooms: 0,
    todayBookings: 0,
    totalRevenue: 0
  });

  // 处理登出
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  const [hotels, setHotels] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [rejectReasonModalVisible, setRejectReasonModalVisible] = useState(false);
  const [currentHotel, setCurrentHotel] = useState(null);
  const [offlineModalVisible, setOfflineModalVisible] = useState(false);
  const [offlineHotelId, setOfflineHotelId] = useState(null);
  
  // 恢复营业相关状态
  const [restoreModalVisible, setRestoreModalVisible] = useState(false);
  const [restoreHotelId, setRestoreHotelId] = useState(null);
  const [cancelOfflineModalVisible, setCancelOfflineModalVisible] = useState(false);
  const [cancelOfflineHotelId, setCancelOfflineHotelId] = useState(null);

  useEffect(() => {
    // 从API获取实际的酒店列表和统计数据
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setHotels([]);
          setStats({
            totalHotels: 0,
            totalRooms: 0,
            todayBookings: 0,
            totalRevenue: 0
          });
          return;
        }
        
        // 并行获取酒店列表和订单统计
        const [hotelList, orderStatsResult] = await Promise.all([
          getMerchantHotels(token),
          getMerchantOrderStats()
        ]);
        
        // 处理酒店数据，匹配表格期望的格式
        const formattedHotels = hotelList.map(hotel => {
          // 计算该酒店的房间总数
          const totalRooms = hotel.roomTypes?.reduce((sum, roomType) => sum + (roomType.roomCount || 0), 0) || 0;
          return {
            id: hotel.id,
            name: hotel.name.zh,
            location: hotel.address,
            rooms: totalRooms,
            rating: 0, // 暂时设为0，实际应该从评价中计算
            status: hotel.status,
            rejectReason: hotel.rejectReason,
            rejector: hotel.rejector
          };
        });
        
        // 计算所有酒店的总房间数
        const totalRooms = formattedHotels.reduce((sum, hotel) => sum + hotel.rooms, 0);
        
        // 处理订单统计数据
        const todayBookings = orderStatsResult.success ? orderStatsResult.stats.todayBookings : 0;
        const totalRevenue = orderStatsResult.success ? orderStatsResult.stats.totalRevenue : 0;
        
        setHotels(formattedHotels);
        setStats({
          totalHotels: formattedHotels.length,
          totalRooms: totalRooms,
          todayBookings: todayBookings,
          totalRevenue: totalRevenue
        });
      } catch (error) {
        setHotels([]);
        setStats({
          totalHotels: 0,
          totalRooms: 0,
          todayBookings: 0,
          totalRevenue: 0
        });
        setError('获取数据失败，请检查您的登录状态');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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
  const handleDeleteHotel = (hotelId) => {
    // 显示确认弹窗
    Modal.confirm({
      title: '确认删除',
      content: '您确定要删除这家酒店吗？删除后将无法恢复。',
      okText: '确认删除',
      cancelText: '取消',
      okType: 'danger',
      onOk: async () => {
        try {
          const token = localStorage.getItem('token');
          if (!token) {
            message.error('请先登录');
            return;
          }
          
          const response = await fetch(`${API_BASE_URL}/hotels/delete/${hotelId}`, {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          
          const data = await response.json();
          if (data.success) {
            message.success('酒店删除成功');
            // 重新获取酒店列表
            const fetchHotels = async () => {
              setLoading(true);
              try {
                const token = localStorage.getItem('token');
                if (!token) {
                  message.error('请先登录');
                  return;
                }
                
                const hotelList = await getMerchantHotels(token);
                const formattedHotels = hotelList.map(hotel => {
                  // 计算该酒店的房间总数
                  const totalRooms = hotel.roomTypes?.reduce((sum, roomType) => sum + (roomType.roomCount || 0), 0) || 0;
                  return {
                    id: hotel.id,
                    name: hotel.name.zh,
                    location: hotel.address,
                    rooms: totalRooms,
                    rating: 0, // 暂时设为0，实际应该从评价中计算
                    status: hotel.status,
                    rejectReason: hotel.rejectReason,
                    rejector: hotel.rejector
                  };
                });
                
                // 计算所有酒店的总房间数
                const totalRooms = formattedHotels.reduce((sum, hotel) => sum + hotel.rooms, 0);
                
                setHotels(formattedHotels);
                setStats({
                  totalHotels: formattedHotels.length,
                  totalRooms: totalRooms,
                  todayBookings: 0,
                  totalRevenue: 0
                });
              } catch (error) {
                message.error('获取酒店列表失败');
              } finally {
                setLoading(false);
              }
            };
            
            fetchHotels();
          } else {
            message.error('删除失败: ' + data.message);
          }
        } catch (error) {
          message.error('删除失败，请重试');
        }
      }
    });
  };

  // 查看拒绝理由
  const handleViewRejectReason = (hotel) => {
    setCurrentHotel(hotel);
    setRejectReasonModalVisible(true);
  };

  // 打开下线弹窗
  const handleOpenOfflineModal = (hotelId) => {
    setOfflineHotelId(hotelId);
    setOfflineModalVisible(true);
  };

  // 处理下线提交
  const handleOfflineSubmit = async (values) => {
    if (offlineHotelId) {
      await offlineHotel(offlineHotelId, values.offlineDate.format('YYYY-MM-DD'));
      setOfflineModalVisible(false);
    }
  };

  // 实际的下线函数
  const offlineHotel = async (hotelId, offlineDate) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        message.error('请先登录');
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/hotels/${hotelId}/offline`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ offlineDate })
      });
      
      const data = await response.json();
      if (data.success) {
        message.success('酒店下线成功');
        // 重新获取酒店列表
        await fetchUpdatedHotels();
      } else {
        message.error('酒店下线失败: ' + data.message);
      }
    } catch (error) {
      message.error('酒店下线失败，请重试');
    }
  };
  
  // 立即恢复营业
  const onlineHotel = async (hotelId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        message.error('请先登录');
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/hotels/${hotelId}/online`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (data.success) {
        message.success('酒店恢复营业成功');
        // 重新获取酒店列表
        await fetchUpdatedHotels();
      } else {
        message.error('酒店恢复营业失败: ' + data.message);
      }
    } catch (error) {
      message.error('酒店恢复营业失败，请重试');
    }
  };
  
  // 打开恢复日期弹窗
  const handleOpenRestoreModal = (hotelId) => {
    setRestoreHotelId(hotelId);
    setRestoreModalVisible(true);
  };
  
  // 处理恢复日期提交
  const handleRestoreSubmit = async (values) => {
    if (restoreHotelId) {
      await setRestoreDate(restoreHotelId, values.restoreDate.format('YYYY-MM-DD'));
      setRestoreModalVisible(false);
    }
  };
  
  // 设置恢复日期
  const setRestoreDate = async (hotelId, restoreDate) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        message.error('请先登录');
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/hotels/${hotelId}/set-restore-date`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ restoreDate })
      });
      
      const data = await response.json();
      if (data.success) {
        message.success('恢复日期设置成功');
        // 重新获取酒店列表
        await fetchUpdatedHotels();
      } else {
        message.error('恢复日期设置失败: ' + data.message);
      }
    } catch (error) {
      message.error('恢复日期设置失败，请重试');
    }
  };
  
  // 打开取消下线弹窗
  const handleOpenCancelOfflineModal = (hotelId) => {
    setCancelOfflineHotelId(hotelId);
    setCancelOfflineModalVisible(true);
  };
  
  // 处理取消下线
  const handleCancelOffline = async () => {
    if (cancelOfflineHotelId) {
      await cancelHotelOffline(cancelOfflineHotelId);
      setCancelOfflineModalVisible(false);
    }
  };
  
  // 取消下线
  const cancelHotelOffline = async (hotelId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        message.error('请先登录');
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/hotels/${hotelId}/cancel-offline`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (data.success) {
        message.success('取消下线成功');
        // 重新获取酒店列表
        await fetchUpdatedHotels();
      } else {
        message.error('取消下线失败: ' + data.message);
      }
    } catch (error) {
      message.error('取消下线失败，请重试');
    }
  };
  
  // 重新获取酒店列表和统计数据
  const fetchUpdatedHotels = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        message.error('请先登录');
        return;
      }
      
      // 并行获取酒店列表和订单统计
      const [hotelList, orderStatsResult] = await Promise.all([
        getMerchantHotels(token),
        getMerchantOrderStats()
      ]);
      
      const formattedHotels = hotelList.map(hotel => {
        // 计算该酒店的房间总数
        const totalRooms = hotel.roomTypes?.reduce((sum, roomType) => sum + (roomType.roomCount || 0), 0) || 0;
        return {
          id: hotel.id,
          name: hotel.name.zh,
          location: hotel.address,
          rooms: totalRooms,
          rating: 0, // 暂时设为0，实际应该从评价中计算
          status: hotel.status,
          rejectReason: hotel.rejectReason,
          rejector: hotel.rejector,
          offlineDate: hotel.offlineDate,
          restoreDate: hotel.restoreDate
        };
      });
      
      // 计算所有酒店的总房间数
      const totalRooms = formattedHotels.reduce((sum, hotel) => sum + hotel.rooms, 0);
      
      // 处理订单统计数据
      const todayBookings = orderStatsResult.success ? orderStatsResult.stats.todayBookings : 0;
      const totalRevenue = orderStatsResult.success ? orderStatsResult.stats.totalRevenue : 0;
      
      setHotels(formattedHotels);
      setStats({
        totalHotels: formattedHotels.length,
        totalRooms: totalRooms,
        todayBookings: todayBookings,
        totalRevenue: totalRevenue
      });
    } catch (error) {
      message.error('获取数据失败');
    } finally {
      setLoading(false);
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
          {record.status === 'rejected' && (
            <Button size="small" icon={<InfoCircleOutlined />} onClick={() => handleViewRejectReason(record)}>
              查看拒绝理由
            </Button>
          )}
          {(record.status === 'approved' || record.status === 'pending') && (
            <Button size="small" icon={<DownCircleOutlined />} onClick={() => handleOpenOfflineModal(record.id)}>
              {record.offlineDate ? '修改下线日' : '下线'}
            </Button>
          )}
          {record.status === 'approved' && record.offlineDate && (
            <Button size="small" icon={<InfoCircleOutlined />} onClick={() => handleOpenCancelOfflineModal(record.id)}>
              取消下线
            </Button>
          )}
          {record.status === 'offline' && (
            <>
              <Button type="primary" size="small" onClick={() => onlineHotel(record.id)}>
                立即恢复
              </Button>
              <Button size="small" icon={<CalendarOutlined />} onClick={() => handleOpenRestoreModal(record.id)}>
                设置恢复日期
              </Button>
            </>
          )}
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

  // 下线弹窗的Form组件
  const OfflineForm = () => {
    const [form] = Form.useForm();
    
    // 当弹窗打开时，设置表单初始值
    useEffect(() => {
      if (offlineModalVisible && offlineHotelId) {
        form.resetFields();
        // 查找当前酒店
        const currentHotel = hotels.find(hotel => hotel.id === offlineHotelId);
        
        // 如果酒店已经设置了下线日期，使用当前下线日期；否则默认选择明天
        if (currentHotel && currentHotel.offlineDate) {
          form.setFieldsValue({ offlineDate: dayjs(currentHotel.offlineDate) });
        } else {
          // 默认选择明天作为下线日期
          form.setFieldsValue({ offlineDate: dayjs().add(1, 'day') });
        }
      }
    }, [offlineModalVisible, offlineHotelId, hotels, form]);
    
    const handleSubmit = async (values) => {
      if (offlineHotelId) {
        await offlineHotel(offlineHotelId, values.offlineDate.format('YYYY-MM-DD'));
        setOfflineModalVisible(false);
      }
    };
    
    return (
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        <Form.Item
          name="offlineDate"
          label="下线日期"
          rules={[{ required: true, message: '请选择下线日期' }]}
        >
          <DatePicker
            style={{ width: '100%' }}
            disabledDate={(current) => current && current < dayjs().startOf('day')}
            placeholder="请选择下线日期"
          />
        </Form.Item>
        <Form.Item>
          <Space style={{ width: '100%', justifyContent: 'space-between' }} orientation="horizontal">
            <Button onClick={() => setOfflineModalVisible(false)}>
              取消
            </Button>
            <Button type="primary" htmlType="submit">
              确认下线
            </Button>
          </Space>
        </Form.Item>
      </Form>
    );
  };

  // 恢复日期弹窗的Form组件
  const RestoreForm = () => {
    const [form] = Form.useForm();
    
    // 当弹窗打开时，设置表单初始值
    useEffect(() => {
      if (restoreModalVisible) {
        form.resetFields();
        // 默认选择明天作为恢复日期
        form.setFieldsValue({ restoreDate: dayjs().add(1, 'day') });
      }
    }, [restoreModalVisible, form]);
    
    const handleSubmit = async (values) => {
      if (restoreHotelId) {
        await setRestoreDate(restoreHotelId, values.restoreDate.format('YYYY-MM-DD'));
        setRestoreModalVisible(false);
      }
    };
    
    return (
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        <Form.Item
          name="restoreDate"
          label="恢复日期"
          rules={[{ required: true, message: '请选择恢复日期' }]}
        >
          <DatePicker
            style={{ width: '100%' }}
            disabledDate={(current) => current && current < dayjs().startOf('day')}
            placeholder="请选择恢复日期"
          />
        </Form.Item>
        <Form.Item>
          <Space style={{ width: '100%', justifyContent: 'space-between' }} orientation="horizontal">
            <Button onClick={() => setRestoreModalVisible(false)}>
              取消
            </Button>
            <Button type="primary" htmlType="submit">
              确认设置
            </Button>
          </Space>
        </Form.Item>
      </Form>
    );
  };

  return (
    <div className="app-container merchant-home">
      <div className="merchant-header">
        <Title level={2} className="merchant-title">商家控制台</Title>
        <Space size="middle" className="merchant-user-info">
          <Text className="user-greeting">你好，{user?.username}</Text>
          <Button danger icon={<LogoutOutlined />} onClick={handleLogout} className="logout-button">
            登出
          </Button>
        </Space>
      </div>
      
      {/* 错误提示 */}
      {error && (
        <Alert 
          title="错误"
          description={error}
          type="error"
          showIcon
          className="error-alert"
          closable
          onClose={() => setError(null)}
        />
      )}

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} className="stats-row">
        <Col span={24} sm={12} md={6}>
          <Card className="stat-card animate-fade-in">
            <Statistic
              title="我的酒店"
              value={stats.totalHotels}
              prefix={<HomeOutlined />}
              suffix="家"
            />
          </Card>
        </Col>
        <Col span={24} sm={12} md={6}>
          <Card className="stat-card animate-fade-in">
            <Statistic
              title="总房间数"
              value={stats.totalRooms}
              prefix={<HomeOutlined />}
              suffix="间"
            />
          </Card>
        </Col>
        <Col span={24} sm={12} md={6}>
          <Card className="stat-card animate-fade-in">
            <Statistic
              title="今日订单"
              value={stats.todayBookings}
              prefix={<CalendarOutlined />}
              suffix="个"
              className="stat-warning"
            />
          </Card>
        </Col>
        <Col span={24} sm={12} md={6}>
          <Card className="stat-card animate-fade-in">
            <Statistic
              title="总营业额"
              value={stats.totalRevenue}
              prefix={<DollarOutlined />}
              suffix="元"
              className="stat-success"
            />
          </Card>
        </Col>
      </Row>

      {/* 快捷操作 */}
      <Card title="快捷操作" className="quick-actions-card animate-fade-in">
        <Row gutter={[16, 16]}>
          <Col span={24} sm={12} md={8} lg={6}>
            <Button type="primary" icon={<PlusOutlined />} block onClick={() => navigate('/merchant/create')} className="action-button">
              添加新酒店
            </Button>
          </Col>

          <Col span={24} sm={12} md={8} lg={6}>
            <Button type="default" icon={<CalendarOutlined />} block onClick={() => navigate('/merchant/bookings')} className="action-button">
              查看所有订单
            </Button>
          </Col>
        </Row>
      </Card>

      {/* 酒店列表 */}
      <Card title="我的酒店" className="hotels-list-card animate-fade-in">
        <Table
          dataSource={hotels}
          columns={hotelColumns}
          rowKey="id"
          pagination={false}
          className="merchant-hotels-table"
        />
      </Card>

      {/* 最近订单 */}
      <Card title="最近订单" className="recent-bookings-card animate-fade-in">
        <Table
          dataSource={recentBookings}
          columns={bookingColumns}
          rowKey="id"
          pagination={false}
          className="merchant-bookings-table"
        />
      </Card>

      {/* 拒绝理由显示弹窗 */}
      <Modal
        title="酒店申请被拒绝理由"
        open={rejectReasonModalVisible}
        onCancel={() => setRejectReasonModalVisible(false)}
        footer={[
          <Button key="ok" type="primary" onClick={() => setRejectReasonModalVisible(false)}>
            我知道了
          </Button>
        ]}
        className="merchant-modal"
      >
        {currentHotel && (
          <div>
            <Descriptions bordered column={2} className="reject-reason-descriptions">
              <Descriptions.Item label="酒店名称">{currentHotel.name}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color="red">已拒绝</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="拒绝理由">
                <Text>{currentHotel.rejectReason || '无'}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="拒绝人">
                <Text>{currentHotel.rejector?.username || '无'}</Text>
              </Descriptions.Item>
            </Descriptions>
            <div className="modal-tip">
              <Text strong>温馨提示：</Text>
              <Text>
                您可以编辑该酒店的信息并重新提交申请。修改后请确保所有信息真实有效，符合平台要求。
              </Text>
            </div>
          </div>
        )}
      </Modal>

      {/* 酒店下线弹窗 */}
      <Modal
        title="酒店下线设置"
        open={offlineModalVisible}
        onCancel={() => setOfflineModalVisible(false)}
        footer={null}
        className="merchant-modal"
      >
        <OfflineForm />
        <div className="modal-tip">
          <Text strong>温馨提示：</Text>
          <Text>
            酒店将在选定日期当天开始下线，下线后将无法被客户搜索和预订，但酒店数据不会被删除。
          </Text>
        </div>
      </Modal>
      
      {/* 设置恢复日期弹窗 */}
      <Modal
        title="设置恢复营业日期"
        open={restoreModalVisible}
        onCancel={() => setRestoreModalVisible(false)}
        footer={null}
        className="merchant-modal"
      >
        <RestoreForm />
        <div className="modal-tip">
          <Text strong>温馨提示：</Text>
          <Text>
            酒店将在选定日期当天开始恢复营业，恢复后将重新可被客户搜索和预订。
          </Text>
        </div>
      </Modal>
      
      {/* 取消下线弹窗 */}
      <Modal
        title="取消下线操作"
        open={cancelOfflineModalVisible}
        onCancel={() => setCancelOfflineModalVisible(false)}
        footer={null}
        className="merchant-modal"
      >
        <p className="modal-question">确定要取消酒店的下线操作吗？</p>
        <Form.Item>
          <Space className="modal-actions" orientation="horizontal">
            <Button onClick={() => setCancelOfflineModalVisible(false)}>
              取消
            </Button>
            <Button type="primary" onClick={handleCancelOffline}>
              确认取消
            </Button>
          </Space>
        </Form.Item>
      </Modal>
    </div>
  );
};

export default MerchantHome;