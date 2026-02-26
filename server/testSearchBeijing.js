const axios = require('axios');

// 测试搜索北京酒店
async function testSearchBeijing() {
  try {
    console.log('=== 测试搜索北京酒店 ===');
    
    // 测试1：搜索"北京市"
    console.log('\n测试1：搜索"北京市"');
    console.log('请求URL:', 'http://localhost:3000/api/hotels/search');
    console.log('请求参数:', {
      city: '北京市',
      keyword: '',
      checkIn: '2026-02-26',
      checkOut: '2026-02-27'
    });
    
    const response1 = await axios.get('http://localhost:3000/api/hotels/search', {
      params: {
        city: '北京市',
        keyword: '',
        checkIn: '2026-02-26',
        checkOut: '2026-02-27'
      }
    });
    
    console.log('响应状态:', response1.status);
    console.log('响应数据:', JSON.stringify(response1.data, null, 2));
    console.log('北京搜索结果:', response1.data.hotels.length, '个酒店');
    
    // 测试2：搜索"北京"（不带市）
    console.log('\n测试2：搜索"北京"');
    const response2 = await axios.get('http://localhost:3000/api/hotels/search', {
      params: {
        city: '北京',
        keyword: '',
        checkIn: '2026-02-26',
        checkOut: '2026-02-27'
      }
    });
    
    console.log('响应状态:', response2.status);
    console.log('响应数据:', JSON.stringify(response2.data, null, 2));
    console.log('北京搜索结果:', response2.data.hotels.length, '个酒店');
    
    // 测试3：不指定城市，只搜索关键词
    console.log('\n测试3：搜索关键词"北京"');
    const response3 = await axios.get('http://localhost:3000/api/hotels/search', {
      params: {
        keyword: '北京',
        checkIn: '2026-02-26',
        checkOut: '2026-02-27'
      }
    });
    
    console.log('响应状态:', response3.status);
    console.log('响应数据:', JSON.stringify(response3.data, null, 2));
    console.log('北京关键词搜索结果:', response3.data.hotels.length, '个酒店');
    
  } catch (error) {
    console.error('测试搜索API时出错:', error.message);
    if (error.response) {
      console.error('响应数据:', error.response.data);
    }
  }
}

testSearchBeijing();
