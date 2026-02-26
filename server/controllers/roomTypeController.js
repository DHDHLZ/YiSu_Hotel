// 导入数据库模型
const { RoomType } = require('../models');

// 创建房型
const createRoomType = async (req, res) => {
  try {
    const { hotelId, name, price, originalPrice, description, facilities, roomCount } = req.body;
    
    console.log('收到的创建房型请求数据:', req.body);
    
    // 验证必填字段
    if (!hotelId || !name || !price || !originalPrice) {
      console.log('缺少必填字段:', { hotelId, name, price, originalPrice });
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    const roomType = await RoomType.create({
      hotelId,
      name,
      price,
      originalPrice,
      description: description || '',
      facilities: facilities || [],
      roomCount: roomCount || 1
    });
    
    console.log('创建的房型:', roomType);
    
    res.status(201).json({ success: true, roomType });
  } catch (error) {
    console.error('创建房型失败:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 更新房型
const updateRoomType = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, originalPrice, description, facilities, roomCount } = req.body;
    
    const roomType = await RoomType.findByPk(id);
    if (!roomType) {
      return res.status(404).json({ message: 'Room type not found' });
    }
    
    // 更新房型信息
    if (name) roomType.name = name;
    if (price) roomType.price = price;
    if (originalPrice) roomType.originalPrice = originalPrice;
    if (description !== undefined) roomType.description = description;
    if (facilities !== undefined) roomType.facilities = facilities;
    if (roomCount !== undefined) roomType.roomCount = roomCount;
    
    await roomType.save();
    
    res.status(200).json({ success: true, roomType });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 删除房型
const deleteRoomType = async (req, res) => {
  try {
    const { id } = req.params;
    
    const roomType = await RoomType.findByPk(id);
    if (!roomType) {
      return res.status(404).json({ message: 'Room type not found' });
    }
    
    await roomType.destroy();
    
    res.status(200).json({ success: true, message: 'Room type deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 获取酒店的所有房型
const getHotelRoomTypes = async (req, res) => {
  try {
    const { hotelId } = req.params;
    
    console.log('收到的获取房型列表请求，酒店ID:', hotelId);
    
    const roomTypes = await RoomType.findAll({ where: { hotelId } });
    
    console.log('获取到的房型列表:', roomTypes);
    
    res.status(200).json(roomTypes);
  } catch (error) {
    console.error('获取房型列表失败:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 获取单个房型详情
const getRoomTypeDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const roomType = await RoomType.findByPk(id);
    if (!roomType) {
      return res.status(404).json({ message: 'Room type not found' });
    }
    
    res.status(200).json({ success: true, roomType });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createRoomType,
  updateRoomType,
  deleteRoomType,
  getHotelRoomTypes,
  getRoomTypeDetail
};