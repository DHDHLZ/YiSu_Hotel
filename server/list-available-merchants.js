const { sequelize } = require('./config/db');
const User = require('./models/User');

async function listAvailableMerchants() {
  try {
    // 同步数据库
    await sequelize.sync();
    console.log('数据库同步完成');

    // 查询前10个商家用户
    const merchants = await User.findAll({ 
      where: { role: 'merchant' },
      limit: 10,
      raw: true 
    });

    console.log('可用的商家登录账号:');
    console.log('==================================');
    merchants.forEach((merchant, index) => {
      console.log(`${index + 1}. 邮箱: ${merchant.email}`);
      console.log(`   密码: password123`);
      console.log(`   用户名: ${merchant.username}`);
      console.log('');
    });
    console.log('==================================');
    console.log('注意: 所有商家密码都是 password123');

  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    if (sequelize) {
      await sequelize.close();
    }
  }
}

listAvailableMerchants();
