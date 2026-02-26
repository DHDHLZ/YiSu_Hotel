const express = require('express');
const router = express.Router();
const upload = require('../config/multer');
const {
  createHotel,
  updateHotel,
  getMerchantHotels,
  getHotelDetail,
  getPendingHotels,
  reviewHotel,
  offlineHotel,
  onlineHotel,
  cancelOffline,
  setRestoreDate,
  searchHotels,
  getHotelStats,
  getAllHotels,
  deleteHotel,
  uploadHotelImage,
  getBannerHotels,
  setHotelBanner,
  cancelHotelBanner,
  updateBannerOrder
} = require('../controllers/hotelController');
const {
  createRoomType,
  updateRoomType,
  deleteRoomType,
  getHotelRoomTypes,
  getRoomTypeDetail
} = require('../controllers/roomTypeController');
const {
  createDiscount,
  updateDiscount,
  deleteDiscount,
  getHotelDiscounts
} = require('../controllers/discountController');
const { auth, adminAuth, merchantAuth } = require('../middleware/auth');

// 酒店相关路由
router.post('/create', auth, merchantAuth, createHotel);
router.put('/update/:id', auth, updateHotel);
router.delete('/delete/:id', auth, deleteHotel);
router.get('/merchant', auth, merchantAuth, getMerchantHotels);
router.get('/detail/:id', auth, getHotelDetail);
router.get('/search', searchHotels);

// 管理员相关路由
router.get('/', auth, adminAuth, getAllHotels);
router.get('/stats', auth, adminAuth, getHotelStats);
router.get('/pending', auth, adminAuth, getPendingHotels);
router.put('/:id/review', auth, adminAuth, reviewHotel);

// 酒店状态管理路由（管理员和商家均可操作）
router.put('/:id/offline', auth, offlineHotel);
router.put('/:id/online', auth, onlineHotel);
router.put('/:id/cancel-offline', auth, cancelOffline);
router.put('/:id/set-restore-date', auth, setRestoreDate);

// 房型相关路由
router.post('/room-type/create', auth, merchantAuth, createRoomType);
router.put('/room-type/update/:id', auth, merchantAuth, updateRoomType);
router.delete('/room-type/delete/:id', auth, merchantAuth, deleteRoomType);
router.get('/room-type/hotel/:hotelId', getHotelRoomTypes);
router.get('/room-type/detail/:id', getRoomTypeDetail);

// 折扣相关路由
router.post('/discount/create', auth, merchantAuth, createDiscount);
router.put('/discount/update/:id', auth, merchantAuth, updateDiscount);
router.delete('/discount/delete/:id', auth, merchantAuth, deleteDiscount);
router.get('/discount/hotel/:hotelId', getHotelDiscounts);

// 图片上传路由
router.post('/upload-image', auth, upload.single('image'), uploadHotelImage);

// Banner酒店管理路由（管理员专用）
router.get('/banner', getBannerHotels); // 获取Banner酒店列表（不需要认证，客户首页需要）
router.put('/:id/banner', auth, adminAuth, setHotelBanner); // 设置酒店为Banner
router.delete('/:id/banner', auth, adminAuth, cancelHotelBanner); // 取消酒店的Banner状态
router.put('/banner/order', auth, adminAuth, updateBannerOrder); // 更新Banner酒店顺序

module.exports = router;