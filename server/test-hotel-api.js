const axios = require('axios');

async function testHotelCreationAPI() {
  try {
    console.log('=== 测试通过API创建酒店 ===\n');
    
    // 1. 先登录获取token
    console.log('1. 登录商家账号...');
    const loginResponse = await axios.post('http://localhost:3000/api/users/login', {
      email: '002@qq.com',
      password: 'password'
    });
    
    const { token, user } = loginResponse.data;
    console.log('登录成功!');
    console.log('Token:', token);
    console.log('用户:', user);
    
    // 2. 创建酒店
    console.log('\n2. 创建酒店...');
    const hotelData = {
      name: {
        zh: '测试酒店API',
        en: 'Test Hotel API'
      },
      address: '测试地址API 123号',
      starLevel: 4,
      openingDate: '2024-01-01',
      images: ['https://example.com/image1.jpg'],
      attractions: ['景点1', '景点2'],
      transportation: ['地铁1号线', '公交2路'],
      shoppingMalls: ['商场1', '商场2'],
      amenities: ['免费WiFi', '早餐', '健身房']
    };
    
    console.log('酒店数据:', JSON.stringify(hotelData, null, 2));
    
    const createResponse = await axios.post(
      'http://localhost:3000/api/hotels/create',
      hotelData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    console.log('\n创建成功!');
    console.log('响应:', createResponse.data);
    
    // 3. 查询商家的酒店列表
    console.log('\n3. 查询商家的酒店列表...');
    const hotelsResponse = await axios.get('http://localhost:3000/api/hotels/merchant', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('酒店列表:', hotelsResponse.data);
    
    process.exit(0);
  } catch (error) {
    console.error('\n测试失败!');
    console.error('错误信息:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
    process.exit(1);
  }
}

testHotelCreationAPI();