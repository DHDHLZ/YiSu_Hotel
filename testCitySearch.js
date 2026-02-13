async function testCitySearch() {
  try {
    console.log('测试城市搜索功能...');
    
    // 测试搜索武汉的酒店
    console.log('\n1. 测试搜索武汉的酒店');
    const searchResponse = await fetch('http://localhost:3000/api/hotels/search?city=武汉市', {
      method: 'GET'
    });
    
    console.log('搜索状态:', searchResponse.status);
    const searchData = await searchResponse.json();
    console.log('搜索结果:', searchData);
    
    if (searchData.success && searchData.hotels.length > 0) {
      console.log('\n酒店详情:');
      searchData.hotels.forEach((hotel, index) => {
        console.log(`${index + 1}. ${hotel.name.zh || hotel.name}`);
        console.log(`   城市: ${hotel.city}`);
        console.log(`   地址: ${hotel.address}`);
        console.log(`   评分: ${hotel.score}, 点评数: ${hotel.reviewCount}`);
      });
    }
    
    // 测试搜索北京的酒店（应该没有结果）
    console.log('\n2. 测试搜索北京的酒店（应该没有结果）');
    const beijingResponse = await fetch('http://localhost:3000/api/hotels/search?city=北京市', {
      method: 'GET'
    });
    
    console.log('搜索状态:', beijingResponse.status);
    const beijingData = await beijingResponse.json();
    console.log('搜索结果:', beijingData);
    
  } catch (error) {
    console.error('测试出错:', error.message);
  } finally {
    process.exit();
  }
}

testCitySearch();