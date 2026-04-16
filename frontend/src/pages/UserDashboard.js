import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Home, MessageCircle, Settings, LogOut, Users } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import UserDashboardContent from '../components/UserDashboardContent';
import UserDevicesPage from './UserDevicesPage';
import ConversationPage from './ConversationPage';
import TelemetryUploadModal from '../components/TelemetryUploadModal';
import GenerateDataModal from '../components/GenerateDataModal';
import { apiService } from '../services/api';

const UserDashboard = ({ user, onLogout }) => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [devicesData, setDevicesData] = useState([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [showTelemetryModal, setShowTelemetryModal] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Get current page from URL
  const getCurrentPage = () => {
    const path = location.pathname;
    if (path.includes('/devices')) return 'devices';
    if (path.includes('/conversation')) return 'conversation';
    return 'dashboard';
  };

  const currentPage = getCurrentPage();

  // Optimized retry logic with shorter delays
  const retryApiCall = async (apiCall, maxRetries = 2) => {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await apiCall();
      } catch (error) {
        console.error(`API call attempt ${attempt} failed:`, error);
        if (attempt === maxRetries) {
          throw error;
        }
        // Shorter wait time for faster retry
        await new Promise(resolve => setTimeout(resolve, 500 * attempt));
      }
    }
  };

  // Single API call to fetch all user data
  const fetchUserData = useCallback(async () => {
    setApiLoading(true);
    setApiError(null);
    try {
      const userId = user?.user_id || localStorage.getItem('userId');
      if (!userId) throw new Error('No user ID found');
      
      console.log('Fetching user data for:', userId);
      
      const devicesResponse = await retryApiCall(() => 
        apiService.get(`/user/${userId}/devices`)
      );
      
      console.log('Devices response:', devicesResponse);
      
      const devices = Array.isArray(devicesResponse.devices) ? devicesResponse.devices : devicesResponse;
      const totalDevices = devices.length;
      const totalPowerUsage = devices.reduce((sum, d) => sum + (Number(d.total_energy_consumed) || 0), 0);
      
      const dashboardInfo = {
        devices,
        totalDevices,
        totalPowerUsage
      };
      
      setDashboardData(dashboardInfo);
      setDevicesData(devices);
      
      console.log('Data loaded successfully:', {
        totalDevices,
        totalPowerUsage,
        devicesCount: devices.length
      });
      
    } catch (error) {
      setApiError('Failed to load data. Please try again.');
      console.error('User data API error:', error);
    } finally {
      setApiLoading(false);
    }
  }, [user?.user_id]);

  const updateDeviceStatus = async (deviceId, status) => {
    try {
      await apiService.put(`/devices/${deviceId}/status`, { status });
      // Refresh data after update
      await fetchUserData();
    } catch (error) {
      setApiError('Failed to update device status');
      console.error('Device update error:', error);
    }
  };

  const submitConversationMessage = async (message) => {
    try {
      const response = await apiService.post('/query', { 
        question: message,
        userId: user?.user_id 
      });
      return response;
    } catch (error) {
      setApiError('Failed to send message');
      console.error('Conversation API error:', error);
      throw error;
    }
  };

  // Handle telemetry upload success
  const handleTelemetryUploadSuccess = async (uploadedData) => {
    console.log('Telemetry data uploaded successfully:', uploadedData);
    // Refresh user data to show new telemetry
    await fetchUserData();
    setShowTelemetryModal(false);
  };

  // Handle generate data success
  const handleGenerateDataSuccess = async (generatedData) => {
    console.log('Data generated successfully:', generatedData);
    // Refresh user data to show new generated data
    await fetchUserData();
    setShowGenerateModal(false);
  };

  // Fetch data when component mounts or page changes
  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  // Test API connection on mount (only once)
  useEffect(() => {
    const testApiConnection = async () => {
      try {
        await retryApiCall(() => apiService.get('/'));
        console.log('API connection successful');
      } catch (error) {
        console.error('API connection failed:', error);
        setApiError('Unable to connect to server. Please check your connection.');
      }
    };
    
    testApiConnection();
  }, []);

  const sidebarItems = [
    { id: '', label: 'Dashboard', icon: Home },
    { id: 'devices', label: 'My Devices', icon: Settings },
    { id: 'conversation', label: 'AI Assistant', icon: MessageCircle },
    { id: 'logout', label: 'Logout', icon: LogOut, bottom: true }
  ];

  const handleNavigation = (page) => {
    if (page === 'logout') {
      onLogout();
    } else {
      navigate(`/dashboard/${page}`);
      setApiError(null);
    }
  };

  const handleChangePassword = async () => {
    try {
      const newPassword = prompt('Enter new password:');
      if (newPassword) {
        await apiService.put('/user/change-password', { 
          userId: user?.user_id,
          newPassword 
        });
        alert('Password changed successfully');
      }
    } catch (error) {
      alert('Failed to change password');
      console.error('Password change error:', error);
    }
  };

  const handleLogout = () => {
    onLogout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Global API Error Toast */}
      {apiError && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className="fixed top-4 right-4 z-50 bg-red-500 text-white px-4 py-3 rounded-lg shadow-lg max-w-md"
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
          title={
            currentPage === 'dashboard' ? 'Dashboard' :
            currentPage === 'devices' ? 'My Devices' :
            currentPage === 'conversation' ? 'AI Assistant' : 'Dashboard'
          }
          subtitle={
            currentPage === 'dashboard' ? 'Monitor your energy consumption and optimize usage' :
            currentPage === 'devices' ? 'Manage and monitor all your connected devices' :
            currentPage === 'conversation' ? 'Get AI-powered insights and recommendations' : ''
          }
          user={user}
          onChangePassword={handleChangePassword}
          onLogout={handleLogout}
          onTelemetryUpload={() => setShowTelemetryModal(true)}
          onGenerateData={() => setShowGenerateModal(true)}
        />
        
        <Routes>
          <Route 
            path="/" 
            element={
              <UserDashboardContent 
                user={user}
                dashboardData={dashboardData}
                devicesData={devicesData}
                loading={apiLoading}
                error={apiError}
                onRefresh={fetchUserData}
              />
            } 
          />
          <Route 
            path="/devices" 
            element={
              <UserDevicesPage 
                user={user}
                devicesData={devicesData}
                loading={apiLoading}
                error={apiError}
                onRefresh={fetchUserData}
                onUpdateDevice={updateDeviceStatus}
              />
            } 
          />
          <Route 
            path="/conversation" 
            element={
              <ConversationPage 
                onSendMessage={submitConversationMessage}
                loading={apiLoading}
                error={apiError}
              />
            } 
          />
        </Routes>
      </motion.div>

      {/* Telemetry Upload Modal */}
      <TelemetryUploadModal
        isOpen={showTelemetryModal}
        onClose={() => setShowTelemetryModal(false)}
        onSuccess={handleTelemetryUploadSuccess}
      />

      {/* Generate Data Modal */}
      <GenerateDataModal
        isOpen={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
        onSuccess={handleGenerateDataSuccess}
        userId={user?.user_id}
      />
    </div>
  );
};

export default UserDashboard;