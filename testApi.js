async function testHotelApi() {
  try {
    console.log('测试后端酒店API...');
    
    // 先登录获取token
    console.log('1. 登录管理员账号');
    const loginResponse = await fetch('http://localhost:3000/api/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: '123@qq.com',
        password: '123456'
      })
    });
    
    const loginData = await loginResponse.json();
    const token = loginData.token;
    console.log('登录成功，获取到token');
    
    // 测试获取所有酒店
    console.log('\n2. 测试获取所有酒店');
    const hotelsResponse = await fetch('http://localhost:3000/api/hotels', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('获取酒店列表状态:', hotelsResponse.status);
    const hotelsData = await hotelsResponse.json();
    console.log('获取酒店列表数据:', hotelsData);
    
    // 测试获取已通过的酒店
    console.log('\n3. 测试获取已通过的酒店');
    const approvedResponse = await fetch('http://localhost:3000/api/hotels?status=approved', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('获取已通过酒店状态:', approvedResponse.status);
    const approvedData = await approvedResponse.json();
    console.log('获取已通过酒店数据:', approvedData);
    
  } catch (error) {
    console.error('测试出错:', error.message);
  } finally {
    process.exit();
  }
}

testHotelApi();