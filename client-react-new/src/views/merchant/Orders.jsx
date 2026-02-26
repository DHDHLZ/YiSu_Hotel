import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Table, Button, Typography, Space, Tag, Alert, Spin, message, Modal } from 'antd';
import { ArrowLeftOutlined, ClockCircleOutlined, CheckCircleOutlined, CloseCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { getMerchantOrders, updateOrderStatus } from '../../services/order';
import { useUser } from '../../context/UserContext';

const { Title, Text } = Typography;

const MerchantOrders = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [actionType, setActionType] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    console.log('=== 开始获取订单 ===');
    setLoading(true);
    try {
      const response = await getMerchantOrders();
      console.log('获取订单响应:', response);
      if (response.success) {
        console.log('获取到的订单数量:', response.orders.length);
        // 打印每个订单的状态
        response.orders.forEach(order => {
          console.log('订单ID:', order.id, '状态:', order.status);
        });
        setOrders(response.orders);
      } else {
        message.error('获取订单失败');
      }
    } catch (error) {
      console.error('获取订单失败:', error);
      message.error('获取订单失败');
    } finally {
      setLoading(false);
      console.log('=== 结束获取订单 ===');
    }
  };

  const handleBack = () => {
    navigate('/merchant');
  };

  // 打开确认模态框
  const openConfirmModal = (order, type) => {
    setCurrentOrder(order);
    setActionType(type);
    setConfirmModalVisible(true);
  };

  // 处理订单操作
  const handleOrderAction = async () => {
    if (!currentOrder) return;

    setActionLoading(true);
    try {
      const status = actionType === 'approve' ? '待入住' : 'rejected';
      console.log('更新订单状态:', currentOrder.id, status);
      const response = await updateOrderStatus(currentOrder.id, status);
      console.log('更新订单状态响应:', response);
      if (response.success) {
        message.success(actionType === 'approve' ? '订单已确认' : '订单已拒绝');
        setConfirmModalVisible(false);
        console.log('重新加载订单...');
        await fetchOrders(); // 重新加载订单
        console.log('订单加载完成');
      } else {
        message.error('操作失败');
      }
    } catch (error) {
      console.error('操作订单失败:', error);
      message.error('操作失败');
    } finally {
      setActionLoading(false);
    }
  };

  // 获取状态标签
  const getStatusTag = (status) => {
    switch (status) {
      case 'pending':
        return <Tag color="orange"><ClockCircleOutlined /> 待确认</Tag>;
      case '待入住':
        return <Tag color="green"><CheckCircleOutlined /> 待入住</Tag>;
      case '已入住':
        return <Tag color="blue"><CheckCircleOutlined /> 已入住</Tag>;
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
      render: (_, order) => {
        if (order.status === 'pending') {
          return (
            <Space>
              <Button 
                type="primary" 
                size="small" 
                onClick={() => openConfirmModal(order, 'approve')}
              >
                同意
              </Button>
              <Button 
                danger 
                size="small" 
                onClick={() => openConfirmModal(order, 'reject')}
              >
                拒绝
              </Button>
            </Space>
          );
        }
        return null;
      },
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

  return (
    <div className="orders-container">
      {/* 顶部导航栏 */}
      <div className="orders-header">
        <div className="header-content">
          <Button icon={<ArrowLeftOutlined />} onClick={handleBack} className="back-btn">
            返回
          </Button>
          <Title level={4} className="page-title">订单管理</Title>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="orders-content">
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
            </div>
          )}
        </Card>
      </div>

      {/* 确认模态框 */}
      <Modal
        title={actionType === 'approve' ? '确认订单' : '拒绝订单'}
        open={confirmModalVisible}
        onCancel={() => setConfirmModalVisible(false)}
        onOk={handleOrderAction}
        confirmLoading={actionLoading}
        okText={actionType === 'approve' ? '同意' : '拒绝'}
        cancelText="取消"
        className="order-modal"
      >
        <p className="modal-text">您确定要{actionType === 'approve' ? '同意' : '拒绝'}该订单吗？</p>
        {currentOrder && (
          <div className="order-details">
            <Text>订单编号: {currentOrder.id}</Text>
            <br />
            <Text>酒店: {currentOrder.hotel?.name?.zh || currentOrder.hotel?.name}</Text>
            <br />
            <Text>房型: {currentOrder.roomType?.name}</Text>
            <br />
            <Text>入住日期: {new Date(currentOrder.checkIn).toLocaleDateString('zh-CN')}</Text>
            <br />
            <Text>离店日期: {new Date(currentOrder.checkOut).toLocaleDateString('zh-CN')}</Text>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MerchantOrders;