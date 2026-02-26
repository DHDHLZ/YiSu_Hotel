const { sequelize } = require('./config/db');

async function addRejectedByColumn() {
  try {
    console.log('检查是否存在 rejectedBy 列...');
    
    // 检查是否存在 rejectedBy 列
    const result = await sequelize.query('PRAGMA table_info(hotels);');
    const columns = result[0];
    const hasRejectedBy = columns.some(col => col.name === 'rejectedBy');
    
    if (!hasRejectedBy) {
      console.log('添加 rejectedBy 列...');
      // 添加 rejectedBy 列
      await sequelize.query('ALTER TABLE hotels ADD COLUMN rejectedBy INTEGER REFERENCES users(id);');
      console.log('成功添加 rejectedBy 列');
    } else {
      console.log('rejectedBy 列已经存在');
    }
    
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('添加列时出错:', error.message);
    await sequelize.close();
    process.exit(1);
  }
}

addRejectedByColumn();