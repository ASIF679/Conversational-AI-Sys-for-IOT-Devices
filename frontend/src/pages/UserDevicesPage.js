import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DeviceTable from '../components/DeviceTable';
import { apiService } from '../services/api';

// Normalizes device object keys to what DeviceTable expects
function normalizeDevice(device) {
  return {
    id: device.device_id || device.id || '',
    device_id: device.device_id || device.id || '',
    name: device.device_name || device.name || '',
    device_name: device.device_name || device.name || '',
    type: device.type || device.device_type || '',
    dateAdded: device.dateAdded || device.created_at || '',
    timeAdded: device.timeAdded || device.created_time || '',
    status: device.status || device.device_status || 'offline',
    total_energy_consumed: device.total_energy_consumed || 0,
    last_5_hours_data: device.last_5_hours_data || []
  };
}

const UserDevicesPage = ({ user, devicesData = [], loading, error, onRefresh, onUpdateDevice }) => {
  // Always ensure devices is an array, regardless of API response shape
  const devices = Array.isArray(devicesData)
    ? devicesData
    : Array.isArray(devicesData.devices)
      ? devicesData.devices
      : [];
      
  const [showAddForm, setShowAddForm] = useState(false);
  const [deviceName, setDeviceName] = useState('');
  const [deviceType, setDeviceType] = useState('');
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState(null);

  const handleDeviceClick = (device) => {
    console.log('Device clicked:', device);
  };

  const handleAddDevice = async (e) => {
    e.preventDefault();
    if (!deviceName.trim() || !deviceType.trim()) {
      setAddError('Please fill in all fields.');
      return;
    }
    setAddLoading(true);
    setAddError(null);
    try {
      const userId = user?.user_id || localStorage.getItem('userId');
      await apiService.post(`/generate_data`, {
        user_id: userId,
        device_name: deviceName,
        device_type: deviceType
      });
      setShowAddForm(false);
      setDeviceName('');
      setDeviceType('');
      if (onRefresh) onRefresh();
    } catch (err) {
      setAddError('Failed to add device.');
      console.error('Add device error:', err);
    } finally {
      setAddLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-white">My Devices</h2>
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          onClick={() => setShowAddForm((v) => !v)}
        >
          {showAddForm ? 'Cancel' : 'Add Device'}
        </button>
      </div>
      
      {showAddForm && (
        <motion.form
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-slate-800/50 border border-slate-700/50 p-4 rounded-xl shadow mb-4 flex flex-col gap-4 max-w-md"
          onSubmit={handleAddDevice}
        >
          <div>
            <label className="font-medium text-slate-300">Device Name</label>
            <input
              className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
              type="text"
              value={deviceName}
              onChange={e => setDeviceName(e.target.value)}
              disabled={addLoading}
              required
              placeholder="Enter device name"
            />
          </div>
          <div>
            <label className="font-medium text-slate-300">Device Type</label>
            <input
              className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
              type="text"
              value={deviceType}
              onChange={e => setDeviceType(e.target.value)}
              disabled={addLoading}
              required
              placeholder="Enter device type"
            />
          </div>
          {addError && <div className="text-red-500 text-sm">{addError}</div>}
          <button
            className="mt-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition disabled:opacity-50"
            type="submit"
            disabled={addLoading}
          >
            {addLoading ? 'Adding...' : 'Add Device'}
          </button>
        </motion.form>
      )}
      
      {loading ? (
        <div className="text-white text-center py-8">Loading devices...</div>
      ) : error ? (
        <div className="text-red-500 text-center py-8">{error}</div>
      ) : devices.length === 0 ? (
        <div className="text-slate-400 text-center py-8">No devices found. Add your first device above.</div>
      ) : (
        <DeviceTable devices={devices.map(normalizeDevice)} onDeviceClick={handleDeviceClick} />
      )}
    </motion.div>
  );
};

export default UserDevicesPage;
