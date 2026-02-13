const { Hotel } = require('./models');

async function updateHotelsWithCity() {
  try {
    console.log('正在更新酒店数据...');
    
    // 获取所有酒店
    const hotels = await Hotel.findAll();
    console.log(`找到 ${hotels.length} 个酒店`);
    
    for (const hotel of hotels) {
      const hotelData = hotel.toJSON();
      console.log(`酒店: ${hotelData.name.zh}`);
      console.log(`地址: ${hotelData.address}`);
      
      // 从地址中提取城市
      let city = '';
      if (hotelData.address.includes('武汉')) {
        city = '武汉市';
      } else if (hotelData.address.includes('北京')) {
        city = '北京市';
      } else if (hotelData.address.includes('上海')) {
        city = '上海市';
      } else if (hotelData.address.includes('广州')) {
        city = '广州市';
      } else if (hotelData.address.includes('深圳')) {
        city = '深圳市';
      } else if (hotelData.address.includes('杭州')) {
        city = '杭州市';
      } else if (hotelData.address.includes('成都')) {
        city = '成都市';
      } else if (hotelData.address.includes('重庆')) {
        city = '重庆市';
      } else if (hotelData.address.includes('南京')) {
        city = '南京市';
      } else if (hotelData.address.includes('西安')) {
        city = '西安市';
      } else if (hotelData.address.includes('天津')) {
        city = '天津市';
      } else if (hotelData.address.includes('郑州')) {
        city = '郑州市';
      } else if (hotelData.address.includes('长沙')) {
        city = '长沙市';
      } else if (hotelData.address.includes('青岛')) {
        city = '青岛市';
      } else if (hotelData.address.includes('大连')) {
        city = '大连市';
      } else if (hotelData.address.includes('厦门')) {
        city = '厦门市';
      } else if (hotelData.address.includes('宁波')) {
        city = '宁波市';
      } else if (hotelData.address.includes('无锡')) {
        city = '无锡市';
      } else if (hotelData.address.includes('沈阳')) {
        city = '沈阳市';
      } else if (hotelData.address.includes('长春')) {
        city = '长春市';
      } else if (hotelData.address.includes('哈尔滨')) {
        city = '哈尔滨市';
      } else if (hotelData.address.includes('济南')) {
        city = '济南市';
      } else if (hotelData.address.includes('福州')) {
        city = '福州市';
      } else if (hotelData.address.includes('合肥')) {
        city = '合肥市';
      } else if (hotelData.address.includes('南昌')) {
        city = '南昌市';
      } else if (hotelData.address.includes('石家庄')) {
        city = '石家庄市';
      } else if (hotelData.address.includes('太原')) {
        city = '太原市';
      } else if (hotelData.address.includes('呼和浩特')) {
        city = '呼和浩特市';
      } else if (hotelData.address.includes('南宁')) {
        city = '南宁市';
      } else if (hotelData.address.includes('海口')) {
        city = '海口市';
      } else if (hotelData.address.includes('三亚')) {
        city = '三亚市';
      } else if (hotelData.address.includes('贵阳')) {
        city = '贵阳市';
      } else if (hotelData.address.includes('昆明')) {
        city = '昆明市';
      } else if (hotelData.address.includes('拉萨')) {
        city = '拉萨市';
      } else if (hotelData.address.includes('兰州')) {
        city = '兰州市';
      } else if (hotelData.address.includes('西宁')) {
        city = '西宁市';
      } else if (hotelData.address.includes('银川')) {
        city = '银川市';
      } else if (hotelData.address.includes('乌鲁木齐')) {
        city = '乌鲁木齐市';
      } else if (hotelData.address.includes('香港')) {
        city = '香港';
      } else if (hotelData.address.includes('澳门')) {
        city = '澳门';
      }
      
      if (city) {
        hotel.city = city;
        await hotel.save();
        console.log(`更新城市: ${city}`);
      } else {
        console.log('无法从地址中提取城市，请手动设置');
      }
      console.log('---');
    }
    
    console.log('更新完成！');
  } catch (error) {
    console.error('更新出错:', error.message);
  } finally {
    process.exit();
  }
}

updateHotelsWithCity();