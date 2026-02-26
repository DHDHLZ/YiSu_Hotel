const { Order, Hotel, RoomType, User } = require('./models');

// 创建测试订单并测试更新状态
async function testOrderCreationAndUpdate() {
  try {
    console.log('测试订单创建和状态更新...');
    
    // 1. 查找一个酒店
    const hotel = await Hotel.findOne();
    if (!hotel) {
      console.error('没有酒店');
      return;
    }
    
    console.log('找到酒店:', {
      id: hotel.id,
      name: hotel.name,
      createdBy: hotel.createdBy
    });
    
    // 2. 查找酒店的房型
    const roomType = await RoomType.findOne({
      where: { hotelId: hotel.id }
    });
    
    if (!roomType) {
      console.error('酒店没有房型');
      return;
    }
    
    console.log('找到房型:', {
      id: roomType.id,
      name: roomType.name,
      price: roomType.price
    });
    
    // 3. 查找一个用户作为客户
    const customer = await User.findOne({
      where: { role: 'customer' }
    });
    
    if (!customer) {
      console.error('没有客户用户');
      return;
    }
    
    console.log('找到客户:', {
      id: customer.id,
      email: customer.email
    });
    
    // 4. 创建订单
    const checkIn = new Date();
    const checkOut = new Date();
    checkOut.setDate(checkIn.getDate() + 2);
    
    const order = await Order.create({
      customerId: customer.id,
      hotelId: hotel.id,
      roomTypeId: roomType.id,
      checkIn: checkIn.toISOString().split('T')[0],
      checkOut: checkOut.toISOString().split('T')[0],
      totalPrice: roomType.price * 2,
      status: 'pending'
    });
    
    console.log('创建订单成功:', {
      id: order.id,
      status: order.status
    });
    
    // 5. 测试更新订单状态
    console.log('更新订单状态为 approved...');
    await order.update({ status: 'approved' });
    console.log('订单状态更新成功！');
    console.log('更新后的订单:', {
      id: order.id,
      status: order.status
    });
    
    // 6. 测试再次更新为 rejected
    console.log('更新订单状态为 rejected...');
    await order.update({ status: 'rejected' });
    console.log('订单状态更新成功！');
    console.log('更新后的订单:', {
      id: order.id,
      status: order.status
    });
    
    console.log('测试通过！');
    
  } catch (error) {
    console.error('测试失败:', error.message);
    console.error('错误堆栈:', error.stack);
  }
}

testOrderCreationAndUpdate();
