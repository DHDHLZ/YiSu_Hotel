const express = require('express');
const router = express.Router();
// 1. 注释掉bcrypt加密依赖（关键修改1）
// const bcrypt = require('bcryptjs'); // 密码加密/对比
const responseUtil = require('../utils/responseUtil'); // 统一响应工具（路径根据实际调整）

// 模拟数据库操作（实际项目请替换为 MySQL/PostgreSQL 等真实数据库操作）
// 注：这里用数组模拟，真实项目需连接数据库（如 mysql2 + sequelize）
let merchantDB = []; 

// 1. 商户注册接口（之前的注册逻辑，保留）
router.post('/merchant/register', async (req, res) => {
  try {
    const { username, password, license_no, id_card_no, merchant_name, business_type, legal_person, contact_phone } = req.body;

    // 1. 校验必填参数
    if (!username || !password || !license_no || !id_card_no || !merchant_name || !business_type || !legal_person) {
      return res.send(responseUtil.error(400, '必填参数缺失！'));
    }

    // 2. 校验账号/营业执照/身份证是否已存在（模拟数据库查询）
    const isExist = merchantDB.some(item => 
      item.username === username || 
      item.license_no === license_no || 
      item.id_card_no === id_card_no
    );
    if (isExist) {
      return res.send(responseUtil.error(400, '用户名/营业执照号/身份证号已存在！'));
    }

    // 2. 注释掉密码加密逻辑（关键修改2）
    // 3. 密码加密（bcrypt 加盐）
    // const salt = bcrypt.genSaltSync(10);
    // const encryptPwd = bcrypt.hashSync(password, salt);

    // 4. 模拟写入数据库
    const newMerchant = {
      id: merchantDB.length + 1,
      username,
      password: password, // 关键修改3：直接存储原始密码，而非加密后的密码
      license_no,
      id_card_no,
      merchant_name,
      business_type,
      legal_person,
      contact_phone: contact_phone || '',
      status: '待审核',
      create_time: new Date(),
      update_time: new Date()
    };
    merchantDB.push(newMerchant);

    // 5. 返回成功响应
    res.send(responseUtil.success('注册成功，等待管理员审核！', { merchantId: newMerchant.id }));
  } catch (error) {
    console.error('注册失败：', error);
    res.send(responseUtil.error(500, '服务器内部错误！'));
  }
});

// 2. 商户登录接口（新增核心代码）
router.post('/merchant/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // 步骤1：校验必填参数
    if (!username || !password) {
      return res.send(responseUtil.error(400, '登录账号和密码不能为空！'));
    }

    // 步骤2：根据用户名查询商户（模拟数据库查询）
    const merchant = merchantDB.find(item => item.username === username);
    if (!merchant) {
      return res.send(responseUtil.error(400, '登录账号不存在！'));
    }

    // 步骤3：校验商户状态（仅“正常运营”可登录）
    if (merchant.status !== '正常运营') {
      return res.send(responseUtil.error(403, `账号状态为【${merchant.status}】，无法登录！`));
    }

    // 3. 注释掉bcrypt密码对比，改为直接对比原始密码（关键修改4）
    // 步骤4：密码对比（bcrypt 解密对比）
    // const isPwdCorrect = bcrypt.compareSync(password, merchant.password);
    const isPwdCorrect = password === merchant.password; // 直接对比原始明文密码
    if (!isPwdCorrect) {
      return res.send(responseUtil.error(400, '密码错误！'));
    }

    // 步骤5：登录成功（真实项目可生成 Token 返回，如 jwt）
    res.send(responseUtil.success('登录成功！', {
      merchantId: merchant.id,
      username: merchant.username,
      merchantName: merchant.merchant_name,
      status: merchant.status
    }));
  } catch (error) {
    console.error('登录失败：', error);
    res.send(responseUtil.error(500, '服务器内部错误！'));
  }
});

module.exports = router;