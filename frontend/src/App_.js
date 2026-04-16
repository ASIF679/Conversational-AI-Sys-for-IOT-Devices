import React, { useState } from 'react';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import { validateAdminCredentials } from './utils/auth';

const App = () => {
  const [currentPage, setCurrentPage] = useState('login');
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const handleLogin = (formData) => {
    // Check if admin credentials
    if (validateAdminCredentials(formData.username, formData.password)) {
      setUser({ 
        name: 'Admin User', 
        username: formData.username, 
        role: 'Administrator' 
      });
      setIsAdmin(true);
      setCurrentPage('admin-dashboard');
    } else {
      // Regular user login (in real app, this would validate against a database)
      setUser({ 
        name: 'John Doe', 
        username: formData.username, 
        role: 'User' 
      });
      setIsAdmin(false);
      setCurrentPage('user-dashboard');
    }
  };

  const handleRegister = (formData) => {
    setUser({ 
      name: formData.fullName, 
      username: formData.username, 
      role: 'User' 
    });
    setIsAdmin(false);
    setCurrentPage('user-dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setIsAdmin(false);
    setCurrentPage('login');
  };

  const handleNavigate = (page) => {
    if (page === 'logout') {
      handleLogout();
    } else {
      setCurrentPage(page);
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'login':
        return <LoginPage onLogin={handleLogin} onNavigate={setCurrentPage} />;
      case 'register':
        return <RegisterPage onRegister={handleRegister} onNavigate={setCurrentPage} />;
      case 'admin-dashboard':
        return <AdminDashboard user={user} onNavigate={handleNavigate} />;
      case 'user-dashboard':
        return <UserDashboard user={user} onNavigate={handleNavigate} />;
      default:
        return <LoginPage onLogin={handleLogin} onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="App">
      {renderPage()}
    </div>
  );
};

export default App;
