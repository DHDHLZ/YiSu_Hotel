// 为所有房型设置房间数量的脚本
const { RoomType } = require('../models');

async function setRoomCounts() {
  try {
    console.log('开始为所有房型设置房间数量...');
    
    // 获取所有房型
    const roomTypes = await RoomType.findAll();
    console.log(`找到 ${roomTypes.length} 个房型`);
    
    // 为每个房型设置3-6个房间
    for (const roomType of roomTypes) {
      const roomCount = Math.floor(Math.random() * 4) + 3; // 3-6之间的随机数
      await roomType.update({ roomCount });
      console.log(`为房型 ${roomType.name} 设置了 ${roomCount} 个房间`);
    }
    
    console.log('所有房型的房间数量设置完成！');
  } catch (error) {
    console.error('设置房间数量时出错:', error.message);
  } finally {
    // 退出进程
    process.exit();
  }
}

// 执行脚本
setRoomCounts();