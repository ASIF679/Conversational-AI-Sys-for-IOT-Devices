import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Users, Settings, BarChart3, LogOut, Home, Shield } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { apiService } from '../services/api';

const AdminDashboard = ({ user, onLogout }) => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Get current page from URL
  const getCurrentPage = () => {
    const path = location.pathname;
    if (path.includes('/users')) return 'users';
    return 'dashboard';
  };

  const currentPage = getCurrentPage();

  const sidebarItems = [
    { id: '', label: 'Dashboard', icon: Home },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'logout', label: 'Logout', icon: LogOut, bottom: true }
  ];

  const handleNavigation = (page) => {
    if (page === 'logout') {
      onLogout();
    } else {
      navigate(`/admin/${page}`);
      setApiError(null);
    }
  };

  const handleChangePassword = () => {
    alert('Change password functionality would be implemented here');
  };

  const handleLogout = () => {
    onLogout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http://www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.02%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%222%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-50"></div>
      
      {/* Global API Error Toast */}
      {apiError && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className="fixed top-4 right-4 z-50 bg-red-500 text-white px-4 py-3 rounded-lg shadow-lg"
        >
          <div className="flex items-center space-x-2">
            <span>{apiError}</span>
            <button
              onClick={() => setApiError(null)}
              className="text-white hover:text-gray-200 ml-2"
            >
              ×
            </button>
          </div>
        </motion.div>
      )}
      
      <Sidebar 
        items={sidebarItems}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        currentPage={currentPage}
        onNavigate={handleNavigation}
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={`transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-72'} p-8`}
      >
        <Header 
          title="Admin Dashboard"
          subtitle="System administration and user management"
          user={user}
          onChangePassword={handleChangePassword}
          onLogout={handleLogout}
        />
        
        <Routes>
          <Route 
            path="/" 
            element={
              <AdminDashboardContent 
                loading={apiLoading}
                error={apiError}
                setError={setApiError}
              />
            } 
          />
          <Route 
            path="/users" 
            element={
              <UserManagement 
                loading={apiLoading}
                error={apiError}
                setError={setApiError}
              />
            } 
          />
        </Routes>
      </motion.div>
    </div>
  );
};

// Admin Dashboard Content Component
const AdminDashboardContent = ({ loading, error, setError }) => {
  const [stats, setStats] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await apiService.get('/admin/dashboard');
        // Transform the backend data to match our stats format
        const totalUsers = data.users?.length || 0;
        const totalDevices = data.users?.reduce((sum, user) => sum + (user.device_count || 0), 0) || 0;
        const totalEnergy = data.users?.reduce((sum, user) => {
          return sum + (user.devices?.reduce((deviceSum, device) => deviceSum + (device.total_energy_consumed || 0), 0) || 0);
        }, 0) || 0;
        
        setStats([
          { label: 'Total Users', value: totalUsers, color: 'blue' },
          { label: 'Total Devices', value: totalDevices, color: 'green' },
          { label: 'Total Energy (kWh)', value: totalEnergy.toFixed(2), color: 'purple' }
        ]);
      } catch (err) {
        setError('Failed to load dashboard stats');
        console.error('Admin dashboard error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, [setError]);

  if (isLoading) return <div className="text-white">Loading dashboard...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">{stat.label}</p>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 bg-gradient-to-br from-${stat.color}-500 to-${stat.color}-600 rounded-xl flex items-center justify-center`}>
                <Shield className="w-6 h-6 text-white" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// User Management Component
const UserManagement = ({ loading, error, setError }) => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await apiService.get('/admin/dashboard');
        setUsers(data.users || []);
      } catch (err) {
        setError('Failed to load users');
        console.error('User management error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsers();
  }, [setError]);

  if (isLoading) return <div className="text-white">Loading users...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6">
      <h2 className="text-xl font-bold text-white mb-4">User Management</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-700">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-slate-300">User ID</th>
              <th className="px-4 py-2 text-left text-slate-300">Username</th>
              <th className="px-4 py-2 text-left text-slate-300">Device Count</th>
              <th className="px-4 py-2 text-left text-slate-300">Devices</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.user_id} className="border-b border-slate-700">
                <td className="px-4 py-2 text-blue-300 font-mono text-sm">{user.user_id}</td>
                <td className="px-4 py-2 text-white">{user.username}</td>
                <td className="px-4 py-2 text-slate-200">{user.device_count}</td>
                <td className="px-4 py-2 text-slate-200">
                  {user.devices?.map(device => device.device_name).join(', ') || 'No devices'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
