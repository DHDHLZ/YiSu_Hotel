const { Discount, Hotel } = require('../models');

// 添加折扣
const createDiscount = async (req, res) => {
  try {
    const { hotelId, name, type, value, startDate, endDate, conditions } = req.body;
    
    // 验证必填字段
    if (!hotelId || !name || !type || !value || !startDate || !endDate) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    // 检查酒店是否存在且属于当前商户
    const hotel = await Hotel.findByPk(hotelId);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    if (hotel.createdBy.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const discount = await Discount.create({
      hotelId,
      name,
      type,
      value,
      startDate,
      endDate,
      conditions: conditions || {}
    });
    
    res.status(201).json({ success: true, discount });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 编辑折扣
const updateDiscount = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, value, startDate, endDate, conditions } = req.body;
    
    const discount = await Discount.findByPk(id);
    if (!discount) {
      return res.status(404).json({ message: 'Discount not found' });
    }
    
    // 检查酒店是否属于当前商户
    const hotel = await Hotel.findByPk(discount.hotelId);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    if (hotel.createdBy.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // 更新折扣信息
    discount.name = name || discount.name;
    discount.type = type || discount.type;
    discount.value = value || discount.value;
    discount.startDate = startDate || discount.startDate;
    discount.endDate = endDate || discount.endDate;
    discount.conditions = conditions || discount.conditions;
    
    await discount.save();
    
    res.status(200).json({ success: true, discount });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 删除折扣
const deleteDiscount = async (req, res) => {
  try {
    const { id } = req.params;
    
    const discount = await Discount.findByPk(id);
    if (!discount) {
      return res.status(404).json({ message: 'Discount not found' });
    }
    
    // 检查酒店是否属于当前商户
    const hotel = await Hotel.findByPk(discount.hotelId);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    if (hotel.createdBy.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    await discount.destroy();
    
    res.status(200).json({ success: true, message: 'Discount deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 获取酒店的折扣列表
const getHotelDiscounts = async (req, res) => {
  try {
    const { hotelId } = req.params;
    
    const discounts = await Discount.findAll({ 
      where: { hotelId }
    });
    
    res.status(200).json({ success: true, discounts });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createDiscount,
  updateDiscount,
  deleteDiscount,
  getHotelDiscounts
};