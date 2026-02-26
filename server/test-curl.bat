@echo off

REM 测试订单状态更新API

echo 测试订单状态更新API...
echo =====================

REM 1. 登录获取token
echo 1. 登录获取token...
curl -X POST "http://localhost:3000/api/users/login" ^
  -H "Content-Type: application/json" ^
  -d "{\"email\": \"admin_test_new@example.com\", \"password\": \"password\"}"

echo 测试完成！
pause
