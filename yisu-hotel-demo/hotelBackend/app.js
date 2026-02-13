var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

// 新增：导入cors
var cors = require('cors'); 
var merchantRoute = require('./routes/merchantroute'); 
var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// 新增：启用跨域（放在所有路由挂载前）
app.use(cors()); 

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/api/auth', merchantRoute); // 挂载商户路由

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

// 核心新增：启动端口监听 + 日志提示
const PORT = 8080;
app.listen(PORT, () => {
  console.log('====================================');
  console.log(`✅ 后端服务启动成功！`);
  console.log(`✅ 服务端口：${PORT}`);
  console.log(`✅ 登录接口：http://localhost:${PORT}/api/auth/merchant/login`);
  console.log(`✅ 注册接口：http://localhost:${PORT}/api/auth/merchant/register`);
  console.log('====================================');
});

module.exports = app;