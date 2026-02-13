import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

// 导入页面组件
import Login from './views/Login.jsx';
import Register from './views/Register.jsx';
import AdminHome from './views/admin/Home.jsx';
import CustomerHome from './views/customer/Home.jsx';
import CustomerHotelList from './views/customer/HotelList.jsx';
import CustomerHotelDetail from './views/customer/HotelDetail.jsx';
import MerchantHome from './views/merchant/Home.jsx';

// 创建路由
const router = createBrowserRouter([
  {
    path: '/',
    element: <Login />
  },
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/register',
    element: <Register />
  },
  {
    path: '/admin',
    element: <AdminHome />
  },
  {
    path: '/customer',
    element: <CustomerHome />
  },
  {
    path: '/customer/list',
    element: <CustomerHotelList />
  },
  {
    path: '/detail/:id',
    element: <CustomerHotelDetail />
  },
  {
    path: '/merchant',
    element: <MerchantHome />
  }
]);

// 导出路由提供者
const AppRouter = () => {
  return <RouterProvider router={router} />;
};

export default AppRouter;