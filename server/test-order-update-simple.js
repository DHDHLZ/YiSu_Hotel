const { Order, Hotel, RoomType, User } = require('./models');
const axios = require('axios');

// 测试订单状态更新
async function testOrderUpdate() {
  try {
    console.log('测试订单状态更新...');
    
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
    checkIn.setDate(checkIn.getDate() + 20); // 20天后入住
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkIn.getDate() + 2); // 住2天
    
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
    
    // 5. 登录获取token
    const loginResponse = await axios.post('http://localhost:3000/api/users/login', {
      email: 'admin_test_new@example.com',
      password: 'password'
    });
    
    if (!loginResponse.data.token) {
      console.error('登录失败，未获取到token');
      return;
    }
    
    const token = loginResponse.data.token;
    console.log('登录成功，获取到token');
    
    // 6. 测试API调用更新订单状态
    console.log('更新订单状态为 approved...');
    const updateResponse = await axios.put(`http://localhost:3000/api/orders/${order.id}/status`, {
      status: 'approved'
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('更新订单状态成功:', updateResponse.data.order);
    console.log('测试通过！');
    
  } catch (error) {
    console.error('测试失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
    console.error('错误堆栈:', error.stack);
  }
}

testOrderUpdate();
