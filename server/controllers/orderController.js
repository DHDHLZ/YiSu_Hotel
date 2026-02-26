const { Op } = require('sequelize');
const Order = require('../models/Order');
const RoomBooking = require('../models/RoomBooking');
const RoomType = require('../models/RoomType');
const Hotel = require('../models/Hotel');

// 检查房间可用性
const checkRoomAvailability = async (req, res) => {
  try {
    const { roomTypeId, checkIn, checkOut } = req.query;
    
    if (!roomTypeId || !checkIn || !checkOut) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }
    
    // 将roomTypeId转换为数字
    const numericRoomTypeId = parseInt(roomTypeId, 10);
    if (isNaN(numericRoomTypeId)) {
      return res.status(400).json({ error: 'Invalid room type ID' });
    }
    
    // 获取房型信息，包含酒店信息
    const roomType = await RoomType.findByPk(numericRoomTypeId, {
      include: [{ model: Hotel, as: 'hotel' }]
    });
    if (!roomType) {
      return res.status(404).json({ error: 'Room type not found' });
    }
    
    // 检查酒店状态
    const hotel = roomType.hotel;
    if (hotel.status !== 'approved') {
      return res.status(400).json({ error: 'Hotel is not available for booking' });
    }
    
    // 检查酒店下线日期
    if (hotel.offlineDate) {
      const offlineDate = new Date(hotel.offlineDate);
      offlineDate.setHours(0, 0, 0, 0);
      const checkOutDate = new Date(checkOut);
      checkOutDate.setHours(0, 0, 0, 0);
      
      if (checkOutDate > offlineDate) {
        return res.status(400).json({ error: 'Hotel will be offline during your stay period' });
      }
    }
    
    // 计算日期范围内的所有日期
    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);
    const dateRange = [];
    
    for (let d = new Date(startDate); d < endDate; d.setDate(d.getDate() + 1)) {
      dateRange.push(d.toISOString().split('T')[0]);
    }
    
    // 检查每个日期的预订情况
    const bookings = await RoomBooking.findAll({
      where: {
        roomTypeId: numericRoomTypeId,
        date: {
          [Op.in]: dateRange
        }
      }
    });
    
    // 按日期分组统计预订数量
    const bookingCountByDate = {};
    bookings.forEach(booking => {
      bookingCountByDate[booking.date] = (bookingCountByDate[booking.date] || 0) + 1;
    });
    
    // 检查每个日期的预订数量是否小于房型的总房间数量
    const isAvailable = dateRange.every(date => {
      const bookingCount = bookingCountByDate[date] || 0;
      return bookingCount < roomType.roomCount;
    });
    
    // 计算可用日期
    const availableDates = dateRange.filter(date => {
      const bookingCount = bookingCountByDate[date] || 0;
      return bookingCount < roomType.roomCount;
    });
    
    const bookedDates = dateRange.filter(date => {
      const bookingCount = bookingCountByDate[date] || 0;
      return bookingCount >= roomType.roomCount;
    });
    
    res.json({
      isAvailable,
      roomCount: roomType.roomCount,
      bookedDates,
      availableDates,
      totalDays: dateRange.length
    });
  } catch (error) {
    console.error('Check room availability error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// 创建订单
const createOrder = async (req, res) => {
  console.log('=== 开始创建订单 ===');
  console.log('请求体:', req.body);
  console.log('用户信息:', req.user ? { id: req.user.id, email: req.user.email, role: req.user.role } : 'No user');
  
  try {
    const { hotelId, roomTypeId, checkIn, checkOut } = req.body;
    const customerId = req.user.id;
    
    console.log('订单参数:', { hotelId, roomTypeId, checkIn, checkOut, customerId });
    
    if (!hotelId || !roomTypeId || !checkIn || !checkOut) {
      console.log('缺少必要参数');
      return res.status(400).json({ error: 'Missing required parameters' });
    }
    
    // 验证日期
    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    console.log('日期验证:', { startDate, endDate, today });
    
    if (startDate < today) {
      console.log('入住日期必须是今天或之后');
      return res.status(400).json({ error: 'Check-in date must be today or later' });
    }
    
    if (endDate <= startDate) {
      console.log('离店日期必须在入住日期之后');
      return res.status(400).json({ error: 'Check-out date must be after check-in date' });
    }
    
    // 检查房型信息
    console.log('检查房型信息:', roomTypeId, hotelId);
    const roomType = await RoomType.findByPk(roomTypeId, {
      include: [{ model: Hotel, as: 'hotel', where: { id: hotelId } }]
    });
    
    console.log('找到的房型:', roomType ? { id: roomType.id, name: roomType.name, price: roomType.price } : '房型不存在');
    
    if (!roomType) {
      console.log('房型不存在于该酒店');
      return res.status(404).json({ error: 'Room type not found in this hotel' });
    }
    
    // 检查酒店状态
    const hotel = roomType.hotel;
    console.log('酒店状态:', hotel.status);
    if (hotel.status !== 'approved') {
      console.log('酒店不可预订');
      return res.status(400).json({ error: 'Hotel is not available for booking' });
    }
    
    // 检查酒店下线日期
    if (hotel.offlineDate) {
      const offlineDate = new Date(hotel.offlineDate);
      offlineDate.setHours(0, 0, 0, 0);
      const checkOutDate = new Date(checkOut);
      checkOutDate.setHours(0, 0, 0, 0);
      
      console.log('酒店下线日期检查:', { offlineDate, checkOutDate });
      
      if (checkOutDate > offlineDate) {
        console.log('酒店在入住期间下线');
        return res.status(400).json({ error: 'Hotel will be offline during your stay period' });
      }
    }
    
    // 计算日期范围内的所有日期
    const dateRange = [];
    for (let d = new Date(startDate); d < endDate; d.setDate(d.getDate() + 1)) {
      dateRange.push(d.toISOString().split('T')[0]);
    }
    
    console.log('日期范围:', dateRange);
    
    // 检查房间可用性
    console.log('检查房间可用性');
    const bookings = await RoomBooking.findAll({
      where: {
        roomTypeId,
        date: {
          [Op.in]: dateRange
        }
      }
    });
    
    console.log('已预订的日期数量:', bookings.length);
    
    if (bookings.length > 0) {
      console.log('房间在所选日期不可用');
      return res.status(400).json({ error: 'Room not available for selected dates' });
    }
    
    // 计算总价
    const totalDays = dateRange.length;
    const totalPrice = roomType.price * totalDays;
    
    console.log('总价计算:', { totalDays, roomPrice: roomType.price, totalPrice });
    
    // 创建订单
    console.log('创建订单');
    const order = await Order.create({
      customerId,
      hotelId,
      roomTypeId,
      checkIn,
      checkOut,
      totalPrice,
      roomCount: 1
    });
    
    console.log('订单创建成功:', order.id);
    
    // 创建房间预订记录
    console.log('创建房间预订记录');
    const roomBookings = dateRange.map(date => ({
      orderId: order.id,
      roomTypeId,
      date
    }));
    
    await RoomBooking.bulkCreate(roomBookings);
    console.log('房间预订记录创建成功:', roomBookings.length);
    
    res.status(201).json({ order });
  } catch (error) {
    console.error('创建订单错误:', error);
    console.error('错误堆栈:', error.stack);
    res.status(500).json({ error: 'Server error', message: error.message });
  }
};

// 获取客户订单
const getCustomerOrders = async (req, res) => {
  try {
    const customerId = req.user.id;
    
    const orders = await Order.findAll({
      where: { customerId },
      include: [
        {
          model: Hotel,
          as: 'hotel',
          attributes: ['name', 'address', 'city']
        },
        {
          model: RoomType,
          as: 'roomType',
          attributes: ['name', 'price']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    res.json({ orders });
  } catch (error) {
    console.error('Get customer orders error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// 获取商家订单
const getMerchantOrders = async (req, res) => {
  try {
    const merchantId = req.user.id;
    
    // 获取商家的所有酒店
    const hotels = await Hotel.findAll({
      where: { createdBy: merchantId },
      attributes: ['id']
    });
    
    const hotelIds = hotels.map(hotel => hotel.id);
    
    const orders = await Order.findAll({
      where: { hotelId: { [Op.in]: hotelIds } },
      include: [
        {
          model: Hotel,
          as: 'hotel',
          attributes: ['name', 'address', 'city']
        },
        {
          model: RoomType,
          as: 'roomType',
          attributes: ['name', 'price']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    res.json({ orders });
  } catch (error) {
    console.error('Get merchant orders error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// 简单测试函数
const testFunction = (req, res) => {
  console.log('=== 测试函数被调用 ===');
  console.log('Request params:', req.params);
  console.log('Request body:', req.body);
  
  res.json({ message: 'Test function works!' });
  
  console.log('=== 测试函数结束 ===');
};

// 更新订单状态
const updateOrderStatus = async (req, res) => {
  console.log('=== 开始更新订单状态 ===');
  console.log('Request params:', req.params);
  console.log('Request body:', req.body);
  console.log('Request user:', req.user ? { id: req.user.id, email: req.user.email, role: req.user.role } : 'No user');
  
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    console.log('Order ID:', id);
    console.log('Status:', status);
    
    // 验证必要参数
    if (!id || !status) {
      console.log('缺少必要参数');
      return res.status(400).json({ success: false, error: 'Missing required parameters' });
    }
    
    // 验证状态值是否有效
    const validStatuses = ['pending', '待入住', '已入住', 'rejected', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      console.log('无效的状态值');
      return res.status(400).json({ success: false, error: 'Invalid status value' });
    }
    
    // 查找订单
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      console.log('无效的订单ID');
      return res.status(400).json({ success: false, error: 'Invalid order ID' });
    }
    
    const order = await Order.findByPk(numericId);
    if (!order) {
      console.log('订单不存在');
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    
    console.log('找到的订单:', { id: order.id, hotelId: order.hotelId, status: order.status });
    
    // 检查商家权限（确保商家只能操作自己酒店的订单）
    const merchantId = req.user.id;
    console.log('商家ID:', merchantId);
    
    const hotel = await Hotel.findByPk(order.hotelId);
    console.log('找到的酒店:', hotel ? { id: hotel.id, createdBy: hotel.createdBy } : 'No hotel');
    
    if (!hotel) {
      console.log('酒店不存在');
      return res.status(404).json({ success: false, error: 'Hotel not found' });
    }
    
    if (parseInt(hotel.createdBy) !== parseInt(merchantId)) {
      console.log('无权限操作此订单');
      console.log('酒店创建者:', hotel.createdBy);
      console.log('当前用户:', merchantId);
      return res.status(403).json({ success: false, error: 'No permission to update this order' });
    }
    
    // 更新订单状态
    console.log('更新订单状态前:', order.status);
    try {
      await order.update({ status });
      console.log('更新订单状态后:', order.status);
    } catch (updateError) {
      console.error('更新订单状态失败:', updateError);
      return res.status(500).json({ success: false, error: 'Failed to update order status', message: updateError.message });
    }
    
    // 重新查询订单以确保获取最新状态
    const updatedOrder = await Order.findByPk(numericId, {
      include: [
        {
          model: Hotel,
          as: 'hotel',
          attributes: ['name', 'address', 'city']
        },
        {
          model: RoomType,
          as: 'roomType',
          attributes: ['name', 'price']
        }
      ]
    });
    console.log('重新查询后的订单状态:', updatedOrder.status);
    
    res.json({ 
      success: true,
      message: 'Order status updated successfully',
      order: updatedOrder
    });
    
    console.log('=== 结束更新订单状态 ===');
  } catch (error) {
    console.error('=== 更新订单状态失败 ===');
    console.error('错误类型:', error.name);
    console.error('错误消息:', error.message);
    console.error('错误堆栈:', error.stack);
    res.status(500).json({ 
      success: false,
      error: 'Server error', 
      message: error.message
    });
  }
};

// 清空所有订单数据
const clearAllOrders = async (req, res) => {
  try {
    console.log('清空所有订单数据');
    
    // 首先删除所有房间预订记录
    await RoomBooking.destroy({
      where: {}
    });
    
    // 然后删除所有订单记录
    await Order.destroy({
      where: {}
    });
    
    console.log('所有订单数据已清空');
    res.json({ success: true, message: '所有订单数据已清空' });
  } catch (error) {
    console.error('清空订单数据失败:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// 取消订单
const cancelOrder = async (req, res) => {
  console.log('=== 开始取消订单 ===');
  console.log('请求参数:', req.params);
  console.log('用户信息:', req.user ? { id: req.user.id, email: req.user.email, role: req.user.role } : 'No user');
  
  try {
    const { id } = req.params;
    const customerId = req.user.id;
    
    console.log('取消订单参数:', { orderId: id, customerId });
    
    // 查找订单
    const order = await Order.findByPk(id);
    console.log('找到的订单:', order ? { id: order.id, customerId: order.customerId, status: order.status } : '订单不存在');
    
    if (!order) {
      console.log('订单不存在');
      return res.status(404).json({ error: 'Order not found' });
    }
    
    // 检查是否是订单的创建者
    if (order.customerId !== customerId) {
      console.log('无权限取消此订单');
      return res.status(403).json({ error: 'No permission to cancel this order' });
    }
    
    // 检查订单状态
    if (order.status !== 'pending') {
      console.log('只有待确认的订单才能取消');
      return res.status(400).json({ error: 'Only pending orders can be cancelled' });
    }
    
    // 删除房间预订记录
    console.log('删除房间预订记录');
    await RoomBooking.destroy({
      where: { orderId: id }
    });
    console.log('房间预订记录删除成功');
    
    // 更新订单状态
    console.log('更新订单状态为已取消');
    await order.update({ status: 'cancelled' });
    console.log('订单状态更新成功');
    
    res.json({ success: true, order });
  } catch (error) {
    console.error('取消订单错误:', error);
    console.error('错误堆栈:', error.stack);
    res.status(500).json({ error: 'Server error', message: error.message });
  }
};

// 获取商家订单和营业额统计
const getMerchantOrderStats = async (req, res) => {
  try {
    const merchantId = req.user.id;
    
    // 获取商家的所有酒店
    const hotels = await Hotel.findAll({
      where: { createdBy: merchantId },
      attributes: ['id']
    });
    
    const hotelIds = hotels.map(hotel => hotel.id);
    
    // 获取今天的日期
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    today.setFullYear(today.getFullYear(), today.getMonth(), today.getDate());
    
    // 获取今天的订单
    const todayOrders = await Order.findAll({
      where: {
        hotelId: { [Op.in]: hotelIds },
        createdAt: {
          [Op.gte]: today
        }
      }
    });
    
    // 获取所有订单
    const allOrders = await Order.findAll({
      where: {
        hotelId: { [Op.in]: hotelIds }
      }
    });
    
    // 计算总营业额
    const totalRevenue = allOrders.reduce((sum, order) => sum + order.totalPrice, 0);
    
    res.json({
      todayBookings: todayOrders.length,
      totalRevenue: totalRevenue
    });
  } catch (error) {
    console.error('Get merchant order stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  checkRoomAvailability,
  createOrder,
  getCustomerOrders,
  getMerchantOrders,
  getMerchantOrderStats,
  updateOrderStatus,
  clearAllOrders,
  cancelOrder,
  testFunction
};