const { Hotel } = require('./models');

(async () => {
  try {
    console.log('=== 检查北京市酒店数据 ===');
    
    // 搜索包含"北京"的酒店
    const beijingHotels = await Hotel.findAll();
    
    console.log('总酒店数量:', beijingHotels.length);
    
    // 筛选出北京的酒店
    const beijingFiltered = beijingHotels.filter(hotel => {
      const hotelData = hotel.toJSON();
      return hotelData.city.includes('北京') || hotelData.address.includes('北京');
    });
    
    console.log('北京相关酒店数量:', beijingFiltered.length);
    
    if (beijingFiltered.length > 0) {
      console.log('\n北京酒店示例:');
      beijingFiltered.slice(0, 10).forEach(hotel => {
        console.log(`ID: ${hotel.id}, 名称: ${hotel.name?.zh}, 城市: ${hotel.city}, 地址: ${hotel.address}`);
      });
    }
    
  } catch (error) {
    console.error('检查酒店数据时出错:', error.message);
  }
})();
