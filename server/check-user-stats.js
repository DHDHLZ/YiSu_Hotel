const { sequelize } = require('./config/db');
const User = require('./models/User');

async function checkUserStats() {
  try {
    // 同步数据库
    await sequelize.sync();
    console.log('数据库同步完成');

    // 查询所有用户
    console.log('查询所有用户数据...');
    const users = await User.findAll({ raw: true });
    
    // 按角色统计
    const customerCount = users.filter(u => u.role === 'customer').length;
    const merchantCount = users.filter(u => u.role === 'merchant').length;
    const adminCount = users.filter(u => u.role === 'admin').length;
    const totalCount = users.length;
    
    console.log('用户统计:');
    console.log('==================================');
    console.log('客户账户:', customerCount);
    console.log('商家账户:', merchantCount);
    console.log('管理员账户:', adminCount);
    console.log('总账户数:', totalCount);
    console.log('==================================');

  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    if (sequelize) {
      await sequelize.close();
    }
  }
}

checkUserStats();
