// 导入数据库模型
const { Hotel, RoomType, Discount } = require('../models');
const { Op } = require('sequelize');


// 酒店信息录入
const createHotel = async (req, res) => {
  try {
    const { name, city, address, starLevel, openingDate, images, attractions, transportation, shoppingMalls } = req.body;
    
    // 验证必填字段
    if (!name || !name.zh || !name.en || !city || !address || !starLevel || !openingDate) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    const hotel = await Hotel.create({
      name,
      city,
      address,
      starLevel,
      openingDate,
      images: images || [],
      attractions: attractions || [],
      transportation: transportation || [],
      shoppingMalls: shoppingMalls || [],
      createdBy: req.user.id
    });
    
    res.status(201).json({ success: true, hotel });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 酒店信息编辑
const updateHotel = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, city, address, starLevel, openingDate, images, attractions, transportation, shoppingMalls } = req.body;
    
    const hotel = await Hotel.findByPk(id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    // 检查是否是酒店的创建者
    if (hotel.createdBy !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // 更新酒店信息
    if (name) {
      hotel.name = { ...hotel.name, ...name };
    }
    if (city) {
      hotel.city = city;
    }
    hotel.address = address || hotel.address;
    hotel.starLevel = starLevel || hotel.starLevel;
    hotel.openingDate = openingDate || hotel.openingDate;
    hotel.images = images || hotel.images;
    hotel.attractions = attractions || hotel.attractions;
    hotel.transportation = transportation || hotel.transportation;
    hotel.shoppingMalls = shoppingMalls || hotel.shoppingMalls;
    
    // 更新状态为待审核
    hotel.status = 'pending';
    
    await hotel.save();
    
    res.status(200).json({ success: true, hotel });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 获取商户的酒店列表
const getMerchantHotels = async (req, res) => {
  try {
    const hotels = await Hotel.findAll({ where: { createdBy: req.user.id } });
    res.status(200).json({ success: true, hotels });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 获取酒店详情
const getHotelDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const hotel = await Hotel.findByPk(id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    // 获取酒店的房型
    const roomTypes = await RoomType.findAll({ where: { hotelId: id } });
    
    // 获取酒店的折扣
    const discounts = await Discount.findAll({ where: { hotelId: id } });
    
    // 添加额外的酒店信息
    const hotelWithDetails = {
      ...hotel.toJSON(),
      score: 4.8,
      reviewCount: 128,
      facilities: ['免费停车', '免费WiFi', '早餐', '健身房', '游泳池', 'SPA', '餐厅', '酒吧']
    };
    
    res.status(200).json({ success: true, hotel: hotelWithDetails, roomTypes, discounts });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 获取待审核的酒店列表（管理员）
const getPendingHotels = async (req, res) => {
  try {
    const hotels = await Hotel.findAll({ where: { status: 'pending' } });
    res.status(200).json({ success: true, hotels });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 审核酒店（管理员）
const reviewHotel = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejectReason } = req.body;
    
    const hotel = await Hotel.findByPk(id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    hotel.status = status;
    if (status === 'rejected') {
      hotel.rejectReason = rejectReason;
    }
    
    await hotel.save();
    
    res.status(200).json({ success: true, hotel });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 酒店下线（管理员）
const offlineHotel = async (req, res) => {
  try {
    const { id } = req.params;
    
    const hotel = await Hotel.findByPk(id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    hotel.status = 'offline';
    await hotel.save();
    
    res.status(200).json({ success: true, hotel });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 酒店上线（管理员）
const onlineHotel = async (req, res) => {
  try {
    const { id } = req.params;
    
    const hotel = await Hotel.findByPk(id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    hotel.status = 'approved';
    await hotel.save();
    
    res.status(200).json({ success: true, hotel });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 酒店搜索
const searchHotels = async (req, res) => {
  try {
    const { keyword, city, starLevel, minPrice, maxPrice } = req.query;
    
    // 构建查询条件
    const where = { status: 'approved' };
    
    // 城市筛选（精确匹配）
    if (city) {
      where.city = city;
    }
    
    // 星级筛选
    if (starLevel) {
      where.starLevel = parseInt(starLevel);
    }
    
    // 关键词搜索
    let hotels = await Hotel.findAll({ where });
    
    if (keyword) {
      hotels = hotels.filter(hotel => {
        const hotelData = hotel.toJSON();
        return (
          hotelData.name.zh.includes(keyword) ||
          hotelData.name.en.toLowerCase().includes(keyword.toLowerCase()) ||
          hotelData.address.includes(keyword)
        );
      });
    }
    
    // 为每个酒店获取最低价格的房型
    const hotelsWithMinPrice = [];
    for (const hotel of hotels) {
      const hotelData = hotel.toJSON();
      const roomTypes = await RoomType.findAll({ where: { hotelId: hotelData.id } });
      const minPriceRoom = roomTypes.reduce((min, room) => {
        return room.price < min.price ? room : min;
      }, roomTypes[0]);
      
      // 使用固定值，避免每次刷新都变化
      hotelsWithMinPrice.push({
        ...hotelData,
        minPrice: minPriceRoom ? minPriceRoom.price : 0,
        score: 4.8,
        reviewCount: 128
      });
    }
    
    // 价格筛选
    let filteredHotels = hotelsWithMinPrice;
    if (minPrice) {
      filteredHotels = filteredHotels.filter(hotel => hotel.minPrice >= parseFloat(minPrice));
    }
    if (maxPrice) {
      filteredHotels = filteredHotels.filter(hotel => hotel.minPrice <= parseFloat(maxPrice));
    }
    
    res.status(200).json({ success: true, hotels: filteredHotels });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 获取酒店统计数据
const getHotelStats = async (req, res) => {
  try {
    const totalHotels = await Hotel.count();
    const pendingHotels = await Hotel.count({ where: { status: 'pending' } });
    const approvedHotels = await Hotel.count({ where: { status: 'approved' } });
    const rejectedHotels = await Hotel.count({ where: { status: 'rejected' } });
    
    const stats = {
      totalHotels,
      pendingHotels,
      approvedHotels,
      rejectedHotels
    };
    
    res.status(200).json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};



// 获取所有酒店（管理员）
const getAllHotels = async (req, res) => {
  try {
    console.log('=== 管理员获取酒店列表 ===');
    console.log('用户ID:', req.user.id);
    console.log('用户角色:', req.user.role);
    console.log('查询参数:', req.query);
    
    const { status } = req.query;
    
    // 构建查询条件
    const where = {};
    if (status) {
      where.status = status;
    }
    
    console.log('查询条件:', where);
    const hotels = await Hotel.findAll({ where });
    console.log('查询结果:', hotels.length, '个酒店');
    if (hotels.length > 0) {
      hotels.forEach(hotel => {
        console.log(`酒店: ${hotel.name.zh} - 状态: ${hotel.status}`);
      });
    }
    
    res.status(200).json({ success: true, hotels });
  } catch (error) {
    console.error('获取酒店列表出错:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createHotel,
  updateHotel,
  getMerchantHotels,
  getHotelDetail,
  getPendingHotels,
  reviewHotel,
  offlineHotel,
  onlineHotel,
  searchHotels,
  getHotelStats,
  getAllHotels
};