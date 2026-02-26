const { sequelize } = require('./config/db');
const { Hotel } = require('./models');

// 检查酒店状态
const checkHotelStatus = async () => {
  try {
    // 连接数据库
    await sequelize.authenticate();
    console.log('数据库连接成功');
    
    // 查询酒店信息
    const hotel = await Hotel.findByPk('1039');
    if (hotel) {
      console.log('=== 酒店信息 ===');
      console.log('ID:', hotel.id);
      console.log('名称:', hotel.name);
      console.log('状态:', hotel.status);
      console.log('离线日期:', hotel.offlineDate);
      console.log('恢复日期:', hotel.restoreDate);
      console.log('创建者:', hotel.createdBy);
      
      // 检查当前日期
      const today = new Date();
      console.log('\n=== 当前日期 ===');
      console.log('今天:', today.toISOString().split('T')[0]);
      
      // 检查酒店是否应该被显示
      let actualStatus = hotel.status;
      
      if (hotel.restoreDate) {
        const restoreDate = new Date(hotel.restoreDate);
        if (today >= restoreDate) {
          actualStatus = 'approved';
        }
      }
      
      if (actualStatus === 'approved' && hotel.offlineDate) {
        const offlineDate = new Date(hotel.offlineDate);
        if (today >= offlineDate) {
          actualStatus = 'offline';
        }
      }
      
      console.log('\n=== 计算后的状态 ===');
      console.log('实际状态:', actualStatus);
      console.log('是否可访问:', actualStatus === 'approved' ? '是' : '否');
      
    } else {
      console.log('酒店不存在');
    }
    
  } catch (error) {
    console.error('错误:', error.message);
  } finally {
    // 关闭数据库连接
    await sequelize.close();
  }
};

// 运行检查
checkHotelStatus();