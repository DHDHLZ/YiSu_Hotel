const bcrypt = require('bcrypt');
const { sequelize } = require('./config/db');
const { User } = require('./models');

async function resetPasswords() {
  try {
    console.log('连接数据库...');
    await sequelize.authenticate();
    console.log('数据库连接成功');
    
    console.log('\n重置用户密码...');
    
    // 新密码
    const newPassword = '123456';
    
    // 生成密码哈希
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);
    
    // 更新所有用户的密码
    const [updated] = await User.update(
      { password: passwordHash },
      { where: {} }
    );
    
    console.log(`成功更新 ${updated} 个用户的密码`);
    console.log(`新密码: ${newPassword}`);
    
    // 验证更新后的密码
    console.log('\n验证更新后的密码...');
    const users = await User.findAll({ raw: true });
    
    for (const user of users) {
      const isMatch = await bcrypt.compare(newPassword, user.password);
      console.log(`${user.username} (${user.email}): ${isMatch ? '密码正确' : '密码错误'}`);
    }
    
  } catch (error) {
    console.error('重置密码失败:', error);
  } finally {
    await sequelize.close();
  }
}

resetPasswords();
