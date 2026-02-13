const bcrypt = require('bcrypt');
const { sequelize } = require('./config/db');
const { User } = require('./models');

async function testPasswords() {
  try {
    console.log('连接数据库...');
    await sequelize.authenticate();
    console.log('数据库连接成功');
    
    console.log('\n测试用户密码...');
    
    // 测试密码
    const testPassword = '123456';
    
    // 查询所有用户
    const users = await User.findAll({ raw: true });
    
    for (const user of users) {
      console.log(`\n测试用户: ${user.username} (${user.email})`);
      console.log(`密码哈希: ${user.password}`);
      
      try {
        const isMatch = await bcrypt.compare(testPassword, user.password);
        console.log(`密码匹配: ${isMatch}`);
      } catch (error) {
        console.error(`验证密码时出错: ${error.message}`);
      }
    }
    
  } catch (error) {
    console.error('测试失败:', error);
  } finally {
    await sequelize.close();
  }
}

testPasswords();
