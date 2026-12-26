import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import Main from '../pages/main';
import Mall from '../pages/mall';
import User from '../pages/user';
import StockAlerts from '../pages/other/pageOne';
import Activity from '../pages/other/pageTwo';

const Home = lazy(() => import('../pages/home'));
const routes = [{
  path: '/',
  Component: Main,
  children: [
    { index: true, element: <Navigate to="/home" replace /> },
    { path: 'home', Component: Home },
    { path: 'mall', Component: Mall },
    { path: 'user', Component: User },
    { path: 'other/pageOne', Component: StockAlerts },
    { path: 'other/pageTwo', Component: Activity },
    { path: '*', element: <Navigate to="/home" replace /> },
  ],
}];

export default createBrowserRouter(routes, { basename: import.meta.env.BASE_URL });
