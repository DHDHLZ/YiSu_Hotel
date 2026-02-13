// const express = require('express');
// const router = express.Router();
// // 1. 注释掉bcrypt加密依赖（关键修改1）
// // const bcrypt = require('bcryptjs'); // 密码加密/对比
// const responseUtil = require('../utils/responseUtil'); // 统一响应工具
// // 引入MySQL配置文件（路径根据实际结构调整，当前文件在routes下，所以上一级找dataBase）
// const pool = require('../dataBase/config/mysql.js');

// // 1. 商户注册接口
// router.post('/merchant/register', async (req, res) => {
//   // 声明数据库连接和语句变量，方便finally释放连接
//   let connection;
//   try {
//     const { username, password, license_no, id_card_no, merchant_name, business_type, legal_person, contact_phone } = req.body;

//     // 校验必填参数
//     if (!username || !password || !license_no || !id_card_no || !merchant_name || !business_type || !legal_person) {
//       return res.send(responseUtil.error(400, '必填参数缺失！'));
//     }

//     // 获取数据库连接
//     connection = await pool.getConnection();

//     // 校验账号/营业执照/身份证是否已存在
//     const [existMerchant] = await connection.query(
//       'SELECT id FROM merchant WHERE username = ? OR license_no = ? OR id_card_no = ?',
//       [username, license_no, id_card_no]
//     );
//     if (existMerchant.length > 0) {
//       return res.send(responseUtil.error(400, '用户名/营业执照号/身份证号已存在！'));
//     }

//     // 2. 注释掉密码加密逻辑（关键修改2）
//     // 密码加密
//     // const salt = bcrypt.genSaltSync(10);
//     // const encryptPwd = bcrypt.hashSync(password, salt);

//     // 插入数据库（替换原数组push逻辑）
//     const [result] = await connection.query(
//       `INSERT INTO merchant 
//        (username, password, license_no, id_card_no, merchant_name, business_type, legal_person, contact_phone) 
//        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
//       // 3. 直接使用原始密码password，而非加密后的encryptPwd（关键修改3）
//       [username, password, license_no, id_card_no, merchant_name, business_type, legal_person, contact_phone || '']
//     );

//     // 返回成功响应（使用数据库自增的id）
//     res.send(responseUtil.success('注册成功，可直接登录！', { merchantId: result.insertId }));
//   } catch (error) {
//     console.error('商户注册失败：', error);
//     // 区分数据库错误和普通错误，返回更友好的提示
//     if (error.code === 'ER_DUP_ENTRY') {
//       res.send(responseUtil.error(400, '用户名/营业执照号/身份证号已存在（数据库重复）！'));
//     } else {
//       res.send(responseUtil.error(500, '服务器内部错误！'));
//     }
//   } finally {
//     // 释放数据库连接（关键：避免连接池耗尽）
//     if (connection) connection.release();
//   }
// });

// // 2. 商户登录接口
// router.post('/merchant/login', async (req, res) => {
//   let connection;
//   try {
//     const { username, password } = req.body;

//     // 校验必填参数
//     if (!username || !password) {
//       return res.send(responseUtil.error(400, '登录账号和密码不能为空！'));
//     }

//     // 获取数据库连接
//     connection = await pool.getConnection();

//     // 查询商户（只查需要的字段，避免返回密码）
//     const [merchantList] = await connection.query(
//       'SELECT id, username, password, merchant_name, status FROM merchant WHERE username = ?',
//       [username]
//     );
//     // 检查商户是否存在
//     if (merchantList.length === 0) {
//       return res.send(responseUtil.error(400, '登录账号不存在！'));
//     }
//     const merchant = merchantList[0];

//     // 校验商户状态
//     if (merchant.status !== '正常运营') {
//       return res.send(responseUtil.error(403, `账号状态为【${merchant.status}】，无法登录！`));
//     }

//     // 4. 注释掉bcrypt密码对比，改为直接对比原始密码（关键修改4）
//     // 密码对比（用bcrypt验证加密密码）
//     // const isPwdCorrect = bcrypt.compareSync(password, merchant.password);
//     const isPwdCorrect = password === merchant.password; // 直接对比原始密码
//     if (!isPwdCorrect) {
//       return res.send(responseUtil.error(400, '密码错误！'));
//     }

