const User = require('../models/User');
const sequelize = require('../config/db').sequelize;

(async () => {
  try {
    await sequelize.sync();
    
    const merchants = await User.findAll({ 
      where: { role: 'merchant' }, 
      limit: 10 
    });
    
    console.log('前10个商家账户:');
    console.log('====================================');
    merchants.forEach((m, index) => {
      console.log(`${index + 1}. 邮箱: ${m.email}`);
      console.log(`   用户名: ${m.username}`);
      console.log(`   密码: password123`);
      console.log('------------------------------------');
    });
    
    console.log(`共找到 ${merchants.length} 个商家账户`);
    
  } catch (error) {
    console.error('查看商家账户失败:', error);
  } finally {
    await sequelize.close();
  }
})();
