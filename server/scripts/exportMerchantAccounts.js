const User = require('../models/User');
const sequelize = require('../config/db').sequelize;
const fs = require('fs');
const path = require('path');

(async () => {
  try {
    await sequelize.sync();
    
    console.log('=== 导出商家账户信息 ===');
    console.log('========================');
    
    // 查询所有商家账户
    const merchants = await User.findAll({ 
      where: { role: 'merchant' },
      attributes: ['id', 'username', 'email', 'role', 'createdAt']
    });
    
    console.log(`找到 ${merchants.length} 个商家账户`);
    
    // 生成导出内容
    let exportContent = '商家账户信息\n';
    exportContent += '==================================================\n';
    exportContent += '序号 | 账户名 | 邮箱 | 密码\n';
    exportContent += '==================================================\n';
    
    merchants.forEach((merchant, index) => {
      exportContent += `${index + 1} | ${merchant.username} | ${merchant.email} | password123\n`;
    });
    
    exportContent += '==================================================\n';
    exportContent += `导出时间: ${new Date().toLocaleString()}\n`;
    exportContent += `总账户数: ${merchants.length}\n`;
    
    // 定义导出文件路径
    const exportPath = path.join(__dirname, '..', '..', 'merchant_accounts.txt');
    
    // 写入文件
    fs.writeFileSync(exportPath, exportContent, 'utf8');
    
    console.log(`\n✅ 导出成功！`);
    console.log(`文件保存位置: ${exportPath}`);
    console.log(`导出账户数: ${merchants.length}`);
    
  } catch (error) {
    console.error('导出商家账户信息失败:', error);
  } finally {
    await sequelize.close();
  }
})();
