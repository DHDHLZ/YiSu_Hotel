const jwt = require('jsonwebtoken');
const config = require('./config/config');
const { User, Hotel } = require('./models');

async function testHotelCreation() {
  try {
    console.log('=== 测试酒店创建流程 ===\n');
    
    // 1. 获取商家用户
    const merchantUser = await User.findOne({ where: { role: 'merchant' } });
    if (!merchantUser) {
      console.log('没有找到商家用户');
      process.exit(1);
    }
    
    console.log('商家用户:', merchantUser.toJSON());
    
    // 2. 生成token
    const token = jwt.sign({ _id: merchantUser.id }, config.JWT_SECRET, { expiresIn: '24h' });
    console.log('\n生成的Token:', token);
    
    // 3. 模拟创建酒店的数据
    const hotelData = {
      name: {
        zh: '测试酒店',
        en: 'Test Hotel'
      },
      address: '测试地址123号',
      starLevel: 4,
      openingDate: '2024-01-01',
      images: ['https://example.com/image1.jpg'],
      attractions: ['景点1', '景点2'],
      transportation: ['地铁1号线', '公交2路'],
      shoppingMalls: ['商场1', '商场2'],
      amenities: ['免费WiFi', '早餐', '健身房']
    };
    
    console.log('\n酒店数据:', hotelData);
    
    // 4. 直接使用Sequelize创建酒店（绕过API）
    console.log('\n=== 直接使用Sequelize创建酒店 ===');
    const hotel = await Hotel.create({
      name: hotelData.name,
      address: hotelData.address,
      starLevel: hotelData.starLevel,
      openingDate: hotelData.openingDate,
      images: hotelData.images,
      attractions: hotelData.attractions,
      transportation: hotelData.transportation,
      shoppingMalls: hotelData.shoppingMalls,
      createdBy: merchantUser.id
    });
    
    console.log('创建的酒店:', hotel.toJSON());
    
    // 5. 查询所有酒店
    const allHotels = await Hotel.findAll();
    console.log('\n=== 数据库中的所有酒店 ===');
    allHotels.forEach(h => {
      console.log(`ID: ${h.id}, Name: ${JSON.stringify(h.name)}, CreatedBy: ${h.createdBy}, Status: ${h.status}`);
    });
    
    // 6. 删除测试酒店
    await hotel.destroy();
    console.log('\n测试酒店已删除');
    
    process.exit(0);
  } catch (error) {
    console.error('测试失败:', error);
    process.exit(1);
  }
}

testHotelCreation();