const { sequelize } = require('./config/db');
const { User } = require('./models');

async function checkUsers() {
  try {
    console.log('连接数据库...');
    await sequelize.authenticate();
    console.log('数据库连接成功');
    
    console.log('\n查询所有用户数据...');
    const users = await User.findAll({
      raw: true
    });
    
    console.log('用户数量:', users.length);
    users.forEach((user, index) => {
      console.log(`\n用户 ${index + 1}:`);
      console.log('ID:', user.id);
      console.log('用户名:', user.username);
      console.log('邮箱:', user.email);
      console.log('角色:', user.role);
      console.log('密码长度:', user.password ? user.password.length : 0);
      console.log('密码格式:', user.password ? (user.password.startsWith('$2b$') ? 'bcrypt加密' : '明文或其他格式') : '无密码');
    });
    
  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await sequelize.close();
  }
}

checkUsers();
