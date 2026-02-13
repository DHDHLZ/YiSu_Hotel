const { sequelize } = require('./config/db');
const User = require('./models/User');
const axios = require('axios');

async function checkMerchant9() {
  try {
    // 同步数据库
    await sequelize.sync();
    console.log('数据库同步完成');

    // 查询merchant9的信息
    console.log('查询merchant9的信息...');
    const merchant = await User.findOne({ 
      where: { username: 'merchant9' },
      raw: true 
    });
    
    if (merchant) {
      console.log('merchant9的信息:');
      console.log('ID:', merchant.id);
      console.log('用户名:', merchant.username);
      console.log('邮箱:', merchant.email);
      console.log('角色:', merchant.role);
      console.log('密码长度:', merchant.password.length);
      
      // 测试使用正确邮箱登录
      console.log('\n测试使用正确邮箱登录...');
      try {
        const response = await axios.post('http://localhost:3000/api/users/login', {
          email: merchant.email,
          password: 'password123'
        }, {
          headers: {
            'Content-Type': 'application/json'
          }
        });
        console.log('✅ 登录成功!');
        console.log('用户角色:', response.data.user.role);
      } catch (error) {
        console.error('❌ 登录失败:', error.response?.data?.message || error.message);
        console.error('状态码:', error.response?.status);
      }
      
      // 测试用户输入的错误邮箱
      console.log('\n测试用户输入的错误邮箱...');
      try {
        const response = await axios.post('http://localhost:3000/api/users/login', {
          email: 'merchant9@gmain.com',
          password: 'password123'
        }, {
          headers: {
            'Content-Type': 'application/json'
          }
        });
        console.log('✅ 登录成功!');
        console.log('用户角色:', response.data.user.role);
      } catch (error) {
        console.error('❌ 登录失败:', error.response?.data?.message || error.message);
        console.error('状态码:', error.response?.status);
      }
    } else {
      console.log('未找到merchant9');
    }

  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    if (sequelize) {
      await sequelize.close();
    }
  }
}

checkMerchant9();
