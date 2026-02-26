@echo off

REM 测试订单状态更新API

echo 测试订单状态更新API...
echo =====================

REM 1. 登录获取token
echo 1. 登录获取token...
curl -X POST "http://localhost:3000/api/users/login" ^
  -H "Content-Type: application/json" ^
  -d "{\"email\": \"admin_test_new@example.com\", \"password\": \"password\"}"

REM 2. 手动复制token并替换下面的TOKEN变量
set /p TOKEN="请输入获取到的token: "

echo 2. 测试更新订单状态...
curl -X PUT "http://localhost:3000/api/orders/9/status" ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer %TOKEN%" ^
  -d "{\"status\": \"approved\"}"

echo 测试完成！
pause
