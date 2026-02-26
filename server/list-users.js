const { User } = require('./models');

// 列出所有用户
async function listUsers() {
  try {
    console.log('列出所有用户...');
    
    // 查找所有用户
    const users = await User.findAll({
      limit: 20 // 只显示前20个用户
    });
    
    console.log(`找到 ${users.length} 个用户:`);
    users.forEach(user => {
      console.log(`ID: ${user.id}, Email: ${user.email}, Role: ${user.role}, Username: ${user.username}`);
    });
    
  } catch (error) {
    console.error('列出用户失败:', error.message);
  }
}

listUsers();
