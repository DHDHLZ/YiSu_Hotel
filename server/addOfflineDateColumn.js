const { sequelize } = require('./config/db');

// 添加 offlineDate 列到 hotels 表
async function addOfflineDateColumn() {
  try {
    console.log('开始添加 offlineDate 列到 hotels 表...');
    
    // 执行 SQL 语句添加列
    await sequelize.query('ALTER TABLE hotels ADD COLUMN offlineDate DATE;');
    
    console.log('成功添加 offlineDate 列到 hotels 表');
  } catch (error) {
    console.error('添加 offlineDate 列失败:', error.message);
  } finally {
    // 关闭数据库连接
    await sequelize.close();
  }
}

// 执行脚本
addOfflineDateColumn();
