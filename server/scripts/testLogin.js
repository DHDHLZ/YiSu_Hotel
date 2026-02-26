const User = require('../models/User');
const sequelize = require('../config/db').sequelize;

(async () => {
  try {
    await sequelize.sync();
    
    console.log('=== 测试商家账户登录 ===');
    console.log('========================');
    
    // 测试的商家邮箱列表
    const testEmails = [
      'merchant1@gmail.com',
      'merchant2@163.com', 
      'merchant3@163.com',
      'merchant4@yahoo.com',
      'merchant5@163.com'
    ];
    
    for (const email of testEmails) {
      console.log(`\n测试邮箱: ${email}`);
      console.log('------------------------');
      
      // 查找用户
      const user = await User.findOne({ where: { email } });
      
      if (user) {
        console.log('✅ 账号存在');
        console.log(`   用户名: ${user.username}`);
        console.log(`   角色: ${user.role}`);
        console.log(`   邮箱: ${user.email}`);
        console.log(`   密码哈希: ${user.password.substring(0, 20)}...`);
        console.log(`   登录尝试次数: ${user.loginAttempts}`);
        console.log(`   锁定时间: ${user.lockUntil || '无'}`);
        
        // 测试密码验证
        const testPassword = 'password123';
        const isMatch = await user.matchPassword(testPassword);
        console.log(`   密码验证: ${isMatch ? '✅ 正确' : '❌ 错误'}`);
        
        // 测试账号是否被锁定
        console.log(`   账号状态: ${user.isLocked() ? '❌ 已锁定' : '✅ 正常'}`);
        
      } else {
        console.log('❌ 账号不存在');
      }
    }
    
    // 统计所有商家账户
    const allMerchants = await User.findAll({ where: { role: 'merchant' } });
    console.log(`\n=== 统计信息 ===`);
    console.log(`总商家账户数: ${allMerchants.length}`);
    console.log(`================`);
    
  } catch (error) {
    console.error('测试失败:', error);
  } finally {
    await sequelize.close();
  }
})();
