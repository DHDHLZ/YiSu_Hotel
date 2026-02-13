const { sequelize } = require('./config/db');
const { Hotel } = require('./models');

async function checkHotelImages() {
  try {
    console.log('连接数据库...');
    await sequelize.authenticate();
    console.log('数据库连接成功');
    
    console.log('\n查询所有酒店数据...');
    const hotels = await Hotel.findAll({ raw: true });
    
    console.log('酒店数量:', hotels.length);
    hotels.forEach((hotel, index) => {
      console.log(`\n酒店 ${index + 1}:`);
      console.log('ID:', hotel.id);
      console.log('名称:', hotel.name.zh);
      console.log('城市:', hotel.city);
      console.log('状态:', hotel.status);
      console.log('图片数量:', hotel.images ? hotel.images.length : 0);
      console.log('图片:', hotel.images || '[]');
    });
    
  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await sequelize.close();
  }
}

checkHotelImages();
