import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../../pages/Layout/Navbar';
import Sidebar from '../../pages/Layout/Sidebar';
import Footer from '../../pages/Layout/Footer';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Close sidebar automatically when route changes
  useEffect(() => {
    console.log('🟢 Layout: Route changed to:', location.pathname);
    setSidebarOpen(false); // Auto-close sidebar on route change
  }, [location.pathname]);

  const authRoutes = ['/login', '/register', '/verify-otp', '/forgot-password', '/reset-password'];
  const isAuthRoute = authRoutes.includes(location.pathname);

  const noSidebarRoutes = ['/unauthorized', '/batch/join'];
  const needsSidebar = !noSidebarRoutes.some(route => location.pathname.startsWith(route)) && !isAuthRoute;

  const handleSidebarToggle = () => {
    console.log('🟢 Layout: Toggling sidebar from', sidebarOpen, 'to', !sidebarOpen);
    setSidebarOpen(!sidebarOpen);
  };

  const handleSidebarClose = () => {
    console.log('🟢 Layout: Closing sidebar');
    setSidebarOpen(false);
  };

  if (isAuthRoute) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      {needsSidebar && (
        <Sidebar 
          isOpen={sidebarOpen} 
          onClose={handleSidebarClose}
        />
      )}

      <div className="flex-1 flex flex-col">
        <Navbar 
          onMenuClick={handleSidebarToggle}
          showMenuButton={needsSidebar}
          sidebarOpen={sidebarOpen}
        />

        {/* 🔧 Removed pt-16 here */}
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900">
          <div className="w-full h-full">
            {children}
          </div>
        </main>

        <div className="flex-shrink-0">
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default Layout;
