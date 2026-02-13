const bcrypt = require('bcrypt');

// 测试密码加密和验证
async function testPassword() {
  const password = 'password123';
  console.log('原始密码:', password);
  
  // 加密密码
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  console.log('加密后的密码:', hashedPassword);
  
  // 验证密码
  const isMatch = await bcrypt.compare(password, hashedPassword);
  console.log('密码验证结果:', isMatch);
  
  // 验证错误的密码
  const wrongPassword = 'wrongpassword';
  const isMatchWrong = await bcrypt.compare(wrongPassword, hashedPassword);
  console.log('错误密码验证结果:', isMatchWrong);
}

testPassword().catch(console.error);