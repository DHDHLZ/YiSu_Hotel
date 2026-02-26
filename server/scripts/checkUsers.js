// 检查数据库中的用户信息
const { User } = require('../models');

async function checkUsers() {
  try {
    console.log('开始检查数据库中的用户信息...');
    
    // 获取所有用户
    const users = await User.findAll();
    console.log(`找到 ${users.length} 个用户`);
    
    // 打印每个用户的信息
    for (const user of users) {
      console.log('------------------------');
      console.log(`ID: ${user.id}`);
      console.log(`用户名: ${user.username}`);
      console.log(`邮箱: ${user.email}`);
      console.log(`角色: ${user.role}`);
      console.log(`密码: ${user.password}`);
      console.log(`登录尝试次数: ${user.loginAttempts}`);
      console.log(`锁定时间: ${user.lockUntil}`);
      console.log(`创建时间: ${user.createdAt}`);
      console.log(`更新时间: ${user.updatedAt}`);
    }
    
    console.log('------------------------');
    console.log('用户信息检查完成！');
  } catch (error) {
    console.error('检查用户信息时出错:', error.message);
  } finally {
    // 退出进程
    process.exit();
  }
}

// 执行脚本
checkUsers();