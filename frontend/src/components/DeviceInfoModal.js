import React from 'react';
import { motion } from 'framer-motion';
import { X, Power, Calendar, Clock, Zap, Loader, AlertCircle } from 'lucide-react';
import DeviceChart from './DeviceChart';

const DeviceInfoModal = ({ device, onClose, loading = false, error = null }) => {
  if (!device) return null;

  // Helper function to format timestamp safely
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) return '';
      return date.toLocaleString([], { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch (error) {
      console.error('Error formatting timestamp:', error);
      return '';
    }
  };

  // Calculate energy usage statistics from new API format
  const energyData = device.last_5_hours_data || [];
  const totalEnergy = device.total_energy_consumed || 0;
  
  // Calculate average usage from the new API format
  const averageEnergy = energyData.length > 0 
    ? energyData.reduce((sum, entry) => sum + (Number(entry.average) || 0), 0) / energyData.length 
    : 0;
  
  // Calculate peak usage from the new API format
  const maxEnergy = energyData.length > 0 
    ? Math.max(...energyData.map(entry => Number(entry.average) || 0))
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-900 rounded-xl shadow-lg p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto relative"
      >
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute top-4 right-4 p-2 hover:bg-slate-700/50 rounded-lg transition-colors disabled:opacity-50"
        >
          <X className="w-6 h-6 text-slate-400" />
        </button>
        
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">
            {device.device_name || device.name}
          </h2>
          <p className="text-blue-300 text-sm font-mono">
            Device ID: {device.device_id || device.id}
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center space-x-3">
              <Loader className="w-6 h-6 animate-spin text-blue-400" />
              <span className="text-slate-300">Loading device data...</span>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <span className="text-red-400">{error}</span>
            </div>
          </div>
        )}

        {/* Device Data Content */}
        {!loading && !error && (
          <>
            {/* Energy Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Zap className="w-5 h-5 text-blue-400" />
                  <span className="text-slate-400 text-sm">Total Energy</span>
                </div>
                <p className="text-2xl font-bold text-white">
                  {totalEnergy.toFixed(2)} kWh
                </p>
              </div>
              
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Power className="w-5 h-5 text-green-400" />
                  <span className="text-slate-400 text-sm">Average Usage</span>
                </div>
                <p className="text-2xl font-bold text-white">
                  {averageEnergy.toFixed(2)} kWh
                </p>
              </div>
              
              <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Power className="w-5 h-5 text-red-400" />
                  <span className="text-slate-400 text-sm">Peak Usage</span>
                </div>
                <p className="text-2xl font-bold text-white">
                  {maxEnergy.toFixed(2)} kWh
                </p>
              </div>
            </div>

            {/* Energy Usage Chart */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-4">Energy Usage (Last 5 Hours)</h3>
              <DeviceChart device={device} showChart={true} />
            </div>

            {energyData.length === 0 && (
              <div className="text-center py-8">
                <div className="text-slate-400 text-lg mb-2">No energy data available</div>
                <p className="text-slate-500">This device doesn't have any energy consumption data yet.</p>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
};

export default DeviceInfoModal;
