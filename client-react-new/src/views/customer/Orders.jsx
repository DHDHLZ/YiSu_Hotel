import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Table, Button, Typography, Space, Tag, Alert, Spin, message } from 'antd';
import { ArrowLeftOutlined, ClockCircleOutlined, CheckCircleOutlined, CloseCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { getCustomerOrders } from '../../services/order';
import { useUser } from '../../context/UserContext';
import API_BASE_URL from '../../config/api';

const { Title, Text } = Typography;

const Orders = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await getCustomerOrders();
      if (response.success) {
        setOrders(response.orders);
      } else {
        message.error('获取订单失败');
      }
    } catch (error) {
      console.error('获取订单失败:', error);
      message.error('获取订单失败');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/customer');
  };

  // 获取状态标签
  const getStatusTag = (status) => {
    switch (status) {
      case 'pending':
        return <Tag color="orange"><ClockCircleOutlined /> 待确认</Tag>;
      case 'approved':
        return <Tag color="green"><CheckCircleOutlined /> 已确认</Tag>;
      case 'rejected':
        return <Tag color="red"><CloseCircleOutlined /> 已拒绝</Tag>;
      case 'completed':
        return <Tag color="blue"><CheckCircleOutlined /> 已完成</Tag>;
      case 'cancelled':
        return <Tag color="gray"><ExclamationCircleOutlined /> 已取消</Tag>;
      default:
        return <Tag>{status}</Tag>;
    }
  };

  // 取消订单
  const handleCancelOrder = async (orderId) => {
    try {
      console.log('开始取消订单:', orderId);
      console.log('API URL:', `${API_BASE_URL}/orders/${orderId}/cancel`);
      console.log('Token:', localStorage.getItem('token') ? '存在' : '不存在');
      
      // 调用后端API取消订单
      const response = await fetch(`${API_BASE_URL}/orders/${orderId}/cancel`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      console.log('取消订单响应状态:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('取消订单成功:', data);
        // 重新获取订单列表
        await fetchOrders();
        // 显示成功消息
        message.success('订单已取消');
      } else {
        // 显示错误消息
        const errorData = await response.json();
        console.log('取消订单失败:', errorData);
        message.error(errorData.error || '取消订单失败');
      }
    } catch (error) {
      console.error('取消订单失败:', error);
      message.error('取消订单失败');
    }
  };

  // 订单表格列配置
  const orderColumns = [
    {
      title: '订单编号',
      dataIndex: 'id',
      key: 'id',
      width: 100,
    },
    {
      title: '酒店名称',
      dataIndex: 'hotel',
      key: 'hotel',
      render: (hotel) => hotel?.name?.zh || hotel?.name || '未知酒店',
    },
    {
      title: '城市',
      dataIndex: 'hotel',
      key: 'city',
      render: (hotel) => hotel?.city || '未知城市',
      width: 80,
    },
    {
      title: '房型',
      dataIndex: 'roomType',
      key: 'roomType',
      render: (roomType) => roomType?.name || '未知房型',
    },
    {
      title: '入住日期',
      dataIndex: 'checkIn',
      key: 'checkIn',
      render: (checkIn) => new Date(checkIn).toLocaleDateString('zh-CN'),
    },
    {
      title: '离店日期',
      dataIndex: 'checkOut',
      key: 'checkOut',
      render: (checkOut) => new Date(checkOut).toLocaleDateString('zh-CN'),
    },
    {
      title: '总价格',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      render: (totalPrice) => <Text strong style={{ color: '#ff4d4f' }}>${totalPrice}</Text>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getStatusTag(status),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (createdAt) => new Date(createdAt).toLocaleString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => {
        // 只有待确认的订单才能取消
        if (record.status === 'pending') {
          return (
            <Button 
              danger 
              size="small" 
              onClick={() => handleCancelOrder(record.id)}
            >
              取消订单
            </Button>
          );
        }
        return null;
      },
      width: 100,
    },
  ];

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
        <Text className="loading-text">加载中...</Text>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* 顶部导航栏 */}
      <div className="header-bar">
        <div className="header-content">
          <Button icon={<ArrowLeftOutlined />} onClick={handleBack} className="back-button">
            返回
          </Button>
          <Title level={4} className="page-title">我的订单</Title>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="main-content">
        <Card title="订单列表" className="orders-card animate-fade-in">
          {orders.length > 0 ? (
            <Table
              dataSource={orders}
              columns={orderColumns}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              size="middle"
              className="orders-table"
            />
          ) : (
            <div className="empty-state">
              <Alert title="暂无订单" type="info" showIcon />
              <Button type="primary" onClick={handleBack} className="back-button">
                去预订酒店
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Orders;