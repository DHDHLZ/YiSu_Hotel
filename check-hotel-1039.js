const { Hotel } = require('./server/models');

async function checkHotel1039() {
  try {
    console.log('=== 检查酒店ID 1039 ===');
    
    const hotel = await Hotel.findByPk(1039);
    
    if (hotel) {
      console.log('酒店存在:');
      console.log('ID:', hotel.id);
      console.log('名称:', hotel.name);
      console.log('状态:', hotel.status);
      console.log('创建者:', hotel.createdBy);
      console.log('创建时间:', hotel.createdAt);
    } else {
      console.log('酒店不存在');
    }
    
  } catch (error) {
    console.error('检查酒店失败:', error.message);
  }
}

checkHotel1039();