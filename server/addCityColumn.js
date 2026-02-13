const { sequelize } = require('./config/db');

async function addCityColumn() {
  try {
    console.log('正在添加city列...');
    
    // 检查city列是否已存在
    const [results] = await sequelize.query("PRAGMA table_info(hotels)");
    const hasCityColumn = results.some(row => row.name === 'city');
    
    if (hasCityColumn) {
      console.log('city列已存在，无需添加');
    } else {
      // 添加city列
      await sequelize.query("ALTER TABLE hotels ADD COLUMN city VARCHAR(50)");
      console.log('city列添加成功');
    }
    
    // 更新现有酒店的城市
    const hotels = await sequelize.query("SELECT id, address FROM hotels", { type: sequelize.QueryTypes.SELECT });
    console.log(`找到 ${hotels.length} 个酒店`);
    
    for (const hotel of hotels) {
      let city = '';
      if (hotel.address.includes('武汉')) {
        city = '武汉市';
      } else if (hotel.address.includes('北京')) {
        city = '北京市';
      } else if (hotel.address.includes('上海')) {
        city = '上海市';
      } else if (hotel.address.includes('广州')) {
        city = '广州市';
      } else if (hotel.address.includes('深圳')) {
        city = '深圳市';
      } else if (hotel.address.includes('杭州')) {
        city = '杭州市';
      } else if (hotel.address.includes('成都')) {
        city = '成都市';
      } else if (hotel.address.includes('重庆')) {
        city = '重庆市';
      } else if (hotel.address.includes('南京')) {
        city = '南京市';
      } else if (hotel.address.includes('西安')) {
        city = '西安市';
      } else if (hotel.address.includes('天津')) {
        city = '天津市';
      } else if (hotel.address.includes('郑州')) {
        city = '郑州市';
      } else if (hotel.address.includes('长沙')) {
        city = '长沙市';
      } else if (hotel.address.includes('青岛')) {
        city = '青岛市';
      } else if (hotel.address.includes('大连')) {
        city = '大连市';
      } else if (hotel.address.includes('厦门')) {
        city = '厦门市';
      } else if (hotel.address.includes('宁波')) {
        city = '宁波市';
      } else if (hotel.address.includes('无锡')) {
        city = '无锡市';
      } else if (hotel.address.includes('沈阳')) {
        city = '沈阳市';
      } else if (hotel.address.includes('长春')) {
        city = '长春市';
      } else if (hotel.address.includes('哈尔滨')) {
        city = '哈尔滨市';
      } else if (hotel.address.includes('济南')) {
        city = '济南市';
      } else if (hotel.address.includes('福州')) {
        city = '福州市';
      } else if (hotel.address.includes('合肥')) {
        city = '合肥市';
      } else if (hotel.address.includes('南昌')) {
        city = '南昌市';
      } else if (hotel.address.includes('石家庄')) {
        city = '石家庄市';
      } else if (hotel.address.includes('太原')) {
        city = '太原市';
      } else if (hotel.address.includes('呼和浩特')) {
        city = '呼和浩特市';
      } else if (hotel.address.includes('南宁')) {
        city = '南宁市';
      } else if (hotel.address.includes('海口')) {
        city = '海口市';
      } else if (hotel.address.includes('三亚')) {
        city = '三亚市';
      } else if (hotel.address.includes('贵阳')) {
        city = '贵阳市';
      } else if (hotel.address.includes('昆明')) {
        city = '昆明市';
      } else if (hotel.address.includes('拉萨')) {
        city = '拉萨市';
      } else if (hotel.address.includes('兰州')) {
        city = '兰州市';
      } else if (hotel.address.includes('西宁')) {
        city = '西宁市';
      } else if (hotel.address.includes('银川')) {
        city = '银川市';
      } else if (hotel.address.includes('乌鲁木齐')) {
        city = '乌鲁木齐市';
      } else if (hotel.address.includes('香港')) {
        city = '香港';
      } else if (hotel.address.includes('澳门')) {
        city = '澳门';
      }
      
      if (city) {
        await sequelize.query("UPDATE hotels SET city = ? WHERE id = ?", {
          replacements: [city, hotel.id]
        });
        console.log(`酒店 ${hotel.id} 更新城市: ${city}`);
      }
    }
    
    console.log('更新完成！');
  } catch (error) {
    console.error('更新出错:', error.message);
  } finally {
    process.exit();
  }
}

addCityColumn();