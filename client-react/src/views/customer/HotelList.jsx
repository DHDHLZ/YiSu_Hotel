import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Rate, Select, Spin, message } from 'antd';
import { useHotel } from '../../context';
import { searchHotels as searchHotelsAPI } from '../../services/hotel';

const { Option } = Select;

const CustomerHotelList = () => {
  const navigate = useNavigate();
  const { searchParams, setHotels, hotels, loading: contextLoading } = useHotel();
  
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({
    starLevel: '',
    priceRange: ''
  });

  // 星级选项
  const starLevelOptions = [
    { value: '', label: '全部星级' },
    { value: '5', label: '5星级' },
    { value: '4', label: '4星级' },
    { value: '3', label: '3星级' },
    { value: '2', label: '2星级' },
    { value: '1', label: '1星级' }
  ];

  // 价格区间选项
  const priceRangeOptions = [
    { value: '', label: '全部价格' },
    { value: '0-500', label: '500元以下' },
    { value: '500-1000', label: '500-1000元' },
    { value: '1000-2000', label: '1000-2000元' },
    { value: '2000-', label: '2000元以上' }
  ];

  // 加载酒店列表
  const loadHotels = async (isLoadMore = false) => {
    if (loading || loadingMore) return;
    
    if (isLoadMore) {
      setLoadingMore(true);
    } else {
      setLoading(true);
      setCurrentPage(1);
    }
    
    try {
      // 准备查询参数
      const params = {
        keyword: searchParams.keyword || '',
        city: searchParams.city || '',
        starLevel: filters.starLevel,
        minPrice: filters.priceRange ? filters.priceRange.split('-')[0] : '',
        maxPrice: filters.priceRange ? filters.priceRange.split('-')[1] : ''
      };
      
      // 调用API搜索酒店
      const result = await searchHotelsAPI(params);
      
      // 确保 result 是数组
      const hotelResult = Array.isArray(result) ? result : [];
      
      if (isLoadMore) {
        // 加载更多：检查是否有新数据
        if (hotelResult.length === 0) {
          message.info('没有更多数据了');
          return;
        }
        
        // 避免重复添加：检查新数据的ID是否已存在
        const existingIds = new Set(hotels.map(h => h.id));
        const newHotels = hotelResult.filter(h => !existingIds.has(h.id));
        
        if (newHotels.length === 0) {
          message.info('没有更多数据了');
          return;
        }
        
        setCurrentPage(prev => prev + 1);
        setHotels(prev => [...prev, ...newHotels]);
      } else {
        // 重新加载
        setHotels(hotelResult);
      }
      
    } catch (error) {
      message.error(error.message || '加载失败，请重试');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // 应用筛选
  const applyFilters = () => {
    loadHotels();
  };

  // 跳转到酒店详情
  const goToHotelDetail = (id) => {
    navigate(`/detail/${id}`);
  };

  // 初始加载
  useEffect(() => {
    loadHotels();
  }, []);

  // 监听筛选变化
  useEffect(() => {
    // 筛选变化时重新加载
  }, [filters]);

  return (
    <div className="hotel-list-container">
      {/* 筛选头部 */}
      <div className="filter-header">
        <div className="filter-options">
          <div className="filter-item">
            <span>星级：</span>
            <Select
              value={filters.starLevel}
              onChange={(value) => setFilters(prev => ({ ...prev, starLevel: value }))}
              style={{ width: 120 }}
            >
              {starLevelOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </div>
          
          <div className="filter-item">
            <span>价格：</span>
            <Select
              value={filters.priceRange}
              onChange={(value) => setFilters(prev => ({ ...prev, priceRange: value }))}
              style={{ width: 150 }}
            >
              {priceRangeOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </div>
          
          <Button 
            type="primary" 
            onClick={applyFilters}
            style={{ marginLeft: 20 }}
          >
            应用筛选
          </Button>
        </div>
      </div>
      
      {/* 酒店列表 */}
      <div className="hotel-list">
        {loading ? (
          <div className="loading-container">
            <Spin size="large" />
            <p>加载中...</p>
          </div>
        ) : hotels.length === 0 ? (
          <div className="empty-container">
            <span className="empty-icon">🏨</span>
            <p>暂无符合条件的酒店</p>
            <Button type="primary" onClick={() => navigate('/customer')}>
              返回搜索
            </Button>
          </div>
        ) : (
          hotels.map(hotel => (
            <Card 
              key={hotel.id}
              className="hotel-item"
              hoverable
              cover={
                <div className="hotel-image">
                  <img 
                    src={Array.isArray(hotel.images) && hotel.images.length > 0 ? hotel.images[0] : 'https://via.placeholder.com/400x300'} 
                    alt={hotel.name?.zh || hotel.name || '酒店'}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/400x300';
                    }}
                  />
                </div>
              }
              actions={[
                <Button 
                  key="book" 
                  type="primary" 
                  onClick={() => goToHotelDetail(hotel.id)}
                >
                  查看详情
                </Button>
              ]}
            >
              <div className="hotel-info">
                <div className="hotel-name">
                  <h3>{hotel.name?.zh || hotel.name || '未知酒店'}</h3>
                  <Rate disabled defaultValue={hotel.starLevel || 3} style={{ marginLeft: 10 }} />
                </div>
                
                <div className="hotel-address">
                  <span className="icon">📍</span>
                  {hotel.address || '未知地址'}
                </div>
                
                <div className="hotel-facilities">
                  {hotel.amenities && hotel.amenities.length > 0 ? (
                    hotel.amenities.slice(0, 3).map((amenity, index) => (
                      <span key={index} className="facility-tag">
                        {amenity}
                      </span>
                    ))
                  ) : (
                    <span className="no-facilities">暂无设施信息</span>
                  )}
                </div>
                
                <div className="hotel-price">
                  <span className="price">¥{hotel.minPrice || 0}</span>
                  <span className="price-unit">起/晚</span>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
      
      {/* 加载更多 */}
      {hotels.length > 0 && !loading && (
        <div className="load-more">
          <Button 
            onClick={() => loadHotels(true)}
            loading={loadingMore}
          >
            {loadingMore ? '加载中...' : '加载更多'}
          </Button>
        </div>
      )}
      
      <style jsx>{`
        .hotel-list-container {
          min-height: 100vh;
          background-color: #f5f5f5;
          padding: 20px 0;
        }
        
        .filter-header {
          background-color: white;
          padding: 20px 32px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          margin-bottom: 20px;
        }
        
        .filter-options {
          display: flex;
          align-items: center;
        }
        
        .filter-item {
          display: flex;
          align-items: center;
          margin-right: 40px;
        }
        
        .filter-item span {
          margin-right: 10px;
          font-size: 16px;
          color: #333;
        }
        
        .hotel-list {
          padding: 0 32px;
        }
        
        .hotel-item {
          margin-bottom: 24px;
          border-radius: 12px;
          overflow: hidden;
          transition: all 0.3s ease;
        }
        
        .hotel-item:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
        }
        
        .hotel-image {
          width: 320px;
          height: 220px;
          overflow: hidden;
          float: left;
          margin-right: 24px;
        }
        
        .hotel-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }
        
        .hotel-item:hover .hotel-image img {
          transform: scale(1.05);
        }
        
        .hotel-info {
          overflow: hidden;
          padding: 24px 28px;
        }
        
        .hotel-name {
          display: flex;
          align-items: center;
          margin-bottom: 16px;
        }
        
        .hotel-name h3 {
          font-size: 22px;
          font-weight: 600;
          color: #333;
          margin: 0;
        }
        
        .hotel-address {
          display: flex;
          align-items: center;
          margin-bottom: 16px;
          font-size: 15px;
          color: #666;
        }
        
        .hotel-address .icon {
          margin-right: 8px;
          font-size: 14px;
        }
        
        .hotel-facilities {
          margin-bottom: 20px;
        }
        
        .facility-tag {
          display: inline-block;
          padding: 4px 12px;
          background-color: #f0f0f0;
          border-radius: 12px;
          font-size: 13px;
          color: #666;
          margin-right: 10px;
          margin-bottom: 8px;
        }
        
        .no-facilities {
          font-size: 13px;
          color: #999;
          font-style: italic;
        }
        
        .hotel-price {
          display: flex;
          align-items: baseline;
          margin-top: 20px;
        }
        
        .hotel-price .price {
          font-size: 24px;
          font-weight: 700;
          color: #ff4d4f;
          margin-right: 8px;
        }
        
        .hotel-price .price-unit {
          font-size: 14px;
          color: #999;
        }
        
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 0;
        }
        
        .loading-container p {
          margin-top: 16px;
          font-size: 16px;
          color: #666;
        }
        
        .empty-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 0;
          text-align: center;
        }
        
        .empty-icon {
          font-size: 64px;
          margin-bottom: 20px;
        }
        
        .empty-container p {
          font-size: 16px;
          color: #999;
          margin-bottom: 24px;
        }
        
        .load-more {
          display: flex;
          justify-content: center;
          padding: 40px 0;
        }
        
        /* 响应式样式 */
        @media (max-width: 768px) {
          .filter-header {
            padding: 10px 16px;
          }
          
          .filter-options {
            flex-wrap: wrap;
            gap: 12px;
          }
          
          .filter-item {
            margin-right: 0;
            margin-bottom: 12px;
          }
          
          .hotel-list {
            padding: 0 16px;
          }
          
          .hotel-item {
            margin-bottom: 16px;
          }
          
          .hotel-image {
            width: 100%;
            height: 180px;
            float: none;
            margin-right: 0;
            margin-bottom: 16px;
          }
          
          .hotel-info {
            padding: 16px;
          }
          
          .hotel-name h3 {
            font-size: 18px;
          }
          
          .hotel-address {
            font-size: 14px;
          }
          
          .hotel-price .price {
            font-size: 20px;
          }
          
          .load-more {
            padding: 30px 0;
          }
        }
      `}</style>
    </div>
  );
};

export default CustomerHotelList;