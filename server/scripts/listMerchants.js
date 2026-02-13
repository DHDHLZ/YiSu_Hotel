const { sequelize } = require('../config/db');
const User = require('../models/User');

const listMerchants = async () => {
  try {
    // 同步数据库
    await sequelize.sync();
    console.log('数据库同步完成');

    // 查询所有商家用户
    const merchants = await User.findAll({ 
      where: { role: 'merchant' },
      attributes: ['id', 'username', 'email']
    });

    console.log('商家账号列表:');
    console.log('====================================');
    console.log('ID  | 用户名       | 邮箱');
    console.log('====================================');

    merchants.forEach(merchant => {
      console.log(`${merchant.id.toString().padEnd(3)} | ${merchant.username.padEnd(10)} | ${merchant.email}`);
    });

    console.log('====================================');
    console.log(`共 ${merchants.length} 个商家账号`);
    console.log('所有商家密码均为: password123');
  } catch (error) {
    console.error('查询商家账号失败:', error);
  } finally {
    await sequelize.close();
  }
};

listMerchants();
