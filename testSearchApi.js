async function testSearchApi() {
  try {
    console.log('测试后端酒店搜索API...');
    
    // 测试搜索武汉的酒店
    console.log('\n1. 测试搜索武汉的酒店');
    const searchResponse = await fetch('http://localhost:3000/api/hotels/search?keyword=武汉', {
      method: 'GET'
    });
    
    console.log('搜索状态:', searchResponse.status);
    const searchData = await searchResponse.json();
    console.log('搜索结果:', searchData);
    
    if (searchData.success && searchData.hotels.length > 0) {
      console.log('\n酒店详情:');
      searchData.hotels.forEach((hotel, index) => {
        console.log(`${index + 1}. ${hotel.name.zh || hotel.name}`);
        console.log(`   评分: ${hotel.score}, 点评数: ${hotel.reviewCount}`);
        console.log(`   最低价格: ${hotel.minPrice}`);
      });
      
      // 再次搜索，验证点评数是否一致
      console.log('\n2. 再次搜索，验证点评数是否一致');
      const searchResponse2 = await fetch('http://localhost:3000/api/hotels/search?keyword=武汉', {
        method: 'GET'
      });
      
      const searchData2 = await searchResponse2.json();
      if (searchData2.success && searchData2.hotels.length > 0) {
        console.log('第二次搜索结果:');
        searchData2.hotels.forEach((hotel, index) => {
          console.log(`${index + 1}. ${hotel.name.zh || hotel.name}`);
          console.log(`   评分: ${hotel.score}, 点评数: ${hotel.reviewCount}`);
        });
        
        // 比较两次搜索的点评数
        console.log('\n3. 比较两次搜索的点评数:');
        for (let i = 0; i < Math.min(searchData.hotels.length, searchData2.hotels.length); i++) {
          const hotel1 = searchData.hotels[i];
          const hotel2 = searchData2.hotels[i];
          const scoreMatch = hotel1.score === hotel2.score;
          const reviewMatch = hotel1.reviewCount === hotel2.reviewCount;
          console.log(`${hotel1.name.zh || hotel1.name}:`);
          console.log(`   评分一致: ${scoreMatch} (${hotel1.score} vs ${hotel2.score})`);
          console.log(`   点评数一致: ${reviewMatch} (${hotel1.reviewCount} vs ${hotel2.reviewCount})`);
        }
      }
    }
    
  } catch (error) {
    console.error('测试出错:', error.message);
  } finally {
    process.exit();
  }
}

testSearchApi();