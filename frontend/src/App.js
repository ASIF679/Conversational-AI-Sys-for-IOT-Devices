import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';

const App = () => {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing authentication on app load
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userId = localStorage.getItem('userId');
    const userRole = localStorage.getItem('userRole');
    const username = localStorage.getItem('username');
    
    if (token && userId) {
      setUser({
        user_id: userId,
        token: token,
        username: username || 'user',
        role: userRole || 'user'
      });
      setIsAdmin(userRole === 'admin');
    }
    setIsLoading(false);
  }, []);

  const persistSession = (response) => {
    const userObj = {
      user_id: response.user_id,
      token: response.access_token,
      username: response.username || 'user',
      role: response.role || 'user'
    };
    setUser(userObj);
    localStorage.setItem('authToken', response.access_token);
    localStorage.setItem('userId', response.user_id);
    localStorage.setItem('userRole', userObj.role);
    localStorage.setItem('username', userObj.username);
    setIsAdmin(userObj.role === 'admin');
  };

  const handleLogin = (response) => {
    persistSession(response);
  };

  const handleRegister = (response) => {
    persistSession(response);
  };

  const handleLogout = () => {
    setUser(null);
    setIsAdmin(false);
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('username');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-white text-xl mb-4">Loading EnergyMind...</div>
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route 
            path="/login" 
            element={
              user ? (
                isAdmin ? <Navigate to="/admin" /> : <Navigate to="/dashboard" />
              ) : (
                <LoginPage onLogin={handleLogin} />
              )
            } 
          />
          <Route 
            path="/register" 
            element={
              user ? (
                isAdmin ? <Navigate to="/admin" /> : <Navigate to="/dashboard" />
              ) : (
                <RegisterPage onRegister={handleRegister} />
              )
            } 
          />
          <Route 
            path="/admin/*" 
            element={
              user && isAdmin ? (
                <AdminDashboard user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/login" />
              )
            } 
          />
          <Route 
            path="/dashboard/*" 
            element={
              user && !isAdmin ? (
                <UserDashboard user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/login" />
              )
            } 
          />
          <Route 
            path="/" 
            element={
              user ? (
                isAdmin ? <Navigate to="/admin" /> : <Navigate to="/dashboard" />
              ) : (
                <Navigate to="/login" />
              )
            } 
          />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
