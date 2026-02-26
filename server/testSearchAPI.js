const axios = require('axios');

// 测试搜索API
async function testSearchAPI() {
  try {
    console.log('=== 测试搜索API ===');
    
    // 测试1：搜索北京市
    console.log('\n测试1：搜索北京市');
    const response1 = await axios.get('http://localhost:3000/api/hotels/search', {
      params: {
        city: '北京市',
        keyword: '',
        checkIn: '2026-02-26',
        checkOut: '2026-02-27'
      }
    });
    console.log('北京市搜索结果:', response1.data.hotels.length, '个酒店');
    
    // 测试2：搜索贵阳
    console.log('\n测试2：搜索贵阳');
    const response2 = await axios.get('http://localhost:3000/api/hotels/search', {
      params: {
        city: '贵阳',
        keyword: '',
        checkIn: '2026-02-26',
        checkOut: '2026-02-27'
      }
    });
    console.log('贵阳搜索结果:', response2.data.hotels.length, '个酒店');
    
    // 测试3：搜索关键词
    console.log('\n测试3：搜索关键词"主题"');
    const response3 = await axios.get('http://localhost:3000/api/hotels/search', {
      params: {
        keyword: '主题',
        checkIn: '2026-02-26',
        checkOut: '2026-02-27'
      }
    });
    console.log('关键词"主题"搜索结果:', response3.data.hotels.length, '个酒店');
    
  } catch (error) {
    console.error('测试搜索API时出错:', error.message);
  }
}

testSearchAPI();
