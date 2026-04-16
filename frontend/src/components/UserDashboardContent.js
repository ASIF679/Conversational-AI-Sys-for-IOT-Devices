import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Zap, Power, Loader } from 'lucide-react';
import DeviceChart from './DeviceChart';

const UserDashboardContent = ({ user, dashboardData, devicesData = [], loading, error, onRefresh }) => {
  // Prefer devicesData from backend, fallback to dashboardData.devices
  const devices = Array.isArray(devicesData)
    ? devicesData
    : Array.isArray(devicesData.devices)
      ? devicesData.devices
      : (dashboardData?.devices || []);
      
  // Calculate total power usage from all devices
  const totalPowerUsage = devices.reduce((sum, device) => {
    if (device.total_energy_consumed !== undefined) {
      return sum + Number(device.total_energy_consumed);
    }
    return sum;
  }, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader className="w-8 h-8 text-blue-400 animate-spin mx-auto mb-4" />
          <div className="text-white text-lg">Loading your energy data...</div>
          <p className="text-slate-400 mt-2">This may take a few seconds</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="text-red-500 text-lg mb-4">{error}</div>
          <button
            onClick={onRefresh}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Energy Consumed</p>
              <p className="text-2xl font-bold text-white">{totalPowerUsage.toFixed(2)} kWh</p>
              <p className="text-slate-400 text-xs mt-1">All time consumption</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Devices</p>
              <p className="text-2xl font-bold text-white">{devices.length}</p>
              <p className="text-slate-400 text-xs mt-1">Connected devices</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Power className="w-6 h-6 text-white" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Device Energy Usage Charts */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Device Energy Usage</h2>
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Loader className="w-4 h-4" />
              <span>Refresh</span>
            </button>
          )}
        </div>
        
        {devices.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-slate-400 text-lg mb-4">No devices found</div>
            <p className="text-slate-500">Add some devices to start monitoring your energy consumption.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {devices.map((device, index) => (
              <motion.div
                key={device.device_id || device.id || index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <DeviceChart device={device} showChart={true} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Stats */}
      {devices.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Energy Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">
                {devices.length > 0 ? (totalPowerUsage / devices.length).toFixed(2) : '0.00'}
              </div>
              <div className="text-slate-400 text-sm">Avg per device (kWh)</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">
                {devices.filter(d => d.last_5_hours_data && d.last_5_hours_data.length > 0).length}
              </div>
              <div className="text-slate-400 text-sm">Devices with recent data</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-400">
                {devices.reduce((sum, d) => sum + (d.last_5_hours_data?.length || 0), 0)}
              </div>
              <div className="text-slate-400 text-sm">Total data points</div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default UserDashboardContent;
