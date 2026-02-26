import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Typography, Spin, Button, Checkbox, Slider, Divider, Empty, Collapse } from 'antd';
import { ArrowLeftOutlined, SearchOutlined, StarOutlined, TagsOutlined, DollarOutlined, DownOutlined, UpOutlined } from '@ant-design/icons';
import { searchHotels } from '../../services/hotel';
import './HotelList.css';

const { Title, Text } = Typography;
const { Panel } = Collapse;

const HotelList = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [hotels, setHotels] = useState([]);
  const [filteredHotels, setFilteredHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useState({
    keyword: '',
    city: '',
    location: '',
    checkIn: '',
    checkOut: ''
  });
  
  // 筛选状态
  const [filters, setFilters] = useState({
    starLevels: [], // 选中的星级
    priceRange: [0, 2000], // 价格范围
    tags: [] // 选中的标签
  });
  
  // 折叠状态
  const [activeKey, setActiveKey] = useState(['1']);
  
  // 快捷标签定义
  const quickTags = [
    { id: 1, name: '亲子酒店', icon: '👶' },
    { id: 2, name: '豪华酒店', icon: '👑' },
    { id: 3, name: '免费停车', icon: '🚗' },
    { id: 4, name: '靠近地铁', icon: '🚇' },
    { id: 5, name: '可携宠物', icon: '🐶' },
    { id: 6, name: '温泉酒店', icon: '♨️' },
    { id: 7, name: '海景房', icon: '🌊' },
    { id: 8, name: '会议室', icon: '🏢' }
  ];

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const keyword = params.get('keyword') || '';
    const city = params.get('city') || '';
    const locationParam = params.get('location') || '';
    const checkIn = params.get('checkIn') || '';
    const checkOut = params.get('checkOut') || '';
    
    // 获取标签参数
    const tags = params.getAll('tags');

    const newSearchParams = {
      keyword,
      city,
      location: locationParam,
      checkIn,
      checkOut
    };

    setSearchParams(newSearchParams);
    
    // 更新标签筛选
    if (tags.length > 0) {
      setFilters(prev => ({
        ...prev,
        tags
      }));
    }
    
    fetchHotels(newSearchParams);
  }, [location.search]);

  const fetchHotels = async (params) => {
    setLoading(true);
    try {
      // 构建包含筛选条件的参数
      const searchParams = {
        ...params,
        tags: filters.tags
      };
      
      const hotelList = await searchHotels(searchParams);
      if (Array.isArray(hotelList)) {
        setHotels(hotelList);
        setFilteredHotels(hotelList);
      } else {
        setHotels([]);
        setFilteredHotels([]);
      }
    } catch (error) {
      console.error('搜索酒店失败:', error);
      setHotels([]);
      setFilteredHotels([]);
    } finally {
      setLoading(false);
    }
  };
  
  // 筛选酒店
  useEffect(() => {
    if (hotels.length === 0) return;
    
    let result = [...hotels];
    
    // 星级筛选
    if (filters.starLevels.length > 0) {
      result = result.filter(hotel => filters.starLevels.includes(hotel.starLevel));
    }
    
    // 价格筛选
    result = result.filter(hotel => {
      const price = hotel.minPrice || 0;
      return price >= filters.priceRange[0] && price <= filters.priceRange[1];
    });
    
    // 标签筛选
    if (filters.tags.length > 0) {
      result = result.filter(hotel => {
        const hotelTags = hotel.tags || [];
        return filters.tags.some(tag => hotelTags.includes(tag));
      });
    }
    
    setFilteredHotels(result);
  }, [hotels, filters]);
  
  // 当筛选条件变化时重新获取数据
  useEffect(() => {
    if (searchParams.checkIn && searchParams.checkOut) {
      fetchHotels(searchParams);
    }
  }, [filters]);

  const handleHotelClick = (id) => {
    navigate(`/detail/${id}`);
  };

  const handleBack = () => {
    navigate('/customer');
  };
  
  // 处理星级筛选变化
  const handleStarLevelChange = (checkedValues) => {
    setFilters(prev => ({
      ...prev,
      starLevels: checkedValues
    }));
  };
  
  // 处理价格范围变化
  const handlePriceRangeChange = (value) => {
    setFilters(prev => ({
      ...prev,
      priceRange: value
    }));
  };
  
  // 处理标签筛选变化
  const handleTagChange = (checkedValues) => {
    setFilters(prev => ({
      ...prev,
      tags: checkedValues
    }));
  };
  
  // 处理折叠面板变化
  const handleCollapseChange = (key) => {
    setActiveKey(key);
  };

  return (
    <div className="hotel-list-container">
      {/* 顶部导航栏 */}
      <div className="hotel-list-header">
        <div className="header-content">
          <Button 
            icon={<ArrowLeftOutlined />} 
            onClick={handleBack}
            className="back-button"
            size="large"
          >
            返回搜索
          </Button>
          <div className="header-info">
            <Title level={2} className="list-title">{searchParams.city}酒店列表</Title>
            <Text className="list-subtitle">
              入住: {searchParams.checkIn} 退房: {searchParams.checkOut}
              {searchParams.keyword && ` · ${searchParams.keyword}`}
            </Text>
          </div>
        </div>
      </div>
      
      {/* 顶部折叠筛选区域 */}
      <div className="filter-collapse-container">
        <Collapse 
          activeKey={activeKey} 
          onChange={handleCollapseChange}
          className="filter-collapse"
          expandIcon={({ isActive }) => isActive ? <UpOutlined /> : <DownOutlined />}
          items={[
            {
              key: '1',
              label: <><StarOutlined /> 酒店星级</>,
              children: (
                <div className="filter-section-content">
                  <Checkbox.Group 
                    options={[
                      { label: '经济型', value: 1 },
                      { label: '二星级', value: 2 },
                      { label: '三星级', value: 3 },
                      { label: '四星级', value: 4 },
                      { label: '五星级', value: 5 }
                    ]}
                    onChange={handleStarLevelChange}
                    className="checkbox-group"
                  />
                </div>
              ),
              className: "filter-panel"
            },
            {
              key: '2',
              label: <><DollarOutlined /> 价格范围</>,
              children: (
                <div className="filter-section-content">
                  <Text className="price-range-text">¥{filters.priceRange[0]} - ¥{filters.priceRange[1]}</Text>
                  <Slider
                    range
                    min={0}
                    max={2000}
                    defaultValue={[0, 2000]}
                    onChange={handlePriceRangeChange}
                    className="price-slider"
                  />
                </div>
              ),
              className: "filter-panel"
            },
            {
              key: '3',
              label: <><TagsOutlined /> 酒店标签</>,
              children: (
                <div className="filter-section-content">
                  <Checkbox.Group 
                    options={quickTags.map(tag => ({ 
                      label: `${tag.icon} ${tag.name}`, 
                      value: tag.name 
                    }))}
                    value={filters.tags}
                    onChange={handleTagChange}
                    className="checkbox-group"
                  />
                </div>
              ),
              className: "filter-panel"
            }
          ]}
        />
      </div>
      
      <div className="hotel-list-content">
        <div className="hotel-list-main">
          <div className="hotel-list-header-bar">
            <Text className="hotel-count">
              共找到 {filteredHotels.length} 家酒店
            </Text>
          </div>
          
          {loading ? (
            <div className="loading-container">
              <Spin size="large" description="正在搜索酒店..." />
            </div>
          ) : filteredHotels.length > 0 ? (
            <Row gutter={[24, 24]} className="hotel-grid">
              {filteredHotels.map(hotel => (
                <Col key={hotel.id} xs={24} sm={12} md={8} lg={6} className="hotel-col">
                  <Card
                    hoverable
                    className="hotel-card"
                    cover={
                      <div className="hotel-card-cover">
                        <img 
                          alt={hotel.name} 
                          src={hotel.images?.[0] || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%20room%20interior%20modern%20design&image_size=landscape_16_9'} 
                          className="hotel-card-image"
                        />
                        <div className="hotel-star-badge">
                          {hotel.starLevel}星级
                        </div>
                      </div>
                    }
                    actions={[
                      <Button type="primary" size="small" onClick={() => handleHotelClick(hotel.id)} className="hotel-detail-button">
                        查看详情
                      </Button>
                    ]}
                  >
                    {/* 酒店标签 */}
                    <div className="hotel-tags">
                      {hotel.tags && Array.isArray(hotel.tags) && hotel.tags.length > 0 ? (
                        hotel.tags.map((tagName, index) => {
                          const tag = quickTags.find(t => t.name === tagName);
                          return (
                            <span key={index} className="hotel-tag">
                              {tag && tag.icon && <span className="tag-icon">{tag.icon}</span>}
                              {tagName}
                            </span>
                          );
                        })
                      ) : null}
                    </div>
                    
                    <div className="hotel-card-content">
                      <Title level={4} className="hotel-card-title">{hotel.name?.zh || hotel.name}</Title>
                      <Text className="hotel-card-address">{hotel.address}</Text>
                    </div>
                    
                    <div className="hotel-price">
                      <Text strong className="hotel-price-value">¥{hotel.minPrice || 388}</Text>
                      <Text className="hotel-price-unit">/晚</Text>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          ) : (
            <div className="empty-container">
              <Empty 
                description={
                  <span>
                    暂无符合条件的酒店
                  </span>
                }
              />
              <Button type="primary" onClick={handleBack} className="back-button">
                返回搜索
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HotelList;