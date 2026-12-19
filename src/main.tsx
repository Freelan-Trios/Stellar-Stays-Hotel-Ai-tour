import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import './styles/globals.css';
import App from './App';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Rooms from './pages/Rooms';
import Bookings from './pages/Bookings';
import StudioPage from './studio/StudioPage';
import { initLenis } from './lib/lenis';

initLenis();

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'rooms', element: <Rooms /> },
      { path: 'bookings', element: <Bookings /> },
      { path: 'settings', element: <Navigate to="/settings/tour-studio" replace /> },
      { path: 'settings/tour-studio', element: <StudioPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
