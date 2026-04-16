import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Calendar, Loader, CheckCircle, AlertCircle, Zap } from 'lucide-react';
import { apiService } from '../services/api';

const GenerateDataModal = ({ isOpen, onClose, onSuccess, userId }) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateStatus, setGenerateStatus] = useState(null); // 'success', 'error', null
  const [errorMessage, setErrorMessage] = useState('');
  const [generatedData, setGeneratedData] = useState(null);

  // Set default date to today
  React.useEffect(() => {
    if (!selectedDate) {
      const today = new Date().toISOString().split('T')[0];
      setSelectedDate(today);
    }
  }, [selectedDate]);

  const handleGenerate = async () => {
    if (!selectedDate) {
      setErrorMessage('Please select a date');
      return;
    }

    if (!userId) {
      setErrorMessage('User ID not found');
      return;
    }

    setIsGenerating(true);
    setGenerateStatus(null);
    setErrorMessage('');

    try {
      console.log('Generating data for user:', userId, 'date:', selectedDate);
      
      const response = await apiService.post('/generate-data', {
        user_id: userId,
        date: selectedDate
      });

      console.log('Generate data response:', response);
      
      setGeneratedData(response);
      setGenerateStatus('success');
      setErrorMessage('');
      
      // Call success callback
      if (onSuccess) {
        onSuccess(response);
      }

    } catch (error) {
      setGenerateStatus('error');
      setErrorMessage(error.message || 'Failed to generate data');
      console.error('Generate data error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClose = () => {
    if (!isGenerating) {
      setSelectedDate('');
      setGenerateStatus(null);
      setErrorMessage('');
      setGeneratedData(null);
      onClose();
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-900 rounded-xl shadow-lg p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto relative"
      >
        <button
          onClick={handleClose}
          disabled={isGenerating}
          className="absolute top-4 right-4 p-2 hover:bg-slate-700/50 rounded-lg transition-colors disabled:opacity-50"
        >
          <X className="w-6 h-6 text-slate-400" />
        </button>
        
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">Generate Telemetry Data</h2>
          <p className="text-slate-400">Generate simulated telemetry data for your devices</p>
        </div>

        {/* Date Selection */}
        <div className="mb-6">
          <label className="block text-slate-300 text-sm font-medium mb-2">
            Select Date for Data Generation
          </label>
          <div className="flex items-center space-x-3">
            <Calendar className="w-5 h-5 text-blue-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-slate-800/50 border border-slate-600/50 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
              disabled={isGenerating}
              max={new Date().toISOString().split('T')[0]} // Can't select future dates
            />
          </div>
          {selectedDate && (
            <p className="text-slate-400 text-sm mt-2">
              Generating data for: <span className="text-blue-400">{formatDate(selectedDate)}</span>
            </p>
          )}
        </div>

        {/* User Info */}
        <div className="mb-6 p-4 bg-slate-800/50 border border-slate-700/50 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <Zap className="w-4 h-4 text-green-400" />
            <span className="text-slate-300 text-sm font-medium">User Information</span>
          </div>
          <p className="text-slate-400 text-sm">
            User ID: <span className="text-white font-mono">{userId}</span>
          </p>
          <p className="text-slate-400 text-sm mt-1">
            Data will be generated for all devices associated with this user.
          </p>
        </div>

        {/* Status Messages */}
        {generateStatus === 'success' && (
          <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span className="text-green-400">Data generated successfully!</span>
            </div>
            {generatedData && (
              <div className="mt-3 text-sm text-green-300">
                <p>Generated data for {selectedDate}</p>
                {generatedData.devices && (
                  <p>Devices processed: {generatedData.devices.length}</p>
                )}
              </div>
            )}
          </div>
        )}

        {generateStatus === 'error' && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <span className="text-red-400">{errorMessage}</span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3">
          <button
            onClick={handleClose}
            disabled={isGenerating}
            className="px-4 py-2 text-slate-300 hover:text-white transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !selectedDate}
            className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>Generate Data</span>
              </>
            )}
          </button>
        </div>

        {/* Information */}
        <div className="mt-6 p-4 bg-slate-800/50 border border-slate-700/50 rounded-lg">
          <h4 className="text-sm font-semibold text-white mb-2">What this does:</h4>
          <ul className="text-xs text-slate-300 space-y-1">
            <li>• Generates 24 hours of telemetry data for the selected date</li>
            <li>• Creates one-minute interval readings for all your devices</li>
            <li>• Simulates realistic energy consumption patterns</li>
            <li>• Data will be immediately available in your dashboard</li>
          </ul>
        </div>
      </motion.div>
    </div>
  );
};

export default GenerateDataModal; 