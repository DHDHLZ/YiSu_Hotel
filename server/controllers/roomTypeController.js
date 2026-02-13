// 导入数据库模型
const { RoomType } = require('../models');

// 创建房型
const createRoomType = async (req, res) => {
  try {
    const { hotelId, name, price, originalPrice, description, facilities } = req.body;
    
    // 验证必填字段
    if (!hotelId || !name || !price || !originalPrice) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    const roomType = await RoomType.create({
      hotelId,
      name,
      price,
      originalPrice,
      description: description || '',
      facilities: facilities || []
    });
    
    res.status(201).json({ success: true, roomType });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 更新房型
const updateRoomType = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, originalPrice, description, facilities } = req.body;
    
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
    
    const roomTypes = await RoomType.findAll({ where: { hotelId } });
    
    res.status(200).json({ success: true, roomTypes });
  } catch (error) {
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