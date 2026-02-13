const bcrypt = require('bcrypt');

const password = 'admin123';

async function generatePassword() {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  console.log(`密码: ${password}`);
  console.log(`加密后: ${hashedPassword}`);
}

generatePassword();