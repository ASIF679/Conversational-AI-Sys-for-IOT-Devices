import React, { useState } from 'react';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import { validateAdminCredentials } from './utils/auth';

// Reusable Sidebar Component
const Sidebar = ({ items, isCollapsed, setIsCollapsed, currentPage, onNavigate }) => {
  return (
    <motion.div
      initial={{ width: 80 }}
      animate={{ width: isCollapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="fixed left-0 top-0 h-full bg-slate-800/90 backdrop-blur-sm border-r border-slate-700/50 z-40 flex flex-col shadow-2xl"
      onMouseEnter={() => setIsCollapsed(false)}
      onMouseLeave={() => setIsCollapsed(true)}
    >
      {/* Logo Section */}
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 via-purple-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"
              >
                EnergyMind
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 py-6">
        <nav className="space-y-2 px-4">
          {items.filter(item => !item.bottom).map((item) => (
            <motion.button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                currentPage === item.id
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <AnimatePresence>
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="font-medium"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          ))}
        </nav>
      </div>

      {/* Bottom Items */}
      <div className="p-4 border-t border-slate-700/50">
        {items.filter(item => item.bottom).map((item) => (
          <motion.button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-300 hover:bg-red-500/20 hover:text-red-300 transition-all duration-200"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <AnimatePresence>
              {!isCollapsed && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="font-medium"
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

// Reusable Header Component
const Header = ({ title, subtitle, user }) => {
  return (
    <div className="bg-slate-800/90 backdrop-blur-sm border-b border-slate-700/50 px-6 py-4 shadow-xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          {subtitle && <p className="text-slate-400 mt-1">{subtitle}</p>}
        </div>
        {user && (
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <div className="text-sm font-medium text-slate-300">{user.name}</div>
              <div className="text-xs text-slate-500">{user.role}</div>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
              <Shield className="w-5 h-5 text-white" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ==================== PAGE 2: REGISTER ====================
const RegisterPage = ({ onRegister, onNavigate }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      onRegister(formData);
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 via-purple-600 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Create Account
          </h1>
          <p className="text-slate-400 mt-2">Join EnergyMind today</p>
        </div>

        <motion.form
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          onSubmit={handleSubmit}
          className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 shadow-2xl"
        >
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                placeholder="Enter your full name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Username</label>
              <input
                type="username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                placeholder="Enter your username"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 pr-12 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                  placeholder="Create a password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 pr-12 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                  placeholder="Confirm your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-medium transition-all duration-200 shadow-lg"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Creating account...</span>
                </div>
              ) : (
                'Register'
              )}
            </motion.button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-slate-400 text-sm">
              Already have an account?{' '}
              <button 
                onClick={() => onNavigate('login')}
                className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
              >
                Sign in
              </button>
            </p>
          </div>
        </motion.form>
      </motion.div>
    </div>
  );
};

// ==================== PAGE 3: ADMIN DASHBOARD ====================
const AdminDashboard = ({ user, onNavigate }) => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard');

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'logout', label: 'Logout', icon: LogOut, bottom: true }
  ];

  const handleNavigation = (page) => {
    if (page === 'logout') {
      onNavigate('logout');
    } else {
      setCurrentPage(page);
    }
  };

  // Mock data
  const stats = {
    totalUsers: 1247,
    totalDevices: 3891,
    users: [
      { id: 1, name: 'John Doe', username: 'john@example.com', devices: 5, lastActive: '2 hours ago' },
      { id: 2, name: 'Sarah Wilson', username: 'sarah@example.com', devices: 3, lastActive: '1 day ago' },
      { id: 3, name: 'Mike Johnson', username: 'mike@example.com', devices: 7, lastActive: '3 hours ago' },
      { id: 4, name: 'Emma Davis', username: 'emma@example.com', devices: 4, lastActive: '5 minutes ago' },
      { id: 5, name: 'Chris Brown', username: 'chris@example.com', devices: 6, lastActive: '1 hour ago' }
    ]
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <Sidebar 
        items={sidebarItems}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        currentPage={currentPage}
        onNavigate={handleNavigation}
      />

      <div className={`transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-80'}`}>
        <Header 
          title="Admin Dashboard" 
          subtitle="System overview and user management"
          user={user}
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="p-8"
        >
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 backdrop-blur-sm border border-blue-500/30 rounded-2xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-300 text-sm font-medium">Total Users</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.totalUsers.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 bg-blue-500/30 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-300" />
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-gradient-to-br from-purple-600/20 to-purple-800/20 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-300 text-sm font-medium">Total Devices</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.totalDevices.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 bg-purple-500/30 rounded-xl flex items-center justify-center">
                  <Zap className="w-6 h-6 text-purple-300" />
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-gradient-to-br from-green-600/20 to-green-800/20 backdrop-blur-sm border border-green-500/30 rounded-2xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-300 text-sm font-medium">Active Now</p>
                  <p className="text-3xl font-bold text-white mt-2">847</p>
                </div>
                <div className="w-12 h-12 bg-green-500/30 rounded-xl flex items-center justify-center">
                  <Activity className="w-6 h-6 text-green-300" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Users List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 shadow-lg"
          >
            <h3 className="text-xl font-semibold text-white mb-6">Recent Users</h3>
            <div className="overflow-hidden">
              <div className="max-h-96 overflow-y-auto space-y-4">
                {stats.users.map((user, index) => (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-4 bg-slate-700/30 rounded-xl hover:bg-slate-700/50 transition-all"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-white">{user.name}</p>
                        <p className="text-sm text-slate-400">{user.username}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-300">{user.devices} devices</p>
                      <p className="text-xs text-slate-500">{user.lastActive}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

// ==================== PAGE 4: USER DASHBOARD ====================
const UserDashboard = ({ user, onNavigate }) => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard');

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'devices', label: `${user?.name}'s Devices`, icon: Zap },
    { id: 'conversation', label: 'Conversation', icon: MessageCircle },
    { id: 'logout', label: 'Logout', icon: LogOut, bottom: true }
  ];

  const handleNavigation = (page) => {
    if (page === 'logout') {
      onNavigate('logout');
    } else {
      setCurrentPage(page);
    }
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return <UserDashboardContent user={user} />;
      case 'devices':
        return <UserDevicesPage user={user} />;
      case 'conversation':
        return <ConversationPage />;
      default:
        return <UserDashboardContent user={user} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <Sidebar 
        items={sidebarItems}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        currentPage={currentPage}
        onNavigate={handleNavigation}
      />

      <div className={`transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-80'}`}>
        {renderContent()}
      </div>
    </div>
  );
};

// User Dashboard Content Component
const UserDashboardContent = ({ user }) => {
  const stats = {
    deviceCount: 5,
    totalEnergyUsed: '2,847 kWh',
    monthlyUsage: '287 kWh',
    estimatedCost: '$342.50'
  };

  return (
    <>
      <Header 
        title="Dashboard" 
        subtitle={`Welcome back, ${user?.name}`}
        user={user}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="p-8"
      >
        {/* User Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-sm border border-blue-500/30 rounded-2xl p-8 mb-8 shadow-lg"
        >
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
              <User className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{user?.name || 'John Doe'}</h2>
              <p className="text-blue-300 mt-1">{user?.username || 'john@example.com'}</p>
              <p className="text-slate-400 text-sm mt-2">Member since January 2024</p>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">My Devices</p>
                <p className="text-2xl font-bold text-white mt-2">{stats.deviceCount}</p>
              </div>
              <div className="w-10 h-10 bg-blue-500/30 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-
5 text-blue-300" />
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Total Usage</p>
                <p className="text-2xl font-bold text-white mt-2">{stats.totalEnergyUsed}</p>
              </div>
              <div className="w-10 h-10 bg-green-500/30 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-300" />
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">This Month</p>
                <p className="text-2xl font-bold text-white mt-2">{stats.monthlyUsage}</p>
              </div>
              <div className="w-10 h-10 bg-purple-500/30 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-purple-300" />
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Estimated Cost</p>
                <p className="text-2xl font-bold text-white mt-2">{stats.estimatedCost}</p>
              </div>
              <div className="w-10 h-10 bg-yellow-500/30 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-yellow-300" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 shadow-lg"
        >
          <h3 className="text-xl font-semibold text-white mb-6">Recent Activity</h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-4 bg-slate-700/30 rounded-xl">
              <div className="w-10 h-10 bg-green-500/30 rounded-lg flex items-center justify-center">
                <Power className="w-5 h-5 text-green-300" />
              </div>
              <div className="flex-1">
                <p className="text-white font-medium">Smart Thermostat optimized</p>
                <p className="text-slate-400 text-sm">Saved 12% energy today</p>
              </div>
              <span className="text-slate-500 text-xs">2 hours ago</span>
            </div>
            <div className="flex items-center space-x-4 p-4 bg-slate-700/30 rounded-xl">
              <div className="w-10 h-10 bg-blue-500/30 rounded-lg flex items-center justify-center">
                <Wifi className="w-5 h-5 text-blue-300" />
              </div>
              <div className="flex-1">
                <p className="text-white font-medium">New device connected</p>
                <p className="text-slate-400 text-sm">Kitchen Smart Plug added</p>
              </div>
              <span className="text-slate-500 text-xs">1 day ago</span>
            </div>
            <div className="flex items-center space-x-4 p-4 bg-slate-700/30 rounded-xl">
              <div className="w-10 h-10 bg-purple-500/30 rounded-lg flex items-center justify-center">
                <Database className="w-5 h-5 text-purple-300" />
              </div>
              <div className="flex-1">
                <p className="text-white font-medium">Weekly report generated</p>
                <p className="text-slate-400 text-sm">Energy consumption analysis ready</p>
              </div>
              <span className="text-slate-500 text-xs">3 days ago</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
};

// User Devices Page Component
const UserDevicesPage = ({ user }) => {
  const [timeFilter, setTimeFilter] = useState('24h');
  const [showDeleteModal, setShowDeleteModal] = useState(null);
  const [showTelemetryModal, setShowTelemetryModal] = useState(false);
  const [showAddDeviceModal, setShowAddDeviceModal] = useState(false);

  const devices = [
    {
      id: 1,
      name: 'Smart Thermostat',
      type: 'HVAC',
      status: 'online',
      power: 250,
      location: 'Living Room',
      lastUpdate: '2 min ago'
    },
    {
      id: 2,
      name: 'Kitchen Smart Plug',
      type: 'Outlet',
      status: 'online',
      power: 89,
      location: 'Kitchen',
      lastUpdate: '1 min ago'
    },
    {
      id: 3,
      name: 'LED Strip Lights',
      type: 'Lighting',
      status: 'offline',
      power: 0,
      location: 'Bedroom',
      lastUpdate: '1 hour ago'
    },
    {
      id: 4,
      name: 'Smart Water Heater',
      type: 'Appliance',
      status: 'online',
      power: 1200,
      location: 'Basement',
      lastUpdate: '3 min ago'
    },
    {
      id: 5,
      name: 'Smart Fridge',
      type: 'Appliance',
      status: 'online',
      power: 150,
      location: 'Kitchen',
      lastUpdate: '1 min ago'
    }
  ];

  const timeFilters = [
    { id: '24h', label: 'Last 24 hours' },
    { id: '3d', label: 'Last 3 days' },
    { id: '7d', label: 'Last 7 days' },
    { id: '1m', label: 'Last month' },
    { id: 'custom', label: 'Custom' }
  ];

  const handleDeleteDevice = (deviceId) => {
    setShowDeleteModal(null);
    // Handle device deletion
  };

  return (
    <>
      <Header 
        title={`${user?.name}'s Devices`}
        subtitle="Manage and monitor your connected devices"
        user={user}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="p-8"
      >
        {/* Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center space-x-4">
            <motion.button
              onClick={() => setShowAddDeviceModal(true)}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200 shadow-lg"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Plus className="w-4 h-4" />
              <span>Add Device</span>
            </motion.button>
          </div>

          {/* Time Filter */}
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
              className="bg-slate-700/50 border border-slate-600/50 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              {timeFilters.map(filter => (
                <option key={filter.id} value={filter.id}>{filter.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Devices Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {devices.map((device, index) => (
            <motion.div
              key={device.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 shadow-lg"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    device.status === 'online' 
                      ? 'bg-green-500/30 text-green-300' 
                      : 'bg-red-500/30 text-red-300'
                  }`}>
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">{device.name}</h3>
                    <p className="text-slate-400 text-sm">{device.location} • {device.type}</p>
                  </div>
                </div>
                <motion.button
                  onClick={() => setShowDeleteModal(device.id)}
                  className="text-slate-400 hover:text-red-400 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </div>

              {/* Power Usage Chart */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-400 text-sm">Power Usage</span>
                  <span className="text-white font-medium">{device.power}W</span>
                </div>
                <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((device.power / 1500) * 100, 100)}%` }}
                    transition={{ duration: 1, delay: index * 0.1 }}
                    className={`h-full rounded-full ${
                      device.power > 800 
                        ? 'bg-gradient-to-r from-red-500 to-red-600'
                        : device.power > 400
                        ? 'bg-gradient-to-r from-yellow-500 to-yellow-600'
                        : 'bg-gradient-to-r from-green-500 to-green-600'
                    }`}
                  />
                </div>
              </div>

              {/* Status and Last Update */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    device.status === 'online' ? 'bg-green-400' : 'bg-red-400'
                  }`} />
                  <span className={`text-sm font-medium ${
                    device.status === 'online' ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {device.status === 'online' ? 'Online' : 'Offline'}
                  </span>
                </div>
                <span className="text-slate-500 text-xs">{device.lastUpdate}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Floating Telemetry Button */}
        <motion.button
          onClick={() => setShowTelemetryModal(true)}
          className="fixed bottom-8 right-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-2xl z-50"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Database className="w-6 h-6" />
        </motion.button>
      </motion.div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setShowDeleteModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-800 border border-slate-700/50 rounded-2xl p-6 w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-red-500/30 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">Delete Device</h3>
              </div>
              <p className="text-slate-400 mb-6">
                Are you sure you want to delete this device? This action cannot be undone.
              </p>
              <div className="flex space-x-3">
                <motion.button
                  onClick={() => setShowDeleteModal(null)}
                  className="flex-1 bg-slate-700/50 hover:bg-slate-700 text-white py-2 px-4 rounded-lg font-medium transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  onClick={() => handleDeleteDevice(showDeleteModal)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg font-medium transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Delete
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Device Modal */}
      <AnimatePresence>
        {showAddDeviceModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setShowAddDeviceModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-800 border border-slate-700/50 rounded-2xl p-6 w-full max-w-md shadow-2xl"
            >
              <h3 className="text-lg font-semibold text-white mb-4">Add New Device</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Device Name</label>
                  <input
                    type="text"
                    className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    placeholder="Enter device name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Device Type</label>
                  <select className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option>Select type</option>
                    <option>HVAC</option>
                    <option>Lighting</option>
                    <option>Outlet</option>
                    <option>Appliance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Location</label>
                  <input
                    type="text"
                    className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    placeholder="Enter location"
                  />
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <motion.button
                  onClick={() => setShowAddDeviceModal(false)}
                  className="flex-1 bg-slate-700/50 hover:bg-slate-700 text-white py-2 px-4 rounded-lg font-medium transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-2 px-4 rounded-lg font-medium transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Add Device
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Telemetry Modal */}
      <AnimatePresence>
        {showTelemetryModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setShowTelemetryModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-800 border border-slate-700/50 rounded-2xl p-6 w-full max-w-lg shadow-2xl"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-blue-500/30 rounded-lg flex items-center justify-center">
                  <Database className="w-5 h-5 text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">Upload Telemetry Data</h3>
              </div>
              <p className="text-slate-400 mb-4">
                Upload your telemetry script or data file to analyze device performance.
              </p>
              <div className="border-2 border-dashed border-slate-600/50 rounded-lg p-8 text-center">
                <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-400 text-sm mb-2">Drag & drop files here, or click to browse</p>
                <input type="file" className="hidden" />
                <motion.button
                  className="bg-slate-700/50 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Browse Files
                </motion.button>
              </div>
              <div className="flex space-x-3 mt-6">
                <motion.button
                  onClick={() => setShowTelemetryModal(false)}
                  className="flex-1 bg-slate-700/50 hover:bg-slate-700 text-white py-2 px-4 rounded-lg font-medium transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-2 px-4 rounded-lg font-medium transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Upload
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// Conversation Page Component
const ConversationPage = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'assistant',
      content: 'Hello! I\'m your EnergyMind AI assistant. How can I help you optimize your energy usage today?',
      timestamp: new Date(Date.now() - 300000)
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiMessage = {
        id: Date.now() + 1,
        type: 'assistant', 
        content: 'I understand you\'re looking for energy optimization suggestions. Based on your current usage patterns, I recommend adjusting your thermostat settings during peak hours.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    }, 2000);
  };

  return (
    <>
      <Header 
        title="AI Assistant"
        subtitle="Get personalized energy optimization advice"
      />

      <div className="flex flex-col h-[calc(100vh-80px)]">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-3xl px-6 py-4 rounded-2xl ${
                message.type === 'user'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                  : 'bg-slate-800/50 border border-slate-700/50 text-white'
              }`}>
                <p className="text-sm leading-relaxed">{message.content}</p>
                <p className={`text-xs mt-2 ${
                  message.type === 'user' ? 'text-blue-100' : 'text-slate-400'
                }`}>
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </motion.div>
          ))}
          
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="bg-slate-800/50 border border-slate-700/50 px-6 py-4 rounded-2xl">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-slate-700/50 p-6">
          <form onSubmit={handleSendMessage} className="flex space-x-4">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask me about energy optimization..."
              className="flex-1 bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
            />
            <motion.button
              type="submit"
              disabled={!inputMessage.trim() || isTyping}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-xl transition-all duration-200 shadow-lg"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Send className="w-5 h-5" />
            </motion.button>
          </form>
        </div>
      </div>
    </>
  );
};

// ==================== MAIN APP COMPONENT ====================
const App = () => {
  const [currentPage, setCurrentPage] = useState('login');
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const handleLogin = (formData) => {
    // Simple admin check - in real app, this would be server-side
    if (formData.username === 'admin@energymind.com' && formData.password === 'admin123') {
      setUser({ name: 'Admin User', username: formData.username, role: 'Administrator' });
      setIsAdmin(true);
      setCurrentPage('admin-dashboard');
    } else {
      setUser({ name: 'John Doe', username: formData.username, role: 'User' });
      setIsAdmin(false);
      setCurrentPage('user-dashboard');
    }
  };

  const handleRegister = (formData) => {
    setUser({ name: formData.fullName, username: formData.username, role: 'User' });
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