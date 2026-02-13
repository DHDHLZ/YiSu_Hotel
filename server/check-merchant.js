const { sequelize } = require('./config/db');
const User = require('./models/User');

async function checkMerchant() {
  try {
    // 同步数据库
    await sequelize.sync();
    console.log('数据库同步完成');

    // 查询特定商家用户
    console.log('查询商家用户 merchant1@gmail.com...');
    const merchant = await User.findOne({ 
      where: { email: 'merchant1@gmail.com' },
      raw: true 
    });
    
    if (merchant) {
      console.log('找到商家用户:');
      console.log('ID:', merchant.id);
      console.log('Username:', merchant.username);
      console.log('Email:', merchant.email);
      console.log('Role:', merchant.role);
      console.log('Password (hashed):', merchant.password);
      console.log('Password length:', merchant.password.length);
    } else {
      console.log('未找到商家用户 merchant1@gmail.com');
    }

    // 查询前10个商家用户
    console.log('\n查询前10个商家用户...');
    const merchants = await User.findAll({ 
      where: { role: 'merchant' },
      limit: 10,
      raw: true 
    });
    
    merchants.forEach((merchant, index) => {
      console.log(`${index + 1}. ${merchant.username} (${merchant.email})`);
    });

  } catch (error) {
    console.error('检查商家用户失败:', error);
  } finally {
    await sequelize.close();
  }
}

checkMerchant();
