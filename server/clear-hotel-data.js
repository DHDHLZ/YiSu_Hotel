const { Hotel, RoomType, Discount } = require('./models');

async function clearHotelData() {
  try {
    console.log('=== 开始清空酒店数据 ===\n');
    
    // 首先删除所有房间类型
    console.log('正在删除所有房间类型...');
    const roomTypeCount = await RoomType.destroy({
      where: {}
    });
    console.log(`已删除 ${roomTypeCount} 条房间类型数据\n`);
    
    // 然后删除所有折扣
    console.log('正在删除所有折扣...');
    const discountCount = await Discount.destroy({
      where: {}
    });
    console.log(`已删除 ${discountCount} 条折扣数据\n`);
    
    // 最后删除所有酒店
    console.log('正在删除所有酒店...');
    const hotelCount = await Hotel.destroy({
      where: {}
    });
    console.log(`已删除 ${hotelCount} 条酒店数据\n`);
    
    console.log('=== 酒店数据清空完成 ===');
    console.log('现在您可以登录商家账号创建新的酒店数据了。');
    
    process.exit(0);
  } catch (error) {
    console.error('清空酒店数据失败:', error);
    process.exit(1);
  }
}

clearHotelData();