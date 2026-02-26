const { Hotel, User } = require('../models');

async function checkHotel51() {
  try {
    console.log('=== 检查酒店 ID: 51 ===');
    
    // 检查酒店 ID: 51
    const hotel = await Hotel.findByPk(51);
    if (hotel) {
      console.log(`酒店名称: ${hotel.name.zh}`);
      console.log(`酒店 ID: ${hotel.id}`);
      console.log(`创建者 ID: ${hotel.createdBy}`);
      console.log(`酒店状态: ${hotel.status}`);
      
      // 检查创建者信息
      if (hotel.createdBy) {
        const creator = await User.findByPk(hotel.createdBy);
        if (creator) {
          console.log(`\n创建者信息:`);
          console.log(`用户名: ${creator.username}`);
          console.log(`邮箱: ${creator.email}`);
          console.log(`角色: ${creator.role}`);
        } else {
          console.log(`\n创建者不存在`);
        }
      }
    } else {
      console.log('酒店不存在');
    }
    
  } catch (error) {
    console.error('检查酒店失败:', error);
  }
}

checkHotel51();
