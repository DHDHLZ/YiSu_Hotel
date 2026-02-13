// 引入MySQL连接池配置
const db = require('../config/mysql');

/**
 * 管理员模型：封装admin表的CRUD操作
 */
const adminModel = {
  /**
   * 登录验证：根据用户名查询管理员信息
   * @param {string} username - 登录账号（手机号/邮箱）
   * @returns {Promise<Object|null>} 管理员完整信息（含密码），无匹配返回null
   */
  async getByUsername(username) {
    const sql = 'SELECT * FROM admin WHERE username = ? LIMIT 1';
    const [rows] = await db.query(sql, [username]);
    return rows.length > 0 ? rows[0] : null;
  },

  /**
   * 新增管理员（可选：管理员后台创建）
   * @param {Object} adminData - 管理员数据
   * @returns {Promise<Object>} 新增结果
   */
  async addAdmin(adminData) {
    const { username, password, real_name, phone = '' } = adminData;
    const sql = `
      INSERT INTO admin (username, password, real_name, phone) 
      VALUES (?, ?, ?, ?)
    `;
    const [result] = await db.query(sql, [username, password, real_name, phone]);
    return { insertId: result.insertId, affectedRows: result.affectedRows };
  }
};

module.exports = adminModel;