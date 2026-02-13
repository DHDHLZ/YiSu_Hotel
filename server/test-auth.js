const jwt = require('jsonwebtoken');
const config = require('./config/config');
const { User } = require('./models');

async function testAuth() {
  try {
    console.log('=== 测试认证流程 ===\n');
    
    // 1. 获取所有用户
    const users = await User.findAll();
    console.log('数据库中的用户:');
    users.forEach(user => {
      console.log(`ID: ${user.id}, Username: ${user.username}, Email: ${user.email}, Role: ${user.role}`);
    });
    
    // 2. 测试商家用户登录
    const merchantUser = await User.findOne({ where: { role: 'merchant' } });
    if (merchantUser) {
      console.log('\n=== 测试商家用户认证 ===');
      console.log('商家用户:', merchantUser.toJSON());
      
      // 生成token
      const token = jwt.sign({ _id: merchantUser.id }, config.JWT_SECRET, { expiresIn: '24h' });
      console.log('生成的Token:', token);
      
      // 验证token
      const decoded = jwt.verify(token, config.JWT_SECRET);
      console.log('解码后的Token:', decoded);
      
      // 检查用户是否存在
      const verifiedUser = await User.findByPk(decoded._id);
      console.log('验证后的用户:', verifiedUser ? verifiedUser.toJSON() : '用户不存在');
    }
    
    // 3. 测试管理员用户登录
    const adminUser = await User.findOne({ where: { role: 'admin' } });
    if (adminUser) {
      console.log('\n=== 测试管理员用户认证 ===');
      console.log('管理员用户:', adminUser.toJSON());
      
      // 生成token
      const token = jwt.sign({ _id: adminUser.id }, config.JWT_SECRET, { expiresIn: '24h' });
      console.log('生成的Token:', token);
      
      // 验证token
      const decoded = jwt.verify(token, config.JWT_SECRET);
      console.log('解码后的Token:', decoded);
      
      // 检查用户是否存在
      const verifiedUser = await User.findByPk(decoded._id);
      console.log('验证后的用户:', verifiedUser ? verifiedUser.toJSON() : '用户不存在');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('测试失败:', error);
    process.exit(1);
  }
}

testAuth();