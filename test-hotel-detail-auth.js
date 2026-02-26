const axios = require('axios');

async function testHotelDetailWithAuth() {
  try {
    console.log('Testing hotel detail API with authentication...');
    
    // 首先登录获取token
    const loginResponse = await axios.post('http://localhost:3000/api/users/login', {
      email: 'merchant376@example.com',
      password: '123456'
    });
    
    console.log('Login Response Status:', loginResponse.status);
    console.log('Login Response Data:', loginResponse.data);
    
    if (!loginResponse.data.success || !loginResponse.data.token) {
      console.error('Login failed');
      return;
    }
    
    const token = loginResponse.data.token;
    console.log('Token:', token);
    
    // 测试酒店详情API
    const hotelDetailResponse = await axios.get('http://localhost:3000/api/hotels/detail/1039', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Hotel Detail API Response Status:', hotelDetailResponse.status);
    console.log('Hotel Detail API Response Data:', hotelDetailResponse.data);
    
  } catch (error) {
    console.error('Error testing hotel detail API:');
    if (error.response) {
      console.error('Response Status:', error.response.status);
      console.error('Response Data:', error.response.data);
    } else if (error.request) {
      console.error('No response received:', error.request);
    } else {
      console.error('Error:', error.message);
    }
  }
}

testHotelDetailWithAuth();