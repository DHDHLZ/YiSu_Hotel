import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Statistic, Button, Table, Tag, Space, Divider, Spin, Alert } from 'antd';
import { UserOutlined, HomeOutlined, CheckCircleOutlined, CloseCircleOutlined, PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const AdminHome = () => {
  const navigate = useNavigate();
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
        const statsResponse = await fetch('http://localhost:3000/api/hotels/stats', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const statsData = await statsResponse.json();
        console.log('Fetched stats:', statsData);
        
        // 获取用户统计数据
        const userStatsResponse = await fetch('http://localhost:3000/api/users/stats', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const userStatsData = await userStatsResponse.json();
        console.log('Fetched user stats:', userStatsData);
        
        // 获取所有酒店列表
        const hotelsResponse = await fetch('http://localhost:3000/api/hotels/', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const hotelsData = await hotelsResponse.json();
        console.log('Fetched hotels:', hotelsData);
        
        // 处理酒店数据，匹配表格期望的格式
        const formattedHotels = hotelsData.hotels.map(hotel => ({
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
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found');
        return;
      }
      
      const response = await fetch(`http://10.146.128.248:3000/api/hotels/${hotelId}/review`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      
      const data = await response.json();
      if (data.success) {
        // 重新获取酒店列表
        const fetchAdminData = async () => {
          setLoading(true);
          try {
            const token = localStorage.getItem('token');
            if (!token) {
              console.error('No token found');
              return;
            }
            
            // 获取酒店统计数据
            const statsResponse = await fetch('http://localhost:3000/api/hotels/stats', {
              headers: {
                Authorization: `Bearer ${token}`
              }
            });
            const statsData = await statsResponse.json();
            
            // 获取用户统计数据
            const userStatsResponse = await fetch('http://localhost:3000/api/users/stats', {
              headers: {
                Authorization: `Bearer ${token}`
              }
            });
            const userStatsData = await userStatsResponse.json();
            
            // 获取所有酒店列表
            const hotelsResponse = await fetch('http://localhost:3000/api/hotels/', {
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
              status: hotel.status
            }));
            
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
        
        fetchAdminData();
      } else {
        console.error('Failed to review hotel:', data.message);
      }
    } catch (error) {
      console.error('Error reviewing hotel:', error);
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
      
      const response = await fetch(`http://localhost:3000/api/hotels/search?keyword=${encodeURIComponent(searchKeyword)}`, {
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
          status: hotel.status
        }));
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
      
      const response = await fetch('http://localhost:3000/api/users/customers', {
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
        
        const response = await fetch(`http://localhost:3000/api/users/customers/${userId}/ban`, {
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
          const userStatsResponse = await fetch('http://localhost:3000/api/users/stats', {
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
        
        const response = await fetch(`http://localhost:3000/api/hotels/${hotelId}/offline`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        const data = await response.json();
        if (data.success) {
          // 重新获取酒店列表
          const fetchAdminData = async () => {
            setLoading(true);
            try {
              const token = localStorage.getItem('token');
              if (!token) {
                console.error('No token found');
                return;
              }
              
              // 获取酒店统计数据
              const statsResponse = await fetch('http://localhost:3000/api/hotels/stats', {
                headers: {
                  Authorization: `Bearer ${token}`
                }
              });
              const statsData = await statsResponse.json();
              
              // 获取用户统计数据
              const userStatsResponse = await fetch('http://localhost:3000/api/users/stats', {
                headers: {
                  Authorization: `Bearer ${token}`
                }
              });
              const userStatsData = await userStatsResponse.json();
              
              // 获取所有酒店列表
              const hotelsResponse = await fetch('http://localhost:3000/api/hotels/', {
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
                status: hotel.status
              }));
              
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
          
          fetchAdminData();
        } else {
          console.error('Failed to offline hotel:', data.message);
        }
      } catch (error) {
        console.error('Error offline hotel:', error);
      }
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
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button type="primary" size="small" icon={<EditOutlined />} onClick={() => handleEditHotel(record.id)}>
            编辑
          </Button>
          <Button danger size="small" icon={<DeleteOutlined />} onClick={() => handleOfflineHotel(record.id)}>
            删除
          </Button>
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
    <div style={{ padding: '20px', maxHeight: '100vh', overflowY: 'auto' }}>
      <Title level={2}>管理员控制台</Title>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="总用户数"
              value={stats.totalUsers}
              prefix={<UserOutlined />}
              suffix="人"
            />
          </Card>
        </Col>
        <Col span={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="总酒店数"
              value={stats.totalHotels}
              prefix={<HomeOutlined />}
              suffix="家"
            />
          </Card>
        </Col>
        <Col span={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="待审核酒店"
              value={stats.pendingReviews}
              prefix={<CheckCircleOutlined />}
              suffix="家"
              styles={{ content: { color: '#faad14' } }}
            />
          </Card>
        </Col>
        <Col span={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="活跃订单"
              value={stats.activeBookings}
              prefix={<HomeOutlined />}
              suffix="个"
              styles={{ content: { color: '#52c41a' } }}
            />
          </Card>
        </Col>
      </Row>

      {/* 快捷操作 */}
      <Card title="快捷操作" style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]}>
          <Col span={24} sm={12} md={8} lg={6}>
            <Button type="primary" icon={<PlusOutlined />} block>
              创建新酒店
            </Button>
          </Col>
          <Col span={24} sm={12} md={8} lg={6}>
            <Button type="default" icon={<CheckCircleOutlined />} block>
              审核酒店申请
            </Button>
          </Col>
          <Col span={24} sm={12} md={8} lg={6}>
            <Button type="default" icon={<UserOutlined />} block onClick={fetchCustomers}>
              管理用户
            </Button>
          </Col>
          <Col span={24} sm={12} md={8} lg={6}>
            <Button type="default" icon={<HomeOutlined />} block>
              管理酒店
            </Button>
          </Col>
        </Row>
      </Card>

      {/* 酒店搜索 */}
      <Card title="酒店搜索" style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col span={24} sm={20} md={18} lg={20}>
            <input
              type="text"
              placeholder="输入酒店名称搜索"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: '4px',
                border: '1px solid #d9d9d9',
                fontSize: '14px'
              }}
            />
          </Col>
          <Col span={24} sm={4} md={6} lg={4}>
            <Button type="primary" icon={<SearchOutlined />} block onClick={handleSearchHotel}>
              搜索
            </Button>
          </Col>
        </Row>
      </Card>

      {/* 酒店列表 */}
      <Card title="酒店列表" style={{ marginBottom: 24 }}>
        <Table
          dataSource={hotels}
          columns={hotelColumns}
          rowKey="id"
        />
      </Card>

      {/* 客户列表 */}
      {showCustomers && (
        <Card title="客户管理" style={{ marginBottom: 24 }}>
          <Table
            dataSource={customers}
            columns={customerColumns}
            rowKey="id"
          />
        </Card>
      )}
    </div>
  );
};

export default AdminHome;