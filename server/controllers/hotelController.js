// 导入数据库模型
const { Hotel, RoomType, Discount, User } = require('../models');
const { Op } = require('sequelize');
const path = require('path');
const fs = require('fs');


// 酒店信息录入
const createHotel = async (req, res) => {
  try {
    console.log('=== 创建酒店请求 ===');
    console.log('请求体:', req.body);
    
    const { name, city, address, starLevel, openingDate, images, attractions, transportation, shoppingMalls, tags, roomTypes } = req.body;
    
    // 验证必填字段
    if (!name || !name.zh || !name.en || !city || !address || !starLevel || !openingDate) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    // 验证房型信息
    if (!roomTypes || !Array.isArray(roomTypes) || roomTypes.length === 0) {
      console.log('房型信息验证失败:', roomTypes);
      return res.status(400).json({ message: 'At least one room type is required' });
    }
    
    console.log('房型信息验证成功:', roomTypes);
    
    // 创建酒店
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
      tags: tags || [],
      createdBy: req.user.id
    });
    
    // 创建房型
    if (roomTypes && Array.isArray(roomTypes)) {
      console.log('开始创建房型，共', roomTypes.length, '个房型');
      for (const roomType of roomTypes) {
        console.log('创建房型:', roomType);
        await RoomType.create({
          hotelId: hotel.id,
          name: roomType.name,
          price: roomType.price,
          originalPrice: roomType.originalPrice,
          description: roomType.description || '',
          facilities: roomType.facilities || [],
          roomCount: roomType.roomCount !== undefined ? roomType.roomCount : 10
        });
        console.log('房型创建成功:', roomType.name);
      }
    }
    
    res.status(201).json({ success: true, hotel });
  } catch (error) {
    console.error('Create hotel error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 酒店信息编辑
const updateHotel = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, city, address, starLevel, openingDate, images, attractions, transportation, shoppingMalls, tags } = req.body;
    
    const hotel = await Hotel.findByPk(id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    // 检查权限：管理员可以编辑任何酒店，商家只能编辑自己创建的酒店
    if (req.user.role !== 'admin' && hotel.createdBy !== req.user.id) {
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
    hotel.tags = tags !== undefined ? tags : hotel.tags;
    
    // 只有商家修改酒店时才需要审核，管理员修改不需要审核
    if (req.user.role !== 'admin') {
      // 更新状态为待审核
      hotel.status = 'pending';
    }
    
    await hotel.save();
    
    res.status(200).json({ success: true, hotel });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 获取商户的酒店列表
const getMerchantHotels = async (req, res) => {
  try {
    console.log('=== 获取商户酒店列表 ===');
    console.log('用户ID:', req.user.id);
    console.log('用户角色:', req.user.role);
    
    // 查询所有酒店字段，包括restoreDate和tags
    const hotels = await Hotel.findAll({ 
      where: { createdBy: req.user.id },
      attributes: ['id', 'name', 'address', 'city', 'starLevel', 'openingDate', 'images', 'attractions', 'transportation', 'shoppingMalls', 'tags', 'status', 'rejectReason', 'rejectedBy', 'offlineDate', 'restoreDate', 'createdBy', 'createdAt', 'updatedAt']
    });
    console.log('找到的酒店数量:', hotels.length);
    
    // 获取当前日期
    // 测试模式：可以修改这里的日期来模拟不同的场景
    const today = new Date();
    // 例如：模拟明天的日期
    // today.setDate(today.getDate() + 1);
    // 例如：模拟特定日期
    // today.setFullYear(2026, 1, 24); // 2026年2月24日
    today.setHours(0, 0, 0, 0);
    today.setFullYear(today.getFullYear(), today.getMonth(), today.getDate());
    console.log('当前日期:', today.toISOString().split('T')[0]);
    
    // 为每个酒店获取房型信息和拒绝者信息，并动态计算状态
    const hotelsWithRoomTypes = await Promise.all(
      hotels.map(async (hotel) => {
        const roomTypes = await RoomType.findAll({ where: { hotelId: hotel.id } });
        const hotelData = hotel.toJSON();
        
        console.log(`原始酒店数据 - ID: ${hotelData.id}, 名称: ${hotelData.name.zh}, 状态: ${hotelData.status}, 下线日期: ${hotelData.offlineDate}, 恢复日期: ${hotelData.restoreDate}`);
        
        // 动态计算酒店状态
    let actualStatus = hotelData.status;
    
    // 首先检查下线日期，确保下线状态优先
    if (hotelData.offlineDate) {
      const [offlineYear, offlineMonth, offlineDay] = hotelData.offlineDate.split('-').map(Number);
      const offlineDate = new Date(offlineYear, offlineMonth - 1, offlineDay);
      offlineDate.setHours(0, 0, 0, 0);
      console.log(`下线日期比较 - 今天: ${today.toISOString().split('T')[0]}, 下线日期: ${offlineDate.toISOString().split('T')[0]}, 结果: ${today >= offlineDate}`);
      if (today >= offlineDate) {
        actualStatus = 'offline';
        console.log(`酒店已到下线日期，设置状态为 offline`);
      }
    }
    
    // 如果状态已经是 offline，保持 offline 状态
    if (actualStatus === 'offline') {
      console.log(`酒店状态已经是 offline，保持 offline 状态`);
    } else {
      // 检查恢复日期
      if (hotelData.restoreDate) {
        const [restoreYear, restoreMonth, restoreDay] = hotelData.restoreDate.split('-').map(Number);
        const restoreDate = new Date(restoreYear, restoreMonth - 1, restoreDay);
        restoreDate.setHours(0, 0, 0, 0);
        console.log(`恢复日期比较 - 今天: ${today.toISOString().split('T')[0]}, 恢复日期: ${restoreDate.toISOString().split('T')[0]}, 结果: ${today >= restoreDate}`);
        if (today >= restoreDate) {
          actualStatus = 'approved';
        }
      }
    }
        
        console.log(`处理后 - 酒店ID: ${hotelData.id}, 数据库状态: ${hotelData.status}, 实际状态: ${actualStatus}, 下线日期: ${hotelData.offlineDate}, 恢复日期: ${hotelData.restoreDate}`);
        
        // 如果酒店被拒绝，获取拒绝者信息
        if (actualStatus === 'rejected' && hotelData.rejectedBy) {
          try {
            const rejector = await User.findByPk(hotelData.rejectedBy, { attributes: ['id', 'username', 'email'] });
            if (rejector) {
              hotelData.rejector = rejector.toJSON();
              console.log('获取拒绝者信息成功:', rejector.username);
            }
          } catch (error) {
            console.error('Error fetching rejector info:', error.message);
          }
        }
        
        return {
          ...hotelData,
          status: actualStatus, // 使用动态计算的状态
          roomTypes
        };
      })
    );
    
    console.log('处理后的酒店数据:', hotelsWithRoomTypes.length);
    res.status(200).json({ success: true, hotels: hotelsWithRoomTypes });
  } catch (error) {
    console.error('Get merchant hotels error:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 获取酒店详情
const getHotelDetail = async (req, res) => {
  try {
    console.log('=== 开始获取酒店详情 ===');
    console.log('请求路径:', req.path);
    console.log('请求方法:', req.method);
    console.log('请求参数:', req.params);
    console.log('请求头:', req.headers);
    
    const { id } = req.params;
    console.log('酒店ID:', id);
    console.log('酒店ID类型:', typeof id);
    
    // 将 id 转换为整数
    const hotelId = parseInt(id);
    console.log('转换后的酒店ID:', hotelId);
    console.log('转换后的酒店ID类型:', typeof hotelId);
    
    // 获取酒店
    const hotel = await Hotel.findByPk(hotelId);
    console.log('酒店查询结果:', hotel);
    
    if (!hotel) {
      console.log('酒店不存在');
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    // 获取当前用户信息（如果已登录）
    const currentUser = req.user;
    console.log('当前用户:', currentUser ? { id: currentUser.id, role: currentUser.role } : '未登录');
    console.log('酒店状态:', hotel.status);
    console.log('酒店创建者:', hotel.createdBy);
    
    // 检查权限：
    // 1. 管理员可以访问任何酒店
    // 2. 商家可以访问自己创建的酒店（无论状态如何）
    // 3. 普通用户只能访问状态为 approved 的酒店
    let canAccess = false;
    
    if (currentUser) {
      console.log('当前用户角色:', currentUser.role);
      console.log('当前用户ID:', currentUser.id);
      console.log('酒店创建者ID:', hotel.createdBy);
      console.log('用户ID类型:', typeof currentUser.id);
      console.log('酒店创建者ID类型:', typeof hotel.createdBy);
      console.log('ID比较结果:', currentUser.id == hotel.createdBy);
      
      if (currentUser.role === 'admin') {
        console.log('管理员权限，允许访问');
        canAccess = true;
      } else if (currentUser.role === 'merchant' && currentUser.id == hotel.createdBy) {
        console.log('商家权限，允许访问自己的酒店');
        canAccess = true;
      } else {
        console.log('商家权限，但不是酒店创建者');
      }
    } else {
      console.log('未登录用户');
    }
    
    // 如果不是管理员或商家，检查酒店状态
    if (!canAccess) {
      console.log('权限检查失败，检查酒店状态');
      // 获取当前日期
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      today.setFullYear(today.getFullYear(), today.getMonth(), today.getDate());
      console.log('当前日期:', today.toISOString().split('T')[0]);
      
      // 检查酒店状态：只允许访问状态为 approved 的酒店，并且如果有离线日期，当前日期不能超过离线日期
      const hotelData = hotel.toJSON();
      
      // 动态计算酒店状态
      let actualStatus = hotelData.status;
      console.log('酒店原始状态:', actualStatus);
      
      // 首先检查下线日期，确保下线状态优先
      if (hotelData.offlineDate) {
        console.log('酒店下线日期:', hotelData.offlineDate);
        const [offlineYear, offlineMonth, offlineDay] = hotelData.offlineDate.split('-').map(Number);
        const offlineDate = new Date(offlineYear, offlineMonth - 1, offlineDay);
        offlineDate.setHours(0, 0, 0, 0);
        console.log('下线日期:', offlineDate.toISOString().split('T')[0]);
        console.log('今天是否大于等于下线日期:', today >= offlineDate);
        
        if (today >= offlineDate) {
          actualStatus = 'offline';
          console.log('酒店状态更新为:', actualStatus);
        }
      }
      
      // 如果状态不是 offline，再检查恢复日期
      if (actualStatus !== 'offline' && hotelData.restoreDate) {
        console.log('酒店恢复日期:', hotelData.restoreDate);
        const [restoreYear, restoreMonth, restoreDay] = hotelData.restoreDate.split('-').map(Number);
        const restoreDate = new Date(restoreYear, restoreMonth - 1, restoreDay);
        restoreDate.setHours(0, 0, 0, 0);
        console.log('恢复日期:', restoreDate.toISOString().split('T')[0]);
        console.log('今天是否大于等于恢复日期:', today >= restoreDate);
        
        if (today >= restoreDate) {
          actualStatus = 'approved';
          console.log('酒店状态更新为:', actualStatus);
        }
      }
      
      console.log('酒店最终状态:', actualStatus);
      
      if (actualStatus !== 'approved') {
        console.log('酒店状态不是 approved，拒绝访问');
        // 对于审核中状态的酒店，返回合适的提示，而不是404
        if (actualStatus === 'pending') {
          return res.status(403).json({ message: '酒店正在审核中，暂时无法访问' });
        } else if (actualStatus === 'rejected') {
          return res.status(403).json({ message: '酒店审核未通过，暂时无法访问' });
        } else if (actualStatus === 'offline') {
          return res.status(403).json({ message: '酒店已下线，暂时无法访问' });
        } else {
          return res.status(404).json({ message: 'Hotel not found' });
        }
      }
      
      console.log('酒店状态是 approved，允许访问');
      canAccess = true;
    }
    
    if (!canAccess) {
      console.log('权限检查最终失败');
      return res.status(403).json({ message: 'Access denied' });
    }
    
    console.log('访问权限检查通过');

    
    // 获取酒店的房型
    let roomTypes = [];
    try {
      roomTypes = await RoomType.findAll({ where: { hotelId: id } });
      console.log('房型查询结果:', roomTypes.length, '个房型');
    } catch (error) {
      console.error('Error fetching room types:', error.message);
    }
    
    // 获取酒店的折扣
    let discounts = [];
    try {
      discounts = await Discount.findAll({ where: { hotelId: id } });
      console.log('折扣查询结果:', discounts.length, '个折扣');
    } catch (error) {
      console.error('Error fetching discounts:', error.message);
    }
    
    // 获取酒店的完整数据
    const hotelData = hotel.toJSON();
    
    // 获取酒店对应的商家信息
    let merchant = null;
    try {
      if (hotelData.createdBy) {
        merchant = await User.findByPk(hotelData.createdBy);
        console.log('商家查询结果:', merchant);
      }
    } catch (error) {
      console.error('Error fetching merchant:', error.message);
    }
    
    // 添加额外的酒店信息
    const hotelWithDetails = {
      ...hotelData,
      score: 4.8,
      reviewCount: 128,
      tags: hotelData.tags || []
    };
    
    console.log('返回酒店详情');
    res.status(200).json({ success: true, hotel: hotelWithDetails, roomTypes, discounts, merchant });
  } catch (error) {
    console.error('Get hotel detail error:', error.message);
    console.error('Error stack:', error.stack);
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
      hotel.rejectedBy = req.user.id;
    }
    
    await hotel.save();
    
    res.status(200).json({ success: true, hotel });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 酒店下线
const offlineHotel = async (req, res) => {
  try {
    console.log('=== Received hotel offline request ===');
    console.log('Hotel ID:', req.params.id);
    console.log('Request body:', req.body);
    console.log('User:', req.user);
    
    const { id } = req.params;
    const { offlineDate } = req.body;
    
    console.log('Offline date from request:', offlineDate);
    
    const hotel = await Hotel.findByPk(id);
    if (!hotel) {
      console.log('Hotel not found:', id);
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    console.log('Found hotel:', hotel.name.zh);
    console.log('Current hotel status:', hotel.status);
    console.log('Current hotel offline date:', hotel.offlineDate);
    
    // 检查权限：管理员可以下线任何酒店，商家只能下线自己创建的酒店
    if (req.user.role !== 'admin' && hotel.createdBy !== req.user.id) {
      console.log('Access denied for user:', req.user.id, 'role:', req.user.role);
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // 清除恢复日期
    hotel.restoreDate = null;
    
    // 检查下线日期
    if (offlineDate) {
      console.log('Processing offline date:', offlineDate);
      // 确保日期格式正确，使用YYYY-MM-DD格式创建日期对象
      const [year, month, day] = offlineDate.split('-').map(Number);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      today.setFullYear(today.getFullYear(), today.getMonth(), today.getDate());
      
      const offlineDt = new Date(year, month - 1, day);
      offlineDt.setHours(0, 0, 0, 0);
      
      console.log('Today:', today);
      console.log('Offline date:', offlineDt);
      console.log('Comparison result:', offlineDt <= today);
      
      // 如果下线日期在今天或之前，立即将状态改为offline
      if (offlineDt <= today) {
        console.log('Setting hotel status to offline (date is today or earlier)');
        hotel.status = 'offline';
      } else {
        console.log('Keeping hotel status as approved (date is in the future)');
        // 如果下线日期在未来，保持approved状态，等待到达日期后自动变为offline
        hotel.status = 'approved';
      }
      hotel.offlineDate = offlineDate;
      console.log('Setting hotel offline date to:', offlineDate);
    } else {
      console.log('No offline date provided, setting hotel status to offline');
      // 如果没有设置下线日期，立即将状态改为offline
      hotel.status = 'offline';
      hotel.offlineDate = null;
    }
    
    console.log('Saving hotel changes...');
    await hotel.save();
    console.log('Hotel saved successfully');
    console.log('New hotel status:', hotel.status);
    console.log('New hotel offline date:', hotel.offlineDate);
    console.log('New hotel restore date:', hotel.restoreDate);
    
    res.status(200).json({ success: true, hotel });
  } catch (error) {
    console.error('Error in offlineHotel:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 酒店上线
const onlineHotel = async (req, res) => {
  try {
    const { id } = req.params;
    
    const hotel = await Hotel.findByPk(id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    // 检查权限：管理员可以上线任何酒店，商家只能上线自己创建的酒店
    if (req.user.role !== 'admin' && hotel.createdBy !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    hotel.status = 'approved';
    hotel.offlineDate = null;
    hotel.restoreDate = null;
    await hotel.save();
    
    res.status(200).json({ success: true, hotel });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 取消下线操作
const cancelOffline = async (req, res) => {
  try {
    const { id } = req.params;
    
    const hotel = await Hotel.findByPk(id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    // 检查权限：管理员可以取消任何酒店的下线，商家只能取消自己酒店的下线
    if (req.user.role !== 'admin' && hotel.createdBy !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // 清除下线日期和恢复日期
    hotel.offlineDate = null;
    hotel.restoreDate = null;
    // 保持状态为approved
    hotel.status = 'approved';
    
    await hotel.save();
    
    res.status(200).json({ success: true, hotel });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 设置恢复营业日期
const setRestoreDate = async (req, res) => {
  try {
    const { id } = req.params;
    const { restoreDate } = req.body;
    
    const hotel = await Hotel.findByPk(id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    // 检查权限：管理员可以设置任何酒店的恢复日期，商家只能设置自己酒店的恢复日期
    if (req.user.role !== 'admin' && hotel.createdBy !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // 检查恢复日期
    if (!restoreDate) {
      return res.status(400).json({ message: 'Restore date is required' });
    }
    
    // 确保恢复日期在今天之后
    const [year, month, day] = restoreDate.split('-').map(Number);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    today.setFullYear(today.getFullYear(), today.getMonth(), today.getDate());
    
    const restoreDt = new Date(year, month - 1, day);
    restoreDt.setHours(0, 0, 0, 0);
    
    if (restoreDt <= today) {
      // 如果恢复日期是今天或更早，立即恢复营业
      hotel.status = 'approved';
      hotel.offlineDate = null;
      hotel.restoreDate = null;
    } else {
      // 设置恢复日期
      hotel.restoreDate = restoreDate;
      // 保持状态为offline
      hotel.status = 'offline';
    }
    
    await hotel.save();
    
    res.status(200).json({ success: true, hotel });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 酒店搜索
const searchHotels = async (req, res) => {
  try {
    const { keyword, city, starLevel, checkIn, checkOut, tags } = req.query;
    
    // 构建查询条件
    const where = { status: 'approved' };
    
    // 星级筛选
    if (starLevel) {
      where.starLevel = parseInt(starLevel);
    }
    
    // 获取所有已批准的酒店
    let hotels = await Hotel.findAll({ where });
    
    // 城市筛选（双向模糊匹配）
    if (city) {
      hotels = hotels.filter(hotel => {
        const hotelData = hotel.toJSON();
        return hotelData.city.includes(city) || city.includes(hotelData.city) || hotelData.address.includes(city);
      });
    }
    
    // 关键词搜索
    if (keyword) {
      hotels = hotels.filter(hotel => {
        const hotelData = hotel.toJSON();
        return (
          hotelData.name.zh.includes(keyword) ||
          hotelData.name.en.toLowerCase().includes(keyword.toLowerCase()) ||
          hotelData.address.includes(keyword) ||
          hotelData.city.includes(keyword)
        );
      });
    }
    
    // 标签筛选
    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : [tags];
      hotels = hotels.filter(hotel => {
        const hotelData = hotel.toJSON();
        const hotelTags = hotelData.tags || [];
        return tagArray.some(tag => hotelTags.includes(tag));
      });
    }
    
    // 根据入住和退房日期筛选
    if (checkIn && checkOut) {
      // 确保日期格式正确，使用YYYY-MM-DD格式创建日期对象
      const [checkInYear, checkInMonth, checkInDay] = checkIn.split('-').map(Number);
      const checkInDate = new Date(checkInYear, checkInMonth - 1, checkInDay);
      checkInDate.setHours(0, 0, 0, 0);
      
      const [checkOutYear, checkOutMonth, checkOutDay] = checkOut.split('-').map(Number);
      const checkOutDate = new Date(checkOutYear, checkOutMonth - 1, checkOutDay);
      checkOutDate.setHours(0, 0, 0, 0);
      
      console.log('Check-in date:', checkInDate);
      console.log('Check-out date:', checkOutDate);
      
      hotels = hotels.filter(hotel => {
        const hotelData = hotel.toJSON();
        // 如果酒店有离线日期，检查离线日期是否在整个入住期间之后
        if (hotelData.offlineDate) {
          const [offlineYear, offlineMonth, offlineDay] = hotelData.offlineDate.split('-').map(Number);
          const offlineDate = new Date(offlineYear, offlineMonth - 1, offlineDay);
          offlineDate.setHours(0, 0, 0, 0);
          
          console.log('Hotel ID:', hotelData.id);
          console.log('Hotel name:', hotelData.name.zh);
          console.log('Hotel offline date:', offlineDate);
          console.log('Check-in < offline:', checkInDate < offlineDate);
          console.log('Check-out <= offline:', checkOutDate <= offlineDate);
          console.log('Result:', checkInDate < offlineDate && checkOutDate <= offlineDate);
          
          // 只有当入住日期和离店日期都在下线日期之前，才显示酒店
          return checkInDate < offlineDate && checkOutDate <= offlineDate;
        }
        // 没有离线日期的酒店始终可用
        return true;
      });
      
      console.log('After date filtering, hotels count:', hotels.length);
    }
    
    // 转换为 JSON 格式并添加固定的评分和评论数，计算最低价格
    const hotelsWithDetails = await Promise.all(
      hotels.map(async (hotel) => {
        const hotelData = hotel.toJSON();
        
        // 获取酒店的所有房型
        const roomTypes = await RoomType.findAll({ where: { hotelId: hotelData.id } });
        
        // 计算最低价格
        let minPrice = 388; // 默认价格
        if (roomTypes.length > 0) {
          minPrice = Math.min(...roomTypes.map(room => room.price));
        }
        
        return {
          ...hotelData,
          score: 4.8,
          reviewCount: 128,
          minPrice,
          tags: hotelData.tags || []
        };
      })
    );
    
    res.status(200).json({ success: true, hotels: hotelsWithDetails });
  } catch (error) {
    console.error('Search hotels error:', error.message);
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

// 删除酒店
const deleteHotel = async (req, res) => {
  try {
    const { id } = req.params;
    
    const hotel = await Hotel.findByPk(id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    
    // 检查权限：管理员可以删除任何酒店，商家只能删除自己创建的酒店
    if (req.user.role !== 'admin' && hotel.createdBy !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // 删除酒店相关的房型和折扣
    await RoomType.destroy({ where: { hotelId: id } });
    await Discount.destroy({ where: { hotelId: id } });
    
    // 删除酒店
    await hotel.destroy();
    
    res.status(200).json({ success: true, message: 'Hotel deleted successfully' });
  } catch (error) {
    console.error('Delete hotel error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// 上传酒店图片
const uploadHotelImage = async (req, res) => {
  try {
    console.log('=== 上传酒店图片 ===');
    console.log('用户ID:', req.user.id);
    console.log('用户角色:', req.user.role);
    console.log('酒店ID:', req.body.hotelId);
    console.log('上传的文件:', req.file);
    
    // 验证酒店是否存在
    const hotel = await Hotel.findByPk(req.body.hotelId);
    if (!hotel) {
      return res.status(404).json({ success: false, message: '酒店不存在' });
    }
    
    // 检查权限：管理员可以上传任何酒店的图片，商家只能上传自己创建的酒店的图片
    if (req.user.role !== 'admin' && hotel.createdBy !== req.user.id) {
      return res.status(403).json({ success: false, message: '无权限上传此酒店的图片' });
    }
    
    // 构建图片URL
    const imageUrl = `http://localhost:3000/uploads/${req.file.filename}`;
    console.log('图片URL:', imageUrl);
    
    // 更新酒店的图片数组
    const currentImages = hotel.images || [];
    currentImages.push(imageUrl);
    await hotel.update({ images: currentImages });
    
    res.status(200).json({ 
      success: true, 
      message: '图片上传成功',
      imageUrl: imageUrl
    });
  } catch (error) {
    console.error('上传酒店图片错误:', error.message);
    res.status(500).json({ success: false, message: '上传失败', error: error.message });
  }
};

// 获取Banner酒店列表
const getBannerHotels = async (req, res) => {
  try {
    console.log('=== 获取Banner酒店列表 ===');
    
    // 获取所有Banner酒店，按bannerOrder排序，不检查状态以确保稳定显示，限制返回5个
    const bannerHotels = await Hotel.findAll({
      where: { banner: true },
      order: [['bannerOrder', 'ASC']],
      limit: 5
    });
    
    console.log('Banner酒店数量:', bannerHotels.length);
    
    res.status(200).json({ success: true, hotels: bannerHotels });
  } catch (error) {
    console.error('获取Banner酒店列表错误:', error.message);
    res.status(500).json({ success: false, message: '获取Banner酒店失败', error: error.message });
  }
};

// 设置酒店为Banner
const setHotelBanner = async (req, res) => {
  try {
    console.log('=== 设置酒店为Banner ===');
    console.log('用户ID:', req.user.id);
    console.log('用户角色:', req.user.role);
    console.log('酒店ID:', req.params.id);
    console.log('请求体:', req.body);
    
    // 验证酒店是否存在
    const hotel = await Hotel.findByPk(req.params.id);
    if (!hotel) {
      return res.status(404).json({ success: false, message: '酒店不存在' });
    }
    
    // 检查权限：只有管理员可以设置Banner酒店
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: '无权限设置Banner酒店' });
    }
    
    // 检查Banner酒店数量是否已经达到5个
    const currentBannerCount = await Hotel.count({ where: { banner: true } });
    if (currentBannerCount >= 5 && !hotel.banner) {
      return res.status(400).json({ success: false, message: 'Banner酒店数量已达到上限（5个）' });
    }
    
    // 设置Banner状态和顺序
    const bannerOrder = req.body.bannerOrder || 0;
    await hotel.update({ banner: true, bannerOrder });
    
    console.log(`酒店 ${hotel.name.zh} 已设置为Banner，顺序: ${bannerOrder}`);
    
    res.status(200).json({ 
      success: true, 
      message: '酒店已设置为Banner',
      hotel: hotel
    });
  } catch (error) {
    console.error('设置酒店为Banner错误:', error.message);
    res.status(500).json({ success: false, message: '设置Banner失败', error: error.message });
  }
};

// 取消酒店的Banner状态
const cancelHotelBanner = async (req, res) => {
  try {
    console.log('=== 取消酒店的Banner状态 ===');
    console.log('用户ID:', req.user.id);
    console.log('用户角色:', req.user.role);
    console.log('酒店ID:', req.params.id);
    
    // 验证酒店是否存在
    const hotel = await Hotel.findByPk(req.params.id);
    if (!hotel) {
      return res.status(404).json({ success: false, message: '酒店不存在' });
    }
    
    // 检查权限：只有管理员可以取消Banner酒店
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: '无权限取消Banner酒店' });
    }
    
    // 取消Banner状态
    await hotel.update({ banner: false, bannerOrder: 0 });
    
    console.log(`酒店 ${hotel.name.zh} 已取消Banner状态`);
    
    res.status(200).json({ 
      success: true, 
      message: '酒店已取消Banner状态',
      hotel: hotel
    });
  } catch (error) {
    console.error('取消酒店的Banner状态错误:', error.message);
    res.status(500).json({ success: false, message: '取消Banner失败', error: error.message });
  }
};

// 更新Banner酒店顺序
const updateBannerOrder = async (req, res) => {
  try {
    console.log('=== 更新Banner酒店顺序 ===');
    console.log('用户ID:', req.user.id);
    console.log('用户角色:', req.user.role);
    console.log('请求体:', req.body);
    
    // 检查权限：只有管理员可以更新Banner顺序
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: '无权限更新Banner顺序' });
    }
    
    // 支持两种格式：单个酒店更新和批量更新
    if (req.body.hotelId && req.body.order !== undefined) {
      // 单个酒店更新
      const hotel = await Hotel.findByPk(req.body.hotelId);
      if (!hotel) {
        return res.status(404).json({ success: false, message: '酒店不存在' });
      }
      await hotel.update({ bannerOrder: req.body.order });
      console.log(`酒店 ${hotel.name.zh} 的Banner顺序已更新为: ${req.body.order}`);
    } else if (req.body.orders && Array.isArray(req.body.orders)) {
      // 批量更新
      for (const item of req.body.orders) {
        const hotel = await Hotel.findByPk(item.hotelId);
        if (hotel) {
          await hotel.update({ bannerOrder: item.order });
          console.log(`酒店 ${hotel.name.zh} 的Banner顺序已更新为: ${item.order}`);
        }
      }
    } else {
      return res.status(400).json({ success: false, message: '无效的请求数据' });
    }
    
    res.status(200).json({ 
      success: true, 
      message: 'Banner酒店顺序已更新'
    });
  } catch (error) {
    console.error('更新Banner酒店顺序错误:', error.message);
    res.status(500).json({ success: false, message: '更新Banner顺序失败', error: error.message });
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
  cancelOffline,
  setRestoreDate,
  searchHotels,
  getHotelStats,
  getAllHotels,
  deleteHotel,
  uploadHotelImage,
  getBannerHotels,
  setHotelBanner,
  cancelHotelBanner,
  updateBannerOrder
};