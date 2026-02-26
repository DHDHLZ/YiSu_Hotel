const jwt = require('jsonwebtoken');

const config = {
  JWT_SECRET: 'your-secret-key-here',
  JWT_EXPIRES_IN: '24h'
};

// 生成一个新的 token
const generateToken = (user) => {
  return jwt.sign(
    { _id: user.id, role: user.role },
    config.JWT_SECRET,
    { expiresIn: config.JWT_EXPIRES_IN }
  );
};

// 测试 token
const testToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOjM3Niwicm9sZSI6Im1lcmNoYW50IiwiaWF0IjoxNzcxODM4OTk0LCJleHAiOjE3NzE5MjUzOTR9.C0bBdPmst1woa_1g05pzc298WeCL-rYlacFWr09j028';

// 解码测试 token
try {
  const decoded = jwt.decode(testToken);
  console.log('Decoded token:', decoded);
} catch (error) {
  console.error('Error decoding token:', error);
}

// 生成新的 token
const newToken = generateToken({ id: 376, role: 'merchant' });
console.log('New token:', newToken);

// 解码新的 token
try {
  const decodedNewToken = jwt.decode(newToken);
  console.log('Decoded new token:', decodedNewToken);
} catch (error) {
  console.error('Error decoding new token:', error);
}
