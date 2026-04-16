import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Power, Calendar, Clock, X, Loader } from 'lucide-react';
import DeviceInfoModal from './DeviceInfoModal';
import { apiService } from '../services/api';

const DeviceTable = ({ devices, onDeviceClick }) => {
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [deviceData, setDeviceData] = useState(null);
  const [loadingDevice, setLoadingDevice] = useState(false);
  const [deviceError, setDeviceError] = useState(null);

  const handleDeviceClick = async (device) => {
    console.log('Device row clicked:', device);
    setSelectedDevice(device);
    setLoadingDevice(true);
    setDeviceError(null);
    setDeviceData(null);
    
    onDeviceClick && onDeviceClick(device);

    try {
      const deviceId = device.device_id || device.id;
      console.log('Fetching device data for:', deviceId);
      
      const response = await apiService.get(`/device/${deviceId}`);
      console.log('Device data response:', response);
      
      setDeviceData(response);
    } catch (error) {
      console.error('Failed to fetch device data:', error);
      setDeviceError(error.message || 'Failed to load device data');
    } finally {
      setLoadingDevice(false);
    }
  };

  const closeBanner = () => {
    setSelectedDevice(null);
    setDeviceData(null);
    setDeviceError(null);
  };

  return (
    <div className="space-y-6">
      {/* Device Info Modal */}
      <AnimatePresence>
        {selectedDevice && (
          <DeviceInfoModal 
            device={deviceData || selectedDevice} 
            onClose={closeBanner}
            loading={loadingDevice}
            error={deviceError}
          />
        )}
      </AnimatePresence>

      {/* Device Table */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-700/50">
          <h2 className="text-xl font-bold text-white">All Devices</h2>
          <p className="text-slate-400 mt-1">Click on any device to view detailed information</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700/50">
                <th className="text-left p-4 text-slate-300 font-medium">Device ID</th>
                <th className="text-left p-4 text-slate-300 font-medium">Device Name</th>
              </tr>
            </thead>
            <tbody>
              {devices.map((device, index) => (
                <motion.tr
                  key={device.device_id || device.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => handleDeviceClick(device)}
                  className="border-b border-slate-700/30 hover:bg-slate-700/30 cursor-pointer transition-colors"
                >
                  <td className="p-4">
                    <span className="text-blue-400 font-mono">{device.device_id || device.id}</span>
                  </td>
                  <td className="p-4">
                    <span className="text-white font-medium">{device.device_name || device.name}</span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DeviceTable;
