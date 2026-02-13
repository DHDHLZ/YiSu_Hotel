import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Card, Rate, Carousel, Spin, message, Tabs, Table } from 'antd';
import { getHotelDetail } from '../../services/hotel';

const { TabPane } = Tabs;

const CustomerHotelDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState(null);
  const [roomTypes, setRoomTypes] = useState([]);
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // 加载酒店详情
  useEffect(() => {
    const loadHotelDetail = async () => {
      setLoading(true);
      try {
        const result = await getHotelDetail(id);
        setHotel(result.hotel);
        setRoomTypes(result.roomTypes || []);
        setDiscounts(result.discounts || []);
      } catch (error) {
        message.error(error.message || '加载酒店详情失败');
        navigate('/customer/list');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadHotelDetail();
    }
  }, [id, navigate]);

  // 计算当前显示的图片
  const currentImage = () => {
    if (!hotel || !hotel.images || !Array.isArray(hotel.images) || hotel.images.length === 0) {
      return 'https://via.placeholder.com/800x500';
    }
    return hotel.images[currentImageIndex];
  };

  // 房型表格列
  const roomTypeColumns = [
    {
      title: '房型名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      render: (price) => `¥${price}/晚`,
    },
    {
      title: '面积',
      dataIndex: 'area',
      key: 'area',
      render: (area) => `${area}㎡`,
    },
    {
      title: '床型',
      dataIndex: 'bedType',
      key: 'bedType',
    },
    {
      title: '最大入住',
      dataIndex: 'maxOccupancy',
      key: 'maxOccupancy',
      render: (maxOccupancy) => `${maxOccupancy}人`,
    },
  ];

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
        <p>加载中...</p>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="error-container">
        <p>酒店信息加载失败</p>
        <Button type="primary" onClick={() => navigate('/customer/list')}>
          返回酒店列表
        </Button>
      </div>
    );
  }

  return (
    <div className="hotel-detail-container">
      {/* 导航栏 */}
      <div className="nav-header">
        <Button 
          type="link" 
          onClick={() => navigate('/customer/list')}
          style={{ marginRight: 20 }}
        >
          ← 返回列表
        </Button>
        <h1 className="hotel-name">{hotel.name?.zh || hotel.name || '未知酒店'}</h1>
      </div>

      {/* 轮播图 */}
      <div className="banner-container">
        <Carousel 
          autoplay 
          dots={true}
          beforeChange={(from, to) => setCurrentImageIndex(to)}
        >
          {hotel.images && Array.isArray(hotel.images) && hotel.images.length > 0 ? (
            hotel.images.map((image, index) => (
              <div key={index} className="carousel-item">
                <img src={image} alt={`酒店图片 ${index + 1}`} />
              </div>
            ))
          ) : (
            <div className="carousel-item">
              <img src="https://via.placeholder.com/800x500" alt="酒店图片" />
            </div>
          )}
        </Carousel>
      </div>

      {/* 酒店基本信息 */}
      <div className="hotel-info-section">
        <Card className="hotel-basic-info">
          <div className="hotel-header">
            <h2>{hotel.name?.zh || hotel.name || '未知酒店'}</h2>
            <Rate disabled defaultValue={hotel.starLevel || 3} />
          </div>
          
          <div className="hotel-address">
            <span className="icon">📍</span>
            {hotel.address || '未知地址'}
          </div>
          
          <div className="hotel-facilities">
            <h3>酒店设施</h3>
            <div className="facilities-list">
              {hotel.amenities && Array.isArray(hotel.amenities) && hotel.amenities.length > 0 ? (
                hotel.amenities.map((amenity, index) => (
                  <span key={index} className="facility-tag">
                    {amenity}
                  </span>
                ))
              ) : (
                <span className="no-facilities">暂无设施信息</span>
              )}
            </div>
          </div>
          
          <div className="hotel-surroundings">
            <h3>周边环境</h3>
            {hotel.attractions && Array.isArray(hotel.attractions) && hotel.attractions.length > 0 && (
              <div className="surrounding-item">
                <span className="icon">🏛️</span>
                <span>景点：{hotel.attractions.join('、')}</span>
              </div>
            )}
            {hotel.transportation && Array.isArray(hotel.transportation) && hotel.transportation.length > 0 && (
              <div className="surrounding-item">
                <span className="icon">🚗</span>
                <span>交通：{hotel.transportation.join('、')}</span>
              </div>
            )}
            {hotel.shoppingMalls && Array.isArray(hotel.shoppingMalls) && hotel.shoppingMalls.length > 0 && (
              <div className="surrounding-item">
                <span className="icon">🛍️</span>
                <span>购物：{hotel.shoppingMalls.join('、')}</span>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* 房型和折扣信息 */}
      <div className="room-types-section">
        <Tabs defaultActiveKey="1">
          <TabPane tab="房型信息" key="1">
            <Table 
              columns={roomTypeColumns} 
              dataSource={roomTypes} 
              rowKey="id"
              pagination={false}
            />
          </TabPane>
          <TabPane tab="优惠信息" key="2">
            <Card>
              {discounts.length > 0 ? (
                discounts.map((discount, index) => (
                  <div key={index} className="discount-item">
                    <h4>{discount.name}</h4>
                    <p>{discount.description}</p>
                    <p className="discount-value">优惠金额：¥{discount.value}</p>
                  </div>
                ))
              ) : (
                <p className="no-discounts">暂无优惠信息</p>
              )}
            </Card>
          </TabPane>
        </Tabs>
      </div>

      {/* 预订按钮 */}
      <div className="book-section">
        <div className="book-info">
          <span className="min-price">¥{hotel.minPrice || 0}</span>
          <span className="price-unit">起/晚</span>
        </div>
        <Button type="primary" className="book-btn">
          立即预订
        </Button>
      </div>

      <style jsx>{`
        .hotel-detail-container {
          min-height: 100vh;
          background-color: #f5f5f5;
        }
        
        .nav-header {
          display: flex;
          align-items: center;
          padding: 16px 32px;
          background-color: white;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          position: sticky;
          top: 0;
          z-index: 100;
        }
        
        .hotel-name {
          font-size: 20px;
          font-weight: 600;
          color: #333;
          margin: 0;
        }
        
        .banner-container {
          width: 100%;
          height: 500px;
          overflow: hidden;
        }
        
        .carousel-item {
          width: 100%;
          height: 500px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .carousel-item img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .hotel-info-section {
          padding: 24px 32px;
        }
        
        .hotel-basic-info {
          border-radius: 12px;
          overflow: hidden;
        }
        
        .hotel-header {
          display: flex;
          align-items: center;
          margin-bottom: 20px;
        }
        
        .hotel-header h2 {
          font-size: 24px;
          font-weight: 600;
          color: #333;
          margin: 0 20px 0 0;
        }
        
        .hotel-address {
          display: flex;
          align-items: center;
          margin-bottom: 24px;
          font-size: 16px;
          color: #666;
        }
        
        .hotel-address .icon {
          margin-right: 8px;
          font-size: 16px;
        }
        
        .hotel-facilities {
          margin-bottom: 24px;
        }
        
        .hotel-facilities h3 {
          font-size: 18px;
          font-weight: 600;
          color: #333;
          margin: 0 0 16px 0;
        }
        
        .facilities-list {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }
        
        .facility-tag {
          display: inline-block;
          padding: 6px 16px;
          background-color: #f0f0f0;
          border-radius: 16px;
          font-size: 14px;
          color: #666;
        }
        
        .no-facilities {
          font-size: 14px;
          color: #999;
          font-style: italic;
        }
        
        .hotel-surroundings {
          margin-bottom: 16px;
        }
        
        .hotel-surroundings h3 {
          font-size: 18px;
          font-weight: 600;
          color: #333;
          margin: 0 0 16px 0;
        }
        
        .surrounding-item {
          display: flex;
          align-items: center;
          margin-bottom: 12px;
          font-size: 14px;
          color: #666;
        }
        
        .surrounding-item .icon {
          margin-right: 8px;
          font-size: 16px;
        }
        
        .room-types-section {
          padding: 0 32px 24px;
        }
        
        .room-types-section .ant-tabs {
          background-color: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }
        
        .room-types-section .ant-tabs-content {
          padding: 24px;
        }
        
        .discount-item {
          margin-bottom: 20px;
          padding-bottom: 20px;
          border-bottom: 1px solid #f0f0f0;
        }
        
        .discount-item:last-child {
          margin-bottom: 0;
          padding-bottom: 0;
          border-bottom: none;
        }
        
        .discount-item h4 {
          font-size: 16px;
          font-weight: 600;
          color: #333;
          margin: 0 0 8px 0;
        }
        
        .discount-item p {
          font-size: 14px;
          color: #666;
          margin: 0 0 8px 0;
        }
        
        .discount-value {
          font-size: 16px !important;
          font-weight: 600;
          color: #ff4d4f !important;
        }
        
        .no-discounts {
          font-size: 14px;
          color: #999;
          font-style: italic;
          text-align: center;
          padding: 40px 0;
        }
        
        .book-section {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background-color: white;
          box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.1);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 32px;
          z-index: 99;
        }
        
        .book-info {
          display: flex;
          align-items: baseline;
        }
        
        .min-price {
          font-size: 28px;
          font-weight: 700;
          color: #ff4d4f;
          margin-right: 8px;
        }
        
        .price-unit {
          font-size: 16px;
          color: #999;
        }
        
        .book-btn {
          padding: 12px 32px;
          font-size: 16px;
          font-weight: 600;
          border-radius: 8px;
        }
        
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 80vh;
        }
        
        .loading-container p {
          margin-top: 16px;
          font-size: 16px;
          color: #666;
        }
        
        .error-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 80vh;
          text-align: center;
        }
        
        .error-container p {
          margin-bottom: 24px;
          font-size: 16px;
          color: #666;
        }
        
        /* 响应式样式 */
        @media (max-width: 768px) {
          .nav-header {
            padding: 12px 16px;
          }
          
          .hotel-name {
            font-size: 16px;
          }
          
          .banner-container {
            height: 250px;
          }
          
          .carousel-item {
            height: 250px;
          }
          
          .hotel-info-section {
            padding: 16px;
          }
          
          .hotel-header h2 {
            font-size: 20px;
          }
          
          .hotel-address {
            font-size: 14px;
          }
          
          .hotel-facilities h3,
          .hotel-surroundings h3 {
            font-size: 16px;
          }
          
          .room-types-section {
            padding: 0 16px 80px;
          }
          
          .room-types-section .ant-tabs-content {
            padding: 16px;
          }
          
          .book-section {
            padding: 12px 16px;
          }
          
          .min-price {
            font-size: 24px;
          }
          
          .price-unit {
            font-size: 14px;
          }
          
          .book-btn {
            padding: 10px 24px;
            font-size: 14px;
          }
        }
      `}</style>
    </div>
  );
};

export default CustomerHotelDetail;