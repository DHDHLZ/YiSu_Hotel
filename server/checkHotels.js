const { Hotel } = require('./models');

async function checkHotels() {
  try {
    console.log('正在查询酒店数据...');
    const hotels = await Hotel.findAll();
    console.log('酒店总数:', hotels.length);
    
    if (hotels.length > 0) {
      console.log('\n酒店详情:');
      hotels.forEach((hotel, index) => {
        console.log(`${index + 1}. ${hotel.name.zh} - 状态: ${hotel.status} - 创建者: ${hotel.createdBy}`);
      });
    } else {
      console.log('数据库中暂无酒店数据');
    }
  } catch (error) {
    console.error('查询出错:', error.message);
  } finally {
    process.exit();
  }
}

checkHotels();