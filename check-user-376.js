const { User } = require('./server/models');

async function checkUser376() {
  try {
    console.log('=== 检查用户ID 376 ===');
    
    const user = await User.findByPk(376);
    
    if (user) {
      console.log('用户存在:');
      console.log('ID:', user.id);
      console.log('用户名:', user.username);
      console.log('邮箱:', user.email);
      console.log('角色:', user.role);
      console.log('创建时间:', user.createdAt);
    } else {
      console.log('用户不存在');
    }
    
  } catch (error) {
    console.error('检查用户失败:', error.message);
  }
}

checkUser376();