//     // 登录成功（不返回密码字段）
//     res.send(responseUtil.success('登录成功！', {
//       merchantId: merchant.id,
//       username: merchant.username,
//       merchantName: merchant.merchant_name,
//       status: merchant.status
//     }));
//   } catch (error) {
//     console.error('商户登录失败：', error);
//     res.send(responseUtil.error(500, '服务器内部错误！'));
//   } finally {
//     // 释放数据库连接
//     if (connection) connection.release();
//   }
// });

// module.exports = router;


const express = require('express');
const router = express.Router();
const responseUtil = require('../utils/responseUtil'); // 统一响应工具
const adminModel = require('../dataBase/models/adminModel'); // 新增管理员模型
const merchantModel = require('../dataBase/models/merchantModel'); // 原有商户模型

// 1. 统一登录接口（核心：自动区分管理员/商户）
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // 步骤1：校验必填参数
    if (!username || !password) {
      return res.send(responseUtil.error(400, '登录账号和密码不能为空！'));
    }

    // 步骤2：先查管理员表（优先级更高）
    const adminUser = await adminModel.getByUsername(username);
    if (adminUser) {
      // 管理员密码校验（明文，测试用）
      if (adminUser.password === password) {
        // 返回管理员信息+角色标识
        return res.send(responseUtil.success('管理员登录成功！', {
          userId: adminUser.id,
          username: adminUser.username,
          realName: adminUser.real_name,
          role: 'admin', // 核心：标记为管理员
          phone: adminUser.phone
        }));
      } else {
        return res.send(responseUtil.error(400, '管理员密码错误！'));
      }
    }

    // 步骤3：管理员表无匹配，查商户表
    const merchantUser = await merchantModel.getByUsername(username);
    if (merchantUser) {
      // 商户密码校验（明文，测试用）
      if (merchantUser.password !== password) {
        return res.send(responseUtil.error(400, '商户密码错误！'));
      }

      // 校验商户状态（仅“正常运营”可登录）
      if (merchantUser.status !== '正常运营') {
        return res.send(responseUtil.error(403, `商户账号状态为【${merchantUser.status}】，无法登录！`));
      }

      // 返回商户信息+角色标识
      return res.send(responseUtil.success('商户登录成功！', {
        merchantId: merchantUser.id,
        username: merchantUser.username,
        merchantName: merchantUser.merchant_name,
        role: 'merchant', // 核心：标记为商户
        status: merchantUser.status
      }));
    }

    // 步骤4：两个表都无匹配
    return res.send(responseUtil.error(404, '账号不存在（非管理员/商户账号）！'));

  } catch (error) {
    console.error('登录接口异常：', error);
    return res.send(responseUtil.error(500, '服务器内部错误！'));
  }
});

// 2. 保留原有商户登录接口（兼容旧请求，可选）
router.post('/merchant/login', async (req, res) => {
  return router._handle(req, res, '/login'); // 复用统一登录逻辑
});

// 3. 保留原有商户注册接口（无需修改）
router.post('/merchant/register', async (req, res) => {
  try {
    const { username, password, merchant_name, business_type, license_no, legal_person, id_card_no, contact_phone = '' } = req.body;

    // 1. 校验必填参数
    if (!username || !password || !merchant_name || !business_type || !license_no || !legal_person || !id_card_no) {
      return res.send(responseUtil.error(400, '必填参数缺失！'));
    }

    // 2. 校验唯一字段（复用merchantModel的checkUnique）
    const isExist = await merchantModel.checkUnique({
      username, license_no, id_card_no
    });
    if (isExist) {
      return res.send(responseUtil.error(400, '用户名/营业执照号/身份证号已存在！'));
    }

    // 3. 注册商户（复用merchantModel的register）
    const result = await merchantModel.register({
      username, password, merchant_name, business_type, license_no,
      license_photo: '', // 测试用默认空
      legal_person, id_card_no,
      id_card_front_photo: '', // 测试用默认空
      id_card_back_photo: '', // 测试用默认空
      contact_phone
    });

    res.send(responseUtil.success('注册成功，等待管理员审核！', { merchantId: result.insertId }));
  } catch (error) {
    console.error('商户注册失败：', error);
    res.send(responseUtil.error(500, '服务器内部错误！'));
  }
});

module.exports = router;