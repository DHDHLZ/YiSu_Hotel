const { User } = require('./models');

async function viewAllUsers() {
  try {
    console.log('=== 数据库中的所有账号 ===\n');
    
    const users = await User.findAll({
      attributes: ['id', 'username', 'email', 'role', 'createdAt', 'updatedAt'],
      order: [['id', 'ASC']]
    });
    
    if (users.length === 0) {
      console.log('数据库中没有用户账号');
      return;
    }
    
    console.log(`总共有 ${users.length} 个用户账号:\n`);
    
    users.forEach((user, index) => {
      console.log(`用户 ${index + 1}:`);
      console.log(`  ID: ${user.id}`);
      console.log(`  用户名: ${user.username}`);
      console.log(`  邮箱: ${user.email}`);
      console.log(`  角色: ${user.role}`);
      console.log(`  创建时间: ${user.createdAt}`);
      console.log(`  更新时间: ${user.updatedAt}`);
      console.log('');
    });
    
    // 按角色统计
    const adminCount = users.filter(u => u.role === 'admin').length;
    const merchantCount = users.filter(u => u.role === 'merchant').length;
    const customerCount = users.filter(u => u.role === 'customer').length;
    
    console.log('=== 角色统计 ===');
    console.log(`管理员: ${adminCount} 个`);
    console.log(`商家: ${merchantCount} 个`);
    console.log(`客户: ${customerCount} 个`);
    
    process.exit(0);
  } catch (error) {
    console.error('查询失败:', error);
    process.exit(1);
  }
}

viewAllUsers();