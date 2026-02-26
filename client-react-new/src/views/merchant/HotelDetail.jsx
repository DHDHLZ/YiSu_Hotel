import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Button, Descriptions, Image, Tag, Space, Spin, Alert, Modal, DatePicker, message } from 'antd';
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined, PoweroffOutlined, ReloadOutlined, CloseCircleOutlined, CalendarOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import API_BASE_URL from '../../config/api';

const { Title, Text } = Typography;

const MerchantHotelDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // 对话框状态
  const [offlineModalVisible, setOfflineModalVisible] = useState(false);
  const [restoreModalVisible, setRestoreModalVisible] = useState(false);
  const [cancelOfflineModalVisible, setCancelOfflineModalVisible] = useState(false);
  
  // 日期选择器值
  const [offlineDate, setOfflineDate] = useState(null);
  const [restoreDate, setRestoreDate] = useState(null);
  
  // 操作加载状态
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    // 从API获取酒店详情
    const fetchHotelDetail = async () => {
      setLoading(true);
      try {
        console.log('=== 商户视图获取酒店详情 ===');
        console.log('酒店ID:', id);
        
        const token = localStorage.getItem('token');
        console.log('Token:', token ? '存在' : '不存在');
        
        if (!token) {
          console.error('没有找到token');
          setError('No token found');
          setLoading(false);
          return;
        }
        
        console.log('发送请求到:', `${API_BASE_URL}/hotels/detail/${id}`);
        console.log('认证头:', `Bearer ${token.substring(0, 20)}...`);
        
        const response = await fetch(`${API_BASE_URL}/hotels/detail/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        console.log('响应状态:', response.status);
        console.log('响应头:', response.headers);
        
        if (!response.ok) {
          const errorData = await response.json();
          console.error('响应错误:', errorData);
          throw new Error(`Failed to fetch hotel details: ${errorData.message || response.status}`);
        }
        
        const data = await response.json();
        console.log('响应数据:', data);
        
        if (data.success) {
          setHotel(data.hotel);
        } else {
          console.error('获取酒店详情失败:', data.message);
          setError('Failed to fetch hotel details');
        }
      } catch (error) {
        console.error('获取酒店详情错误:', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHotelDetail();
  }, [id]);
  
  // 下线酒店
  const handleOffline = async () => {
    if (!offlineDate) {
      message.error('请选择下线日期');
      return;
    }
    
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/hotels/${id}/offline`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ offlineDate: offlineDate.format('YYYY-MM-DD') })
      });
      
      const data = await response.json();
      if (data.success) {
        message.success('酒店下线设置成功');
        setOfflineModalVisible(false);
        setOfflineDate(null);
        // 重新获取酒店详情
        const fetchHotelDetail = async () => {
          const token = localStorage.getItem('token');
          const response = await fetch(`${API_BASE_URL}/hotels/detail/${id}`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          const data = await response.json();
          if (data.success) {
            setHotel(data.hotel);
          }
        };
        fetchHotelDetail();
      } else {
        message.error(data.message || '设置失败');
      }
    } catch (error) {
      message.error('设置失败，请重试');
    } finally {
      setActionLoading(false);
    }
  };
  
  // 恢复酒店
  const handleOnline = async () => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/hotels/${id}/online`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (data.success) {
        message.success('酒店恢复营业成功');
        // 重新获取酒店详情
        const fetchHotelDetail = async () => {
          const token = localStorage.getItem('token');
          const response = await fetch(`${API_BASE_URL}/hotels/detail/${id}`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          const data = await response.json();
          if (data.success) {
            setHotel(data.hotel);
          }
        };
        fetchHotelDetail();
      } else {
        message.error(data.message || '恢复失败');
      }
    } catch (error) {
      message.error('恢复失败，请重试');
    } finally {
      setActionLoading(false);
    }
  };
  
  // 取消下线
  const handleCancelOffline = async () => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/hotels/${id}/cancel-offline`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (data.success) {
        message.success('取消下线成功');
        setCancelOfflineModalVisible(false);
        // 重新获取酒店详情
        const fetchHotelDetail = async () => {
          const token = localStorage.getItem('token');
          const response = await fetch(`${API_BASE_URL}/hotels/detail/${id}`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          const data = await response.json();
          if (data.success) {
            setHotel(data.hotel);
          }
        };
        fetchHotelDetail();
      } else {
        message.error(data.message || '取消失败');
      }
    } catch (error) {
      message.error('取消失败，请重试');
    } finally {
      setActionLoading(false);
    }
  };
  
  // 设置恢复日期
  const handleSetRestoreDate = async () => {
    if (!restoreDate) {
      message.error('请选择恢复日期');
      return;
    }
    
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/hotels/${id}/set-restore-date`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ restoreDate: restoreDate.format('YYYY-MM-DD') })
      });
      
      const data = await response.json();
      if (data.success) {
        message.success('恢复日期设置成功');
        setRestoreModalVisible(false);
        setRestoreDate(null);
        // 重新获取酒店详情
        const fetchHotelDetail = async () => {
          const token = localStorage.getItem('token');
          const response = await fetch(`${API_BASE_URL}/hotels/detail/${id}`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          const data = await response.json();
          if (data.success) {
            setHotel(data.hotel);
          }
        };
        fetchHotelDetail();
      } else {
        message.error(data.message || '设置失败');
      }
    } catch (error) {
      message.error('设置失败，请重试');
    } finally {
      setActionLoading(false);
    }
  };

  // 获取酒店状态标签和提示信息
  const getStatusInfo = () => {
    if (!hotel) return { tag: <Tag color="default">未知</Tag>, message: '' };
    
    const { status, offlineDate, restoreDate } = hotel;
    let tag, message = '';
    
    switch (status) {
      case 'approved':
        tag = <Tag color="green">营业中</Tag>;
        if (offlineDate) {
          message = `将于 ${offlineDate} 下线`;
        }
        break;
      case 'pending':
        tag = <Tag color="orange">待审核</Tag>;
        break;
      case 'rejected':
        tag = <Tag color="red">已拒绝</Tag>;
        break;
      case 'offline':
        tag = <Tag color="blue">暂停营业</Tag>;
        if (restoreDate) {
          message = `将于 ${restoreDate} 恢复营业`;
        }
        break;
      default:
        tag = <Tag color="default">未知</Tag>;
    }
    
    return { tag, message };
  };

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}><Spin size="large" /></div>;
  }

  if (error) {
    return <div style={{ padding: '20px' }}><Alert title="Error" description={error} type="error" showIcon /></div>;
  }

  if (!hotel) {
    return <div style={{ padding: '20px' }}><Alert title="Not Found" description="Hotel not found" type="warning" showIcon /></div>;
  }

  return (
    <div className="hotel-detail-container animate-fade-in">
      {/* 返回按钮 */}
      <Button 
        icon={<ArrowLeftOutlined />} 
        onClick={() => navigate('/merchant')}
        className="back-btn"
      >
        返回商家控制台
      </Button>

      <Title level={2} className="hotel-title">{hotel.name.zh} <Text type="secondary">({hotel.name.en})</Text></Title>
      
      {/* 酒店基本信息 */}
      <Card className="hotel-info-card">
        <Row gutter={[16, 16]}>
          <Col span={24} md={16}>
            <Descriptions bordered column={2} className="hotel-descriptions">
              <Descriptions.Item label="酒店名称">{hotel.name.zh}</Descriptions.Item>
              <Descriptions.Item label="英文名称">{hotel.name.en}</Descriptions.Item>
              <Descriptions.Item label="所在城市">{hotel.city}</Descriptions.Item>
              <Descriptions.Item label="星级">{'★'.repeat(hotel.starLevel)}</Descriptions.Item>
              <Descriptions.Item label="地址">{hotel.address}</Descriptions.Item>
              <Descriptions.Item label="开业时间">{hotel.openingDate}</Descriptions.Item>
              <Descriptions.Item label="状态" span={2}>
                {getStatusInfo().tag}
                {getStatusInfo().message && (
                  <Text className="status-message">{getStatusInfo().message}</Text>
                )}
              </Descriptions.Item>
            </Descriptions>
          </Col>
          <Col span={24} md={8}>
            <Card title="操作" className="action-card">
              <Space orientation="vertical" style={{ width: '100%' }}>
                <Button 
                  type="primary" 
                  icon={<EditOutlined />} 
                  block
                  onClick={() => navigate(`/merchant/edit/${id}`)}
                  className="action-button"
                >
                  编辑酒店信息
                </Button>
                <Button 
                  type="default" 
                  icon={<EditOutlined />} 
                  block
                  onClick={() => navigate(`/merchant/hotel/${id}/room-types`)}
                  className="action-button"
                >
                  管理房型
                </Button>
                
                {/* 状态相关操作按钮 */}
                {hotel.status === 'approved' && (
                  <Button 
                    type="default" 
                    icon={<PoweroffOutlined />} 
                    block
                    onClick={() => setOfflineModalVisible(true)}
                    className="action-button"
                  >
                    {hotel.offlineDate ? '修改下线日' : '下线酒店'}
                  </Button>
                )}
                
                {hotel.status === 'approved' && hotel.offlineDate && (
                  <Button 
                    type="default" 
                    icon={<CloseCircleOutlined />} 
                    block
                    onClick={() => setCancelOfflineModalVisible(true)}
                    className="action-button"
                  >
                    取消下线
                  </Button>
                )}
                
                {hotel.status === 'offline' && (
                  <>
                    <Button 
                      type="primary" 
                      icon={<ReloadOutlined />} 
                      block
                      onClick={handleOnline}
                      className="action-button"
                    >
                      立即恢复营业
                    </Button>
                    <Button 
                      type="default" 
                      icon={<CalendarOutlined />} 
                      block
                      onClick={() => setRestoreModalVisible(true)}
                      className="action-button"
                    >
                      设置恢复日期
                    </Button>
                  </>
                )}
                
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
                  className="action-button danger"
                >
                  删除酒店
                </Button>
              </Space>
            </Card>
          </Col>
        </Row>
      </Card>

      {/* 酒店图片 */}
      {Array.isArray(hotel.images) && hotel.images.length > 0 && (
        <Card title="酒店图片" className="hotel-images-card">
          <Row gutter={[16, 16]}>
            {hotel.images.map((image, index) => (
              <Col span={24} sm={12} md={8} key={index} className="image-col">
                <Card className="image-card">
                  <Image 
                    src={image} 
                    alt={`Hotel image ${index + 1}`} 
                    className="hotel-image"
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </Card>
      )}

      {/* 周边信息 */}
      <Row gutter={[16, 16]} className="surrounding-info">
        {Array.isArray(hotel.attractions) && hotel.attractions.length > 0 && (
          <Col span={24} md={8}>
            <Card title="周边景点" className="info-card">
              <Space orientation="vertical" style={{ width: '100%' }} className="info-list">
                {hotel.attractions.map((item, index) => (
                  <div key={index} className="info-item">{item}</div>
                ))}
              </Space>
            </Card>
          </Col>
        )}
        
        {Array.isArray(hotel.transportation) && hotel.transportation.length > 0 && (
          <Col span={24} md={8}>
            <Card title="交通设施" className="info-card">
              <Space orientation="vertical" style={{ width: '100%' }} className="info-list">
                {hotel.transportation.map((item, index) => (
                  <div key={index} className="info-item">{item}</div>
                ))}
              </Space>
            </Card>
          </Col>
        )}
        
        {Array.isArray(hotel.shoppingMalls) && hotel.shoppingMalls.length > 0 && (
          <Col span={24} md={8}>
            <Card title="购物中心" className="info-card">
              <Space orientation="vertical" style={{ width: '100%' }} className="info-list">
                {hotel.shoppingMalls.map((item, index) => (
                  <div key={index} className="info-item">{item}</div>
                ))}
              </Space>
            </Card>
          </Col>
        )}
      </Row>

      {/* 酒店设施 */}
      {Array.isArray(hotel.facilities) && hotel.facilities.length > 0 && (
        <Card title="酒店设施" className="facilities-card">
          <Space wrap className="facilities-list">
            {hotel.facilities.map((facility, index) => (
              <Tag key={index} color="blue" className="facility-tag">{facility}</Tag>
            ))}
          </Space>
        </Card>
      )}
      
      {/* 下线日期选择对话框 */}
      <Modal
        title={hotel?.offlineDate ? "修改酒店下线日期" : "设置酒店下线日期"}
        open={offlineModalVisible}
        onOk={handleOffline}
        onCancel={() => setOfflineModalVisible(false)}
        confirmLoading={actionLoading}
        className="hotel-modal"
      >
        <p className="modal-text">请选择酒店的下线日期，到达该日期后酒店将自动变为暂停营业状态。</p>
        <DatePicker
          style={{ width: '100%', marginTop: 16 }}
          value={offlineDate}
          onChange={(date) => setOfflineDate(date)}
          placeholder="选择下线日期"
          disabledDate={(current) => current && current < dayjs().startOf('day')}
          className="modal-datepicker"
        />
      </Modal>
      
      {/* 恢复日期选择对话框 */}
      <Modal
        title="设置恢复营业日期"
        open={restoreModalVisible}
        onOk={handleSetRestoreDate}
        onCancel={() => setRestoreModalVisible(false)}
        confirmLoading={actionLoading}
        className="hotel-modal"
      >
        <p className="modal-text">请选择酒店的恢复营业日期，到达该日期后酒店将自动变为营业中状态。</p>
        <DatePicker
          style={{ width: '100%', marginTop: 16 }}
          value={restoreDate}
          onChange={(date) => setRestoreDate(date)}
          placeholder="选择恢复日期"
          disabledDate={(current) => current && current < dayjs().startOf('day')}
          className="modal-datepicker"
        />
      </Modal>
      
      {/* 取消下线确认对话框 */}
      <Modal
        title="取消下线操作"
        open={cancelOfflineModalVisible}
        onOk={handleCancelOffline}
        onCancel={() => setCancelOfflineModalVisible(false)}
        confirmLoading={actionLoading}
        className="hotel-modal"
      >
        <p className="modal-text">确定要取消酒店的下线操作吗？</p>
      </Modal>
    </div>
  );
};

export default MerchantHotelDetail;