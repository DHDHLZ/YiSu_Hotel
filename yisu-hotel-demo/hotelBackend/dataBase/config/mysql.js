// 1. 第一步：必须先引入mysql2模块（Promise风格，适配async/await）
const mysql = require('mysql2/promise');

// 2. 第二步：定义数据库配置（注意port是数字类型）
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '747832', // 你的密码
  database: 'pcdemo', // 你的数据库名（需提前创建）
  port: 3306,         // 修正：端口是数字，不是字符串
  charset: 'utf8mb4', // 新增：支持中文/emoji，避免乱码
  connectionLimit: 10 // 新增：连接池最大连接数，避免耗尽
};

// 3. 第三步：创建数据库连接池
const pool = mysql.createPool(dbConfig);

// 4. 第四步：测试数据库连接（可选，但方便排查问题）
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ MySQL数据库连接成功！');
    connection.release(); // 释放测试连接
  } catch (error) {
    console.error('❌ MySQL连接失败：', error.message);
    // 连接失败时提示排查方向
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('👉 排查：用户名/密码错误');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('👉 排查：数据库pcdemo不存在（需先创建）');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('👉 排查：MySQL服务未启动，或端口不是3306');
    }
  }
})();

// 5. 第五步：导出连接池（供其他文件调用）
module.exports = pool;