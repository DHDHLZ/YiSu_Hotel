const { sequelize, User, Hotel, Order } = require('../models');

async function checkOrders() {
  try {
    console.log('=== 检查商家、酒店和订单关系 ===');
    
    // 检查所有商家
    const merchants = await User.findAll({ where: { role: 'merchant' } });
    console.log(`发现 ${merchants.length} 个商家`);
    
    for (const merchant of merchants) {
      console.log(`\n=== 商家: ${merchant.username} (ID: ${merchant.id}) ===`);
      
      // 检查商家的酒店
      const hotels = await Hotel.findAll({ where: { createdBy: merchant.id } });
      console.log(`拥有 ${hotels.length} 个酒店`);
      
      for (const hotel of hotels) {
        console.log(`  酒店: ${hotel.name.zh} (ID: ${hotel.id})`);
        
        // 检查酒店的订单
        const orders = await Order.findAll({ where: { hotelId: hotel.id } });
        console.log(`    订单数量: ${orders.length}`);
        
        for (const order of orders) {
          console.log(`    订单 ID: ${order.id}, 状态: ${order.status}`);
        }
      }
    }
    
    // 检查所有订单
    const allOrders = await Order.findAll();
    console.log(`\n=== 总订单数: ${allOrders.length} ===`);
    
    for (const order of allOrders) {
      console.log(`订单 ID: ${order.id}, 酒店 ID: ${order.hotelId}, 客户 ID: ${order.customerId}, 状态: ${order.status}`);
    }
    
  } catch (error) {
    console.error('检查订单失败:', error);
  } finally {
    await sequelize.close();
  }
}

checkOrders();
