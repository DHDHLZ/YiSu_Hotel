const { Hotel } = require('./models');

(async () => {
  try {
    console.log('=== 检查北京市酒店详细信息 ===');
    
    // 搜索北京的酒店
    const beijingHotels = await Hotel.findAll();
    
    // 筛选出北京的酒店并显示详细信息
    const beijingFiltered = beijingHotels.filter(hotel => {
      const hotelData = hotel.toJSON();
      return hotelData.city === '北京';
    });
    
    console.log('北京酒店数量:', beijingFiltered.length);
    
    if (beijingFiltered.length > 0) {
      console.log('\n北京酒店详细信息:');
      beijingFiltered.forEach(hotel => {
        const hotelData = hotel.toJSON();
        console.log(`ID: ${hotelData.id}, 名称: ${hotelData.name.zh}, 城市: ${hotelData.city}`);
        console.log(`状态: ${hotelData.status}, 下线日期: ${hotelData.offlineDate}, 恢复日期: ${hotelData.restoreDate}`);
        console.log(`创建时间: ${hotelData.createdAt}, 更新时间: ${hotelData.updatedAt}`);
        console.log('---');
      });
    }
    
  } catch (error) {
    console.error('检查酒店数据时出错:', error.message);
  }
})();
