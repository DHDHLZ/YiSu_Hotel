// 引入MySQL连接池配置
const db = require('../config/mysql');

/**
 * 商户模型：封装merchant表的CRUD操作，适配大作业商户注册/登录/信息管理需求
 */
const merchantModel = {
  /**
   * 1. 商户注册：新增商户记录（对应注册页面功能）
   * @param {Object} merchantData - 商户注册数据（与表字段对应）
   * @returns {Promise<Object>} 新增记录的ID及执行结果
   */
  async register(merchantData) {
    const {
      username,
      password,
      merchant_name,
      business_type,
      license_no,
      license_photo,
      legal_person,
      id_card_no,
      id_card_front_photo,
      id_card_back_photo,
      contact_phone = '' // 可选字段，默认空字符串
    } = merchantData;

    // SQL：插入商户数据（严格对应merchant表字段）
    const sql = `
      INSERT INTO merchant (
        username, password, merchant_name, business_type, license_no,
        license_photo, legal_person, id_card_no, id_card_front_photo,
        id_card_back_photo, contact_phone
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    // 执行SQL（参数数组避免SQL注入）
    const [result] = await db.query(sql, [
      username, password, merchant_name, business_type, license_no,
      license_photo, legal_person, id_card_no, id_card_front_photo,
      id_card_back_photo, contact_phone
    ]);

    return { insertId: result.insertId, affectedRows: result.affectedRows };
  },

  /**
   * 2. 登录验证：根据用户名查询商户信息（用于密码校验）
   * @param {string} username - 登录账号（手机号/邮箱）
   * @returns {Promise<Object|null>} 商户完整信息（含加密密码），无匹配则返回null
   */
  async getByUsername(username) {
    const sql = 'SELECT * FROM merchant WHERE username = ? LIMIT 1';
    const [rows] = await db.query(sql, [username]);
    return rows.length > 0 ? rows[0] : null;
  },

  /**
   * 3. 根据ID查询商户信息（用于权限校验/个人中心展示）
   * @param {number} id - 商户ID（主键）
   * @returns {Promise<Object|null>} 商户信息，无匹配则返回null
   */
  async getById(id) {
    const sql = 'SELECT * FROM merchant WHERE id = ? LIMIT 1';
    const [rows] = await db.query(sql, [id]);
    return rows.length > 0 ? rows[0] : null;
  },

  /**
   * 4. 更新商户状态（管理员审核功能：待审核→正常运营/禁用）
   * @param {number} id - 商户ID
   * @param {string} status - 目标状态（待审核/正常运营/禁用）
   * @returns {Promise<number>} 受影响的行数
   */
  async updateStatus(id, status) {
    const sql = 'UPDATE merchant SET status = ? WHERE id = ?';
    const [result] = await db.query(sql, [status, id]);
    return result.affectedRows;
  },

  /**
   * 5. 修改商户信息（商户端编辑功能：不含密码/用户名）
   * @param {number} id - 商户ID
   * @param {Object} updateData - 待更新字段（可选：merchant_name/contact_phone等）
   * @returns {Promise<number>} 受影响的行数
   */
  async updateInfo(id, updateData) {
    // 动态拼接更新字段（避免更新无关字段）
    const updateFields = Object.entries(updateData)
      .filter(([_, value]) => value !== undefined && value !== null)
      .map(([key]) => `${key} = ?`)
      .join(', ');

    if (!updateFields) return 0; // 无有效更新字段

    const values = [...Object.values(updateData).filter(v => v !== undefined && v !== null), id];
    const sql = `UPDATE merchant SET ${updateFields} WHERE id = ?`;
    
    const [result] = await db.query(sql, values);
    return result.affectedRows;
  },

  /**
   * 6. 校验唯一字段（注册时避免重复：username/license_no/id_card_no）
   * @param {Object} uniqueFields - 待校验字段（如{ username: '13800138000' }）
   * @returns {Promise<boolean>} true=已存在，false=不存在
   */
  async checkUnique(uniqueFields) {
    const checkFields = Object.entries(uniqueFields)
      .map(([key]) => `${key} = ?`)
      .join(' OR ');

    const values = Object.values(uniqueFields);
    const sql = `SELECT id FROM merchant WHERE ${checkFields} LIMIT 1`;
    
    const [rows] = await db.query(sql, values);
    return rows.length > 0;
  }
};

module.exports = merchantModel;