import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Typography, Spin, Button } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { searchHotels } from '../../services/hotel';

const { Title, Text } = Typography;

const HotelList = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useState({
    keyword: '',
    city: '',
    location: '',
    checkIn: '',
    checkOut: ''
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const keyword = params.get('keyword') || '';
    const city = params.get('city') || '';
    const locationParam = params.get('location') || '';
    const checkIn = params.get('checkIn') || '';
    const checkOut = params.get('checkOut') || '';

    const newSearchParams = {
      keyword,
      city,
      location: locationParam,
      checkIn,
      checkOut
    };

    setSearchParams(newSearchParams);
    fetchHotels(newSearchParams);
  }, [location.search]);

  const fetchHotels = async (params) => {
    setLoading(true);
    try {
      const response = await searchHotels(params);
      setHotels(response || []);
    } catch (error) {
      console.error('搜索酒店失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleHotelClick = (id) => {
    navigate(`/detail/${id}`);
  };

  const handleBack = () => {
    navigate('/customer');
  };

  return (
    <div style={{ padding: '20px' }}>
      {/* 返回按钮 */}
      <Button 
        icon={<ArrowLeftOutlined />} 
        onClick={handleBack}
        style={{ marginBottom: 24 }}
      >
        返回搜索
      </Button>

      <Title level={2}>{searchParams.city}酒店列表</Title>
      <Text style={{ display: 'block', marginBottom: 20 }}>
        入住: {searchParams.checkIn} 退房: {searchParams.checkOut}
        {searchParams.keyword && ` · ${searchParams.keyword}`}
      </Text>
      
      {/* 酒店列表 */}
      <Spin spinning={loading}>
        <Row gutter={[16, 16]}>
          {hotels.map(hotel => (
            <Col key={hotel.id} xs={24} sm={12} md={8} lg={6}>
              <Card
                hoverable
                cover={<img alt={hotel.name} src={hotel.images?.[0] || 'https://via.placeholder.com/300x200'} style={{ height: 200, objectFit: 'cover' }} />}
                actions={[
                  <Button type="primary" size="small" onClick={() => handleHotelClick(hotel.id)}>
                    查看详情
                  </Button>
                ]}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <Title level={4} style={{ margin: 0 }}>{hotel.name?.zh || hotel.name}</Title>
                </div>
                <Text type="secondary">{hotel.address}</Text>
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline' }}>
                  <Text strong style={{ fontSize: 18, color: '#ff4d4f' }}>${hotel.minPrice}</Text>
                  <Text type="secondary" style={{ marginLeft: 4 }}>/晚</Text>
                </div>
                <div style={{ marginTop: 8 }}>
                  {hotel.amenities?.slice(0, 3).map((amenity, index) => (
                    <Text key={index} type="secondary" style={{ marginRight: 8 }}>
                      {amenity}
                    </Text>
                  ))}
                </div>
              </Card>
            </Col>
          ))}
        </Row>
        
        {!loading && hotels.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Text>暂无符合条件的酒店</Text>
          </div>
        )}
      </Spin>
    </div>
  );
};

export default HotelList;