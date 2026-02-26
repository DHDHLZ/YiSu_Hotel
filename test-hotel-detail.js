const axios = require('axios');

async function testHotelDetail() {
  try {
    console.log('Testing hotel detail API endpoint...');
    
    const response = await axios.get('http://localhost:3000/api/hotels/detail/1039', {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('API Response Status:', response.status);
    console.log('API Response Data:', response.data);
    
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

testHotelDetail();