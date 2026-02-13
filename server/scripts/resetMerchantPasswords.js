const { sequelize } = require('../config/db');
const User = require('../models/User');
const bcrypt = require('bcrypt');

const resetMerchantPasswords = async () => {
  try {
    // 同步数据库
    await sequelize.sync();
    console.log('数据库同步完成');

    // 查询所有商家用户
    const merchants = await User.findAll({ where: { role: 'merchant' } });
    console.log(`找到 ${merchants.length} 个商家用户`);

    // 重置每个商家的密码
    let count = 0;
    for (const merchant of merchants) {
      try {
        // 直接更新密码，让模型的beforeUpdate钩子来哈希
        await merchant.update({ password: 'password123' });
        count++;
        console.log(`重置商家密码: ${merchant.username} (${merchant.email})`);
      } catch (error) {
        console.error(`重置商家密码失败 ${merchant.username}:`, error);
      }
    }

    console.log(`共重置 ${count} 个商家密码`);
    console.log('所有商家密码已重置为: password123');
  } catch (error) {
    console.error('重置密码失败:', error);
  } finally {
    await sequelize.close();
  }
};

resetMerchantPasswords();
