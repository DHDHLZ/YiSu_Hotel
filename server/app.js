const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config/config');

// 导入数据库配置
const { sequelize, testConnection } = require('./config/db');

// 导入模型
const { User, Hotel, RoomType, Discount } = require('./models');

// 导入路由
const userRoutes = require('./routes/userRoutes');
const hotelRoutes = require('./routes/hotelRoutes');

// 初始化应用
const app = express();

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 静态文件
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 路由
app.use('/api/users', userRoutes);
app.use('/api/hotels', hotelRoutes);

// 根路由
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Yisu Hotel Booking API' });
});

// 404路由
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server error' });
});

// 初始化数据库
const initDatabase = async () => {
  try {
    // 测试数据库连接
    await testConnection();
    
    // 同步数据库表结构
    console.log('同步数据库表结构...');
    await sequelize.sync({ force: false });
    console.log('数据库表结构同步完成');
    
    // 检查是否存在管理员用户，如果不存在则创建
    const adminUser = await User.findOne({ where: { role: 'admin' } });
    if (!adminUser) {
      console.log('创建默认管理员用户...');
      await User.create({
        id: 1,
        username: 'admin',
        email: '123@qq.com',
        password: '123456',
        role: 'admin'
      });
      console.log('默认管理员用户创建完成');
      console.log('管理员账号: admin');
      console.log('管理员邮箱: 123@qq.com');
      console.log('管理员密码: 123456');
    }
  } catch (error) {
    console.error('数据库初始化失败:', error);
    process.exit(1);
  }
};

// 启动服务器
const startServer = async () => {
  try {
    // 初始化数据库
    await initDatabase();
    
    // 启动服务器
    app.listen(config.PORT, '0.0.0.0', () => {
      console.log(`Server is running on port ${config.PORT}`);
    });
  } catch (error) {
    console.error('服务器启动失败:', error);
    process.exit(1);
  }
};

// 启动服务器
startServer();

module.exports = app;