const { Hotel } = require('./models');

(async () => {
  try {
    console.log('=== 检查酒店数据 ===');
    const hotels = await Hotel.findAll();
    console.log('酒店数量:', hotels.length);
    
    if (hotels.length > 0) {
      hotels.forEach(h => {
        console.log(`ID: ${h.id}, 名称: ${h.name?.zh}, 状态: ${h.status}, 城市: ${h.city}`);
      });
    } else {
      console.log('数据库中没有酒店数据');
    }
  } catch (error) {
    console.error('检查酒店数据时出错:', error.message);
  }
})();
