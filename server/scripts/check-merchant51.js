const { Hotel, Order, User } = require('../models');

async function checkMerchant51() {
  try {
    console.log('=== 检查商家 merchant51 (ID: 52) ===');
    
    // 检查商家信息
    const merchant = await User.findByPk(52);
    if (merchant) {
      console.log(`商家用户名: ${merchant.username}`);
      console.log(`商家邮箱: ${merchant.email}`);
      console.log(`商家角色: ${merchant.role}`);
    }
    
    // 检查商家的所有酒店
    console.log('\n=== 商家的酒店 ===');
    const hotels = await Hotel.findAll({ where: { createdBy: 52 } });
    console.log(`发现 ${hotels.length} 个酒店`);
    
    for (const hotel of hotels) {
      console.log(`酒店 ID: ${hotel.id}, 名称: ${hotel.name.zh}, 状态: ${hotel.status}`);
      
      // 检查酒店的订单
      const orders = await Order.findAll({ where: { hotelId: hotel.id } });
      console.log(`  订单数量: ${orders.length}`);
      
      for (const order of orders) {
        console.log(`  订单 ID: ${order.id}, 状态: ${order.status}, 客户 ID: ${order.customerId}`);
      }
    }
    
    // 直接检查酒店 ID: 51 的订单
    console.log('\n=== 酒店 ID: 51 的订单 ===');
    const hotel51Orders = await Order.findAll({ where: { hotelId: 51 } });
    console.log(`酒店 ID: 51 的订单数量: ${hotel51Orders.length}`);
    
    for (const order of hotel51Orders) {
      console.log(`订单 ID: ${order.id}, 状态: ${order.status}, 客户 ID: ${order.customerId}`);
    }
    
  } catch (error) {
    console.error('检查失败:', error);
  }
}

checkMerchant51();
