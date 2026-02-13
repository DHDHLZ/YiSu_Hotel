import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, DatePicker, message } from 'antd';
import { useHotel } from '../../context';

const { RangePicker } = DatePicker;

const CustomerHome = () => {
  const navigate = useNavigate();
  const { updateSearchParams } = useHotel();
  
  const [formData, setFormData] = useState({
    keyword: '',
    location: '北京市',
    checkIn: '',
    checkOut: ''
  });
  
  // 快捷标签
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
  
  // 热门城市列表
  const hotCities = [
    { id: 1, name: '北京市' },
    { id: 2, name: '上海市' },
    { id: 3, name: '广州市' },
    { id: 4, name: '深圳市' },
    { id: 5, name: '杭州市' },
    { id: 6, name: '成都市' },
    { id: 7, name: '重庆市' },
    { id: 8, name: '武汉市' }
  ];

  // 处理日期选择
  const handleDateChange = (dates, dateStrings) => {
    if (dates) {
      setFormData(prev => ({
        ...prev,
        checkIn: dateStrings[0],
        checkOut: dateStrings[1]
      }));
    }
  };

  // 处理快捷标签点击
  const selectQuickTag = (tag) => {
    setFormData(prev => ({
      ...prev,
      keyword: tag.name
    }));
  };

  // 处理城市选择
  const selectCity = (city) => {
    setFormData(prev => ({
      ...prev,
      location: city.name
    }));
  };

  // 搜索酒店
  const searchHotels = () => {
    // 验证表单
    if (!formData.checkIn || !formData.checkOut) {
      message.error('请选择入住和离店日期');
      return;
    }
    
    // 验证离店日期是否晚于入住日期
    if (new Date(formData.checkOut) <= new Date(formData.checkIn)) {
      message.error('离店日期必须晚于入住日期');
      return;
    }
    
    // 提取城市名称（从location中提取，如"北京市朝阳区"提取"北京市"）
    let cityName = formData.location;
    if (cityName.includes('市')) {
      cityName = cityName.substring(0, cityName.indexOf('市') + 1);
    }
    
    // 更新搜索参数
    updateSearchParams({
      keyword: formData.keyword,
      city: cityName,
      location: formData.location,
      checkIn: formData.checkIn,
      checkOut: formData.checkOut
    });
    
    // 跳转到酒店列表页
    navigate('/customer/list');
  };

  return (
    <div className="home-container">
      {/* 核心查询区域 */}
      <div className="search-container">
        {/* 当前地点 */}
        <div className="location-section">
          <span className="icon">📍</span>
          <span>{formData.location}</span>
          <span className="arrow">▼</span>
        </div>
        
        {/* 关键词搜索 */}
        <div className="search-input">
          <span className="icon">🔍</span>
          <Input
            placeholder="请输入酒店名称、地标或商圈"
            value={formData.keyword}
            onChange={(e) => setFormData(prev => ({ ...prev, keyword: e.target.value }))}
            size="large"
          />
        </div>
        
        {/* 日期选择 */}
        <div className="date-section">
          <RangePicker
            style={{ width: '100%' }}
            size="large"
            onChange={handleDateChange}
            placeholder={['入住日期', '离店日期']}
          />
        </div>
        
        {/* 快捷标签 */}
        <div className="quick-tags">
          {quickTags.map(tag => (
            <div 
              key={tag.id}
              className="quick-tag"
              onClick={() => selectQuickTag(tag)}
            >
              <span className="tag-icon">{tag.icon}</span>
              <span>{tag.name}</span>
            </div>
          ))}
        </div>
        
        {/* 查询按钮 */}
        <Button 
          type="primary" 
          className="search-btn"
          size="large"
          onClick={searchHotels}
        >
          搜索酒店
        </Button>
      </div>
      
      {/* 热门城市 */}
      <div className="hot-cities-section">
        <h3>热门城市</h3>
        <div className="cities-list">
          {hotCities.map(city => (
            <div 
              key={city.id}
              className="city-item"
              onClick={() => selectCity(city)}
            >
              {city.name}
            </div>
          ))}
        </div>
      </div>
      
      <style jsx>{`
        .home-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #f0f2f5 0%, #e6f7ff 100%);
          padding-top: 80px;
        }
        
        .search-container {
          margin: 0 auto 40px;
          padding: 40px 48px;
          box-shadow: 0 12px 48px rgba(0, 0, 0, 0.12);
          max-width: 1000px;
          background-color: white;
          border-radius: 16px;
        }
        
        .location-section {
          display: flex;
          align-items: center;
          padding: 20px 24px;
          border-bottom: 1px solid #f0f0f0;
          margin-bottom: 20px;
        }
        
        .location-section .icon {
          margin-right: 12px;
          font-size: 18px;
        }
        
        .location-section span {
          font-size: 18px;
          color: #333;
        }
        
        .location-section .arrow {
          margin-left: auto;
          color: #999;
          font-size: 12px;
        }
        
        .search-input {
          position: relative;
          margin-bottom: 20px;
          padding: 0 24px;
        }
        
        .search-input .icon {
          position: absolute;
          left: 32px;
          top: 50%;
          transform: translateY(-50%);
          color: #999;
          font-size: 16px;
          z-index: 1;
        }
        
        .search-input .ant-input {
          padding-left: 40px;
          border-radius: 12px;
          height: 56px;
          font-size: 18px;
        }
        
        .date-section {
          margin-bottom: 30px;
          padding: 0 24px;
        }
        
        .date-section .ant-picker {
          border-radius: 12px;
          height: 56px;
          font-size: 16px;
        }
        
        .quick-tags {
          display: grid;
          grid-template-columns: repeat(8, 1fr);
          gap: 20px;
          margin-bottom: 30px;
          padding: 0 24px;
        }
        
        .quick-tag {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px 20px;
          background-color: #f9f9f9;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .quick-tag:hover {
          background-color: #e6f7ff;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(24, 144, 255, 0.1);
        }
        
        .tag-icon {
          font-size: 28px;
          margin-bottom: 12px;
        }
        
        .quick-tag span:last-child {
          font-size: 15px;
          color: #333;
        }
        
        .search-btn {
          width: calc(100% - 48px);
          margin: 0 24px;
          height: 60px;
          font-size: 20px;
          font-weight: 600;
          border-radius: 12px;
          background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
          border: none;
        }
        
        .search-btn:hover {
          background: linear-gradient(135deg, #096dd9 0%, #0050b3 100%);
        }
        
        .hot-cities-section {
          max-width: 1000px;
          margin: 0 auto 40px;
          padding: 0 24px;
        }
        
        .hot-cities-section h3 {
          font-size: 20px;
          font-weight: 600;
          color: #333;
          margin-bottom: 20px;
        }
        
        .cities-list {
          display: grid;
          grid-template-columns: repeat(8, 1fr);
          gap: 16px;
        }
        
        .city-item {
          padding: 16px 20px;
          background-color: white;
          border-radius: 8px;
          text-align: center;
          font-size: 15px;
          color: #333;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }
        
        .city-item:hover {
          background-color: #e6f7ff;
          color: #1890ff;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(24, 144, 255, 0.15);
        }
        
        /* 响应式样式 */
        @media (max-width: 768px) {
          .home-container {
            padding-top: 40px;
          }
          
          .search-container {
            margin: 0 12px 24px;
            padding: 20px 16px;
            border-radius: 12px;
          }
          
          .location-section {
            padding: 12px 16px;
            margin-bottom: 16px;
          }
          
          .location-section span {
            font-size: 16px;
          }
          
          .search-input {
            padding: 0 16px;
            margin-bottom: 16px;
          }
          
          .search-input .icon {
            left: 24px;
          }
          
          .search-input .ant-input {
            padding-left: 36px;
            height: 48px;
            font-size: 16px;
          }
          
          .date-section {
            padding: 0 16px;
            margin-bottom: 20px;
          }
          
          .date-section .ant-picker {
            height: 48px;
            font-size: 14px;
          }
          
          .quick-tags {
            grid-template-columns: repeat(4, 1fr);
            gap: 12px;
            padding: 0 16px;
            margin-bottom: 20px;
          }
          
          .quick-tag {
            padding: 14px 10px;
            border-radius: 10px;
          }
          
          .tag-icon {
            font-size: 20px;
            margin-bottom: 6px;
          }
          
          .quick-tag span:last-child {
            font-size: 11px;
          }
          
          .search-btn {
            width: calc(100% - 32px);
            margin: 0 16px;
            height: 48px;
            font-size: 16px;
          }
          
          .hot-cities-section {
            padding: 0 16px;
            margin-bottom: 24px;
          }
          
          .hot-cities-section h3 {
            font-size: 18px;
            margin-bottom: 16px;
          }
          
          .cities-list {
            grid-template-columns: repeat(4, 1fr);
            gap: 10px;
          }
          
          .city-item {
            padding: 12px 16px;
            font-size: 13px;
          }
        }
      `}</style>
    </div>
  );
};

export default CustomerHome;