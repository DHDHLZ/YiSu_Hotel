const { sequelize } = require('./server/config/db');
const Hotel = require('./server/models/Hotel');


async function checkHotelCreator() {
  try {
    // 测试数据库连接
    await sequelize.authenticate();
    console.log('数据库连接成功');
    
    // 查询酒店 1039 的创建者
    const hotel = await Hotel.findByPk(1039, {
      attributes: ['id', 'name', 'createdBy', 'status']
    });
    
    if (hotel) {
      console.log('酒店信息:');
      console.log(`ID: ${hotel.id}`);
      console.log(`名称: ${hotel.name.zh}`);
      console.log(`创建者: ${hotel.createdBy}`);
      console.log(`状态: ${hotel.status}`);
    } else {
      console.log('酒店 1039 不存在');
    }
    
  } catch (error) {
    console.error('错误:', error);
  } finally {
    // 关闭数据库连接
    await sequelize.close();
  }
}

checkHotelCreator();
