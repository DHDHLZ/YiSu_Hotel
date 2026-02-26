// 为 room_types 表添加 roomCount 字段的脚本
const { sequelize } = require('../config/db');

async function addRoomCountColumn() {
  try {
    console.log('开始为 room_types 表添加 roomCount 字段...');
    
    // 执行 SQL 语句添加字段
    await sequelize.query(`
      ALTER TABLE room_types ADD COLUMN roomCount INTEGER DEFAULT 5;
    `);
    
    console.log('roomCount 字段添加成功！');
  } catch (error) {
    console.error('添加 roomCount 字段时出错:', error.message);
  } finally {
    // 退出进程
    process.exit();
  }
}

// 执行脚本
addRoomCountColumn();