import { createRouter, createWebHistory } from 'vue-router';

// 登录/注册页面（默认页面）
const authRoutes = [
  {
    path: '/',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Register.vue'),
    meta: { title: '注册' }
  }
];

// 客户端路由
const customerRoutes = [
  {
    path: '/customer',
    name: 'CustomerHome',
    component: () => import('../views/customer/Home.vue'),
    meta: { title: '酒店预订', requiresAuth: true, role: 'customer' }
  },
  {
    path: '/customer/list',
    name: 'CustomerHotelList',
    component: () => import('../views/customer/HotelList.vue'),
    meta: { title: '酒店列表', requiresAuth: true, role: 'customer' }
  },
  {
    path: '/customer/detail/:id',
    name: 'CustomerHotelDetail',
    component: () => import('../views/customer/HotelDetail.vue'),
    meta: { title: '酒店详情', requiresAuth: true, role: 'customer' }
  }
];

// 商家端路由
const merchantRoutes = [
  {
    path: '/merchant',
    name: 'MerchantHome',
    component: () => import('../views/merchant/Home.vue'),
    meta: { title: '商家管理', requiresAuth: true, role: 'merchant' }
  },
  {
    path: '/merchant/hotel/create',
    name: 'MerchantHotelCreate',
    component: () => import('../views/merchant/HotelCreate.vue'),
    meta: { title: '添加酒店', requiresAuth: true, role: 'merchant' }
  },
  {
    path: '/merchant/hotel/edit/:id',
    name: 'MerchantHotelEdit',
    component: () => import('../views/merchant/HotelEdit.vue'),
    meta: { title: '编辑酒店', requiresAuth: true, role: 'merchant' }
  },
  {
    path: '/merchant/hotel/roomtypes/:id',
    name: 'MerchantRoomTypes',
    component: () => import('../views/merchant/RoomTypes.vue'),
    meta: { title: '房型管理', requiresAuth: true, role: 'merchant' }
  },
  {
    path: '/merchant/hotel/discounts/:id',
    name: 'MerchantDiscounts',
    component: () => import('../views/merchant/Discounts.vue'),
    meta: { title: '折扣管理', requiresAuth: true, role: 'merchant' }
  }
];

// 管理员端路由
const adminRoutes = [
  {
    path: '/admin',
    name: 'AdminHome',
    component: () => import('../views/admin/Home.vue'),
    meta: { title: '管理员首页', requiresAuth: true, role: 'admin' }
  },
  {
    path: '/admin/hotel/review',
    name: 'AdminHotelReview',
    component: () => import('../views/admin/HotelReview.vue'),
    meta: { title: '酒店审核', requiresAuth: true, role: 'admin' }
  },
  {
    path: '/admin/hotel/manage',
    name: 'AdminHotelManage',
    component: () => import('../views/admin/HotelManage.vue'),
    meta: { title: '酒店管理', requiresAuth: true, role: 'admin' }
  }
];

const routes = [...authRoutes, ...customerRoutes, ...merchantRoutes, ...adminRoutes];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title || '易宿酒店预订平台';
  
  // 检查是否需要认证
  if (to.meta.requiresAuth) {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!token) {
      next({ path: '/' });
      return;
    }
    
    // 检查角色权限
    if (to.meta.role && user.role !== to.meta.role) {
      // 根据用户角色跳转到对应的页面
      if (user.role === 'customer') {
        next({ path: '/customer' });
      } else if (user.role === 'merchant') {
        next({ path: '/merchant' });
      } else if (user.role === 'admin') {
        next({ path: '/admin' });
      } else {
        next({ path: '/' });
      }
      return;
    }
    
    next();
  } else {
    next();
  }
});

export default router;
