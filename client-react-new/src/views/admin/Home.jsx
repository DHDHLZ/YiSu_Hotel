import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Statistic, Button, Table, Tag, Space, Divider, Spin, Alert, Modal, Form, Input, DatePicker, message } from 'antd';
import { UserOutlined, HomeOutlined, CheckCircleOutlined, CloseCircleOutlined, PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, LogoutOutlined, DownCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import API_BASE_URL from '../../config/api';
import dayjs from 'dayjs';

const { TextArea } = Input;

const { Title, Text } = Typography;

const AdminHome = () => {
  const navigate = useNavigate();
  const { user, logout } = useUser();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalHotels: 0,
    pendingReviews: 0,
    activeBookings: 0
  });
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [customers, setCustomers] = useState([]);
  const [showCustomers, setShowCustomers] = useState(false);
  const [showPendingOnly, setShowPendingOnly] = useState(false);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [currentHotelId, setCurrentHotelId] = useState(null);
  const [rejectForm] = Form.useForm();
  const [offlineModalVisible, setOfflineModalVisible] = useState(false);
  const [offlineHotelId, setOfflineHotelId] = useState(null);
  const [offlineForm] = Form.useForm();

  // 处理登出
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    // 从API获取实际的统计数据和酒店列表
    const fetchAdminData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          console.error('No token found');
          return;
        }
        
        // 获取酒店统计数据
        const statsResponse = await fetch(`${API_BASE_URL}/hotels/stats`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const statsData = await statsResponse.json();
        console.log('Fetched stats:', statsData);
        
        // 获取用户统计数据
        const userStatsResponse = await fetch(`${API_BASE_URL}/users/stats`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const userStatsData = await userStatsResponse.json();
        console.log('Fetched user stats:', userStatsData);
        
        // 获取所有酒店列表
        const hotelsResponse = await fetch(`${API_BASE_URL}/hotels/`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const hotelsData = await hotelsResponse.json();
        console.log('Fetched hotels:', hotelsData);
        
        // 处理酒店数据，匹配表格期望的格式
        const formattedHotels = (hotelsData.hotels || []).map(hotel => ({
          id: hotel.id,
          name: hotel.name.zh,
          location: hotel.address,
          starRating: hotel.starLevel,
          status: hotel.status
        }));
        
        // 更新状态
        setHotels(formattedHotels);
        setStats({
          totalUsers: userStatsData.success ? userStatsData.stats.customerCount : 0,
          totalHotels: statsData.success ? statsData.stats.totalHotels : 0,
          pendingReviews: statsData.success ? statsData.stats.pendingHotels : 0,
          activeBookings: 0 // 暂时设为0，实际应该从订单API获取
        });
      } catch (error) {
        console.error('Failed to fetch admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  // 酒店状态标签
  const getStatusTag = (status) => {
    switch (status) {
      case 'approved':
        return <Tag color="green">已批准</Tag>;
      case 'pending':
        return <Tag color="orange">待审核</Tag>;
      case 'rejected':
        return <Tag color="red">已拒绝</Tag>;
      default:
        return <Tag color="blue">未知</Tag>;
    }
  };

  // 审核酒店
  const handleReviewHotel = async (hotelId, status) => {
    if (status === 'rejected') {
      // 显示拒绝理由输入弹窗
      setCurrentHotelId(hotelId);
      rejectForm.resetFields();
      setRejectModalVisible(true);
    } else {
      // 直接批准
      await reviewHotel(hotelId, status);
    }
  };

  // 处理拒绝理由提交
  const handleRejectSubmit = async (values) => {
    if (currentHotelId) {
      await reviewHotel(currentHotelId, 'rejected', values.reason);
      setRejectModalVisible(false);
    }
  };

  // 实际的审核函数
  const reviewHotel = async (hotelId, status, reason = '') => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found');
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/hotels/${hotelId}/review`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status, rejectReason: reason })
      });
      
      const data = await response.json();
      if (data.success) {
        // 重新获取酒店列表
        await fetchAdminData();
      } else {
        console.error('Failed to review hotel:', data.message);
      }
    } catch (error) {
      console.error('Error reviewing hotel:', error);
    }
  };

  // 打开下线弹窗
  const handleOpenOfflineModal = (hotelId) => {
    setOfflineHotelId(hotelId);
    offlineForm.resetFields();
    // 默认选择明天作为下线日期
    offlineForm.setFieldsValue({ offlineDate: dayjs().add(1, 'day') });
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
        console.error('No token found');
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
        // 重新获取酒店列表
        await fetchAdminData();
      } else {
        console.error('Failed to offline hotel:', data.message);
      }
    } catch (error) {
      console.error('Error offlining hotel:', error);
    }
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
            console.error('No token found');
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
            await fetchAdminData();
          } else {
            message.error('删除失败: ' + data.message);
          }
        } catch (error) {
          console.error('Error deleting hotel:', error);
          message.error('删除失败，请重试');
        }
      }
    });
  };

  // 提取获取管理员数据的函数
  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found');
        return;
      }
      
      // 获取酒店统计数据
      const statsResponse = await fetch(`${API_BASE_URL}/hotels/stats`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const statsData = await statsResponse.json();
      
      // 获取用户统计数据
      const userStatsResponse = await fetch(`${API_BASE_URL}/users/stats`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const userStatsData = await userStatsResponse.json();
      
      // 获取所有酒店列表
      const hotelsResponse = await fetch(`${API_BASE_URL}/hotels/`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const hotelsData = await hotelsResponse.json();
      
      // 处理酒店数据，匹配表格期望的格式
      const formattedHotels = hotelsData.hotels.map(hotel => ({
        id: hotel.id,
        name: hotel.name.zh,
        location: hotel.address,
        starRating: hotel.starLevel,
        status: hotel.status,
        banner: hotel.banner,
        bannerOrder: hotel.bannerOrder,
        rejectReason: hotel.rejectReason,
        offlineDate: hotel.offlineDate
      }));
      
      // 按Banner状态和顺序排序
      formattedHotels.sort((a, b) => {
        if (a.banner && !b.banner) return -1;
        if (!a.banner && b.banner) return 1;
        if (a.banner && b.banner) return (a.bannerOrder || 0) - (b.bannerOrder || 0);
        return 0;
      });
      
      // 更新状态
      setHotels(formattedHotels);
      setStats({
        totalUsers: userStatsData.success ? userStatsData.stats.customerCount : 0, // 显示客户账户数量
        totalHotels: statsData.success ? statsData.stats.totalHotels : 0,
        pendingReviews: statsData.success ? statsData.stats.pendingHotels : 0,
        activeBookings: 0 // 暂时设为0，实际应该从订单API获取
      });
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  // 搜索酒店
  const handleSearchHotel = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found');
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/hotels/search?keyword=${encodeURIComponent(searchKeyword)}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (data.success) {
        // 处理搜索结果
        const formattedHotels = data.hotels.map(hotel => ({
          id: hotel.id,
          name: hotel.name.zh,
          location: hotel.address,
          starRating: hotel.starLevel,
          status: hotel.status,
          banner: hotel.banner,
          bannerOrder: hotel.bannerOrder
        }));
        
        // 按Banner状态和顺序排序
        formattedHotels.sort((a, b) => {
          if (a.banner && !b.banner) return -1;
          if (!a.banner && b.banner) return 1;
          if (a.banner && b.banner) return (a.bannerOrder || 0) - (b.bannerOrder || 0);
          return 0;
        });
        
        setHotels(formattedHotels);
      } else {
        console.error('Search failed:', data.message);
      }
    } catch (error) {
      console.error('Error searching hotels:', error);
    }
  };

  // 获取客户列表
  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found');
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/users/customers`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (data.success) {
        setCustomers(data.customers);
        setShowCustomers(true);
      } else {
        console.error('Failed to fetch customers:', data.message);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  // 封号客户
  const handleBanCustomer = async (userId) => {
    if (window.confirm('确定要封号该客户吗？')) {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          console.error('No token found');
          return;
        }
        
        const response = await fetch(`${API_BASE_URL}/users/customers/${userId}/ban`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        const data = await response.json();
        if (data.success) {
          // 重新获取客户列表
          fetchCustomers();
          // 更新用户统计
          const userStatsResponse = await fetch(`${API_BASE_URL}/users/stats`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          const userStatsData = await userStatsResponse.json();
          setStats(prev => ({
            ...prev,
            totalUsers: userStatsData.success ? userStatsData.stats.customerCount : 0
          }));
        } else {
          console.error('Failed to ban customer:', data.message);
        }
      } catch (error) {
        console.error('Error banning customer:', error);
      }
    }
  };

  // 编辑酒店
  const handleEditHotel = (hotelId) => {
    // 导航到酒店编辑页面
    navigate(`/admin/edit/${hotelId}`);
  };

  // 下架酒店（删除）
  const handleOfflineHotel = async (hotelId) => {
    if (window.confirm('确定要下架这家酒店吗？')) {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          console.error('No token found');
          return;
        }
        
        const response = await fetch(`${API_BASE_URL}/hotels/${hotelId}/offline`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        const data = await response.json();
        if (data.success) {
          // 重新获取酒店列表
          await fetchAdminData();
        } else {
          console.error('Failed to offline hotel:', data.message);
        }
      } catch (error) {
        console.error('Error offline hotel:', error);
      }
    }
  };

  // 设置酒店为Banner
  const handleSetBanner = async (hotelId) => {
    try {
      console.log('=== 设置酒店为Banner ===');
      console.log('酒店ID:', hotelId);
      
      const token = localStorage.getItem('token');
      console.log('Token:', token ? '存在' : '不存在');
      if (!token) {
        console.error('No token found');
        message.error('请先登录');
        return;
      }
      
      const apiUrl = `${API_BASE_URL}/hotels/${hotelId}/banner`;
      console.log('API URL:', apiUrl);
      
      const response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      
      console.log('响应状态:', response.status);
      console.log('响应状态文本:', response.statusText);
      
      const data = await response.json();
      console.log('响应数据:', data);
      
      if (data.success) {
        message.success('设置Banner成功');
        await fetchAdminData();
      } else {
        message.error('设置失败: ' + data.message);
      }
    } catch (error) {
      console.error('Error setting banner:', error);
      message.error('设置失败，请重试: ' + error.message);
    }
  };

  // 取消酒店的Banner状态
  const handleCancelBanner = async (hotelId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found');
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/hotels/${hotelId}/banner`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (data.success) {
        message.success('取消Banner成功');
        await fetchAdminData();
      } else {
        message.error('取消失败: ' + data.message);
      }
    } catch (error) {
      console.error('Error canceling banner:', error);
      message.error('取消失败，请重试');
    }
  };

  // 更新Banner顺序
  const handleUpdateBannerOrder = async (hotelId, newOrder) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found');
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/hotels/banner/order`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ hotelId, order: newOrder })
      });
      
      const data = await response.json();
      if (data.success) {
        message.success('更新顺序成功');
        await fetchAdminData();
      } else {
        message.error('更新失败: ' + data.message);
      }
    } catch (error) {
      console.error('Error updating banner order:', error);
      message.error('更新失败，请重试');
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
      title: '星级',
      dataIndex: 'starRating',
      key: 'starRating',
      render: (starRating) => '★'.repeat(starRating),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getStatusTag(status),
    },
    {
      title: 'Banner状态',
      dataIndex: 'banner',
      key: 'banner',
      render: (banner, record) => (
        <div>
          {banner ? (
            <div>
              <Tag color="blue">Banner</Tag>
              <Text style={{ marginLeft: 8 }}>顺序: {record.bannerOrder || 0}</Text>
            </div>
          ) : (
            <Tag color="default">普通</Tag>
          )}
        </div>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button type="primary" size="small" icon={<EditOutlined />} onClick={() => handleEditHotel(record.id)}>
            编辑
          </Button>
          <Button danger size="small" icon={<DeleteOutlined />} onClick={() => handleDeleteHotel(record.id)}>
            删除
          </Button>
          {(record.status === 'approved' || record.status === 'pending') && (
            <Button size="small" icon={<DownCircleOutlined />} onClick={() => handleOpenOfflineModal(record.id)}>
              下线
            </Button>
          )}
          {record.status === 'pending' && (
            <>
              <Button size="small" icon={<CheckCircleOutlined />} onClick={() => handleReviewHotel(record.id, 'approved')}>
                批准
              </Button>
              <Button size="small" icon={<CloseCircleOutlined />} onClick={() => handleReviewHotel(record.id, 'rejected')}>
                拒绝
              </Button>
            </>
          )}
          {record.status === 'approved' && (
            <>
              {!record.banner ? (
                <Button type="dashed" size="small" onClick={() => handleSetBanner(record.id)}>
                  设置为Banner
                </Button>
              ) : (
                <>
                  <Button type="dashed" danger size="small" onClick={() => handleCancelBanner(record.id)}>
                    取消Banner
                  </Button>
                  <Button size="small" onClick={() => handleUpdateBannerOrder(record.id, (record.bannerOrder || 0) - 1)}>
                    ↑
                  </Button>
                  <Button size="small" onClick={() => handleUpdateBannerOrder(record.id, (record.bannerOrder || 0) + 1)}>
                    ↓
                  </Button>
                </>
              )}
            </>
          )}
        </Space>
      ),
    },
  ];

  // 客户表格列配置
  const customerColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
    },
    {
      title: '状态',
      dataIndex: 'isBanned',
      key: 'isBanned',
      render: (isBanned) => isBanned ? <Tag color="red">已封号</Tag> : <Tag color="green">正常</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          {!record.isBanned && (
            <Button danger size="small" onClick={() => handleBanCustomer(record.id)}>
              封号
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="admin-container animate-fade-in">
      {/* 隐藏的 Form 组件，用于连接 useForm 实例 */}
      <div style={{ display: 'none' }}>
        <Form form={rejectForm} />
        <Form form={offlineForm} />
      </div>
      <Row justify="space-between" align="middle" className="admin-header">
        <Title level={2} className="admin-title">管理员控制台</Title>
        <Space size="middle">
          <Text className="admin-greeting">你好，{user?.username}</Text>
          <Button danger icon={<LogoutOutlined />} onClick={handleLogout} className="admin-logout-btn">
            登出
          </Button>
        </Space>
      </Row>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} className="admin-stats">
        <Col span={24} sm={12} md={6}>
          <Card className="stat-card animate-slide-up">
            <Statistic
              title="总用户数"
              value={stats.totalUsers}
              prefix={<UserOutlined />}
              suffix="人"
            />
          </Card>
        </Col>
        <Col span={24} sm={12} md={6}>
          <Card className="stat-card animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <Statistic
              title="总酒店数"
              value={stats.totalHotels}
              prefix={<HomeOutlined />}
              suffix="家"
            />
          </Card>
        </Col>
        <Col span={24} sm={12} md={6}>
          <Card className="stat-card animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Statistic
              title="待审核酒店"
              value={stats.pendingReviews}
              prefix={<CheckCircleOutlined />}
              suffix="家"
              style={{ color: '#faad14' }}
            />
          </Card>
        </Col>

      </Row>

      {/* 快捷操作 */}
      <Card title="快捷操作" className="admin-card animate-fade-in">
        <Row gutter={[16, 16]}>
          <Col span={24} sm={12} md={8} lg={6}>
            <Button type="primary" icon={<PlusOutlined />} block onClick={() => navigate('/merchant/create')} className="action-btn">
              创建新酒店
            </Button>
          </Col>
          <Col span={24} sm={12} md={8} lg={6}>
            <Button type="default" icon={<CheckCircleOutlined />} block onClick={() => {
              // 设置只显示待审核的酒店
              setShowPendingOnly(true);
            }} className="action-btn">
              审核酒店申请
            </Button>
          </Col>

        </Row>
      </Card>

      {/* 酒店搜索 */}
      <Card title="酒店搜索" className="admin-card animate-fade-in">
        <Row gutter={[16, 16]} align="middle">
          <Col span={24} sm={20} md={18} lg={20}>
            <input
              type="text"
              placeholder="输入酒店名称搜索"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="admin-search-input"
            />
          </Col>
          <Col span={24} sm={4} md={6} lg={4}>
            <Button type="primary" icon={<SearchOutlined />} block onClick={handleSearchHotel} className="search-btn">
              搜索
            </Button>
          </Col>
        </Row>
      </Card>

      {/* 酒店列表 */}
      <Card 
        title={showPendingOnly ? (
          <div className="admin-card-title">
            待审核酒店列表
            <Button type="default" size="small" onClick={() => setShowPendingOnly(false)} className="back-btn">
              返回酒店列表
            </Button>
          </div>
        ) : "酒店列表"} 
        className="admin-card animate-fade-in"
      >
        <Table
          dataSource={showPendingOnly ? hotels.filter(hotel => hotel.status === 'pending') : hotels}
          columns={hotelColumns}
          rowKey="id"
          className="admin-table"
        />
      </Card>

      {/* 客户列表 */}
      {showCustomers && (
        <Card title="客户管理" className="admin-card animate-fade-in">
          <Table
            dataSource={customers}
            columns={customerColumns}
            rowKey="id"
            className="admin-table"
          />
        </Card>
      )}

      {/* 拒绝理由输入弹窗 */}
      <Modal
        title="拒绝酒店申请"
        open={rejectModalVisible}
        onCancel={() => setRejectModalVisible(false)}
        footer={null}
        className="admin-modal"
      >
        <Form
          form={rejectForm}
          layout="vertical"
          onFinish={handleRejectSubmit}
        >
          <Form.Item
            name="reason"
            label="拒绝理由"
            rules={[{ required: true, message: '请输入拒绝理由' }]}
          >
            <TextArea rows={4} placeholder="请输入拒绝理由，以便商家了解并改进" className="modal-textarea" />
          </Form.Item>
          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'space-between' }} orientation="horizontal">
              <Button onClick={() => setRejectModalVisible(false)} className="modal-btn">
                取消
              </Button>
              <Button type="primary" htmlType="submit" className="modal-btn primary">
                确认拒绝
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 酒店下线弹窗 */}
      <Modal
        title="酒店下线设置"
        open={offlineModalVisible}
        onCancel={() => setOfflineModalVisible(false)}
        footer={null}
        className="admin-modal"
      >
        <Form
          form={offlineForm}
          layout="vertical"
          onFinish={handleOfflineSubmit}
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
              className="modal-datepicker"
            />
          </Form.Item>
          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'space-between' }} orientation="horizontal">
              <Button onClick={() => setOfflineModalVisible(false)} className="modal-btn">
                取消
              </Button>
              <Button type="primary" htmlType="submit" className="modal-btn primary">
                确认下线
              </Button>
            </Space>
          </Form.Item>
        </Form>
        <div className="modal-tip">
          <Text strong>温馨提示：</Text>
          <Text>
            酒店将在选定日期当天开始下线，下线后将无法被客户搜索和预订，但酒店数据不会被删除。
          </Text>
        </div>
      </Modal>
    </div>
  );
};

export default AdminHome;