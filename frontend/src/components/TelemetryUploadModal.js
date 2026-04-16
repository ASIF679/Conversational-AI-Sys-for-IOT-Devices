import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, Upload, FileText, Code, Database, Loader, CheckCircle, AlertCircle } from 'lucide-react';
import { apiService } from '../services/api';

const TelemetryUploadModal = ({ isOpen, onClose, onSuccess }) => {
  const [uploadMethod, setUploadMethod] = useState('file'); // 'file' or 'code'
  const [file, setFile] = useState(null);
  const [code, setCode] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // 'success', 'error', null
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/json') {
      setFile(selectedFile);
      setUploadStatus(null);
      setErrorMessage('');
    } else {
      setErrorMessage('Please select a valid JSON file');
      setFile(null);
    }
  };

  const handleCodeChange = (e) => {
    setCode(e.target.value);
    setUploadStatus(null);
    setErrorMessage('');
  };

  const validateTelemetryData = (data) => {
    if (!Array.isArray(data)) {
      throw new Error('Data must be an array');
    }

    for (let i = 0; i < Math.min(data.length, 5); i++) { // Check first 5 items
      const item = data[i];
      if (!item.deviceId || !item.timestamp || item.energyWatts === undefined) {
        throw new Error(`Invalid data format at index ${i}. Each item must have deviceId, timestamp, and energyWatts`);
      }
    }

    return true;
  };

  const processTelemetryData = async (data) => {
    const processedData = [];
    
    for (const item of data) {
      const telemetryPayload = {
        deviceId: item.deviceId,
        timestamp: item.timestamp,
        energyWatts: Number(item.energyWatts)
      };
      
      try {
        await apiService.post('/api/telemetry', telemetryPayload);
        processedData.push(telemetryPayload);
      } catch (error) {
        console.error('Failed to upload telemetry item:', error);
        throw new Error(`Failed to upload telemetry data: ${error.message}`);
      }
    }
    
    return processedData;
  };

  const handleUpload = async () => {
    setIsUploading(true);
    setUploadStatus(null);
    setErrorMessage('');

    try {
      let telemetryData;

      if (uploadMethod === 'file') {
        if (!file) {
          throw new Error('Please select a file');
        }

        const fileContent = await file.text();
        telemetryData = JSON.parse(fileContent);
      } else {
        if (!code.trim()) {
          throw new Error('Please enter telemetry data');
        }

        telemetryData = JSON.parse(code);
      }

      // Validate the data
      validateTelemetryData(telemetryData);

      // Process and upload the data
      const uploadedData = await processTelemetryData(telemetryData);

      setUploadStatus('success');
      setErrorMessage('');
      
      // Clear form
      setFile(null);
      setCode('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Call success callback
      if (onSuccess) {
        onSuccess(uploadedData);
      }

    } catch (error) {
      setUploadStatus('error');
      setErrorMessage(error.message);
      console.error('Upload error:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    if (!isUploading) {
      setFile(null);
      setCode('');
      setUploadStatus(null);
      setErrorMessage('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      onClose();
    }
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
          disabled={isUploading}
          className="absolute top-4 right-4 p-2 hover:bg-slate-700/50 rounded-lg transition-colors disabled:opacity-50"
        >
          <X className="w-6 h-6 text-slate-400" />
        </button>
        
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">Upload Telemetry Data</h2>
          <p className="text-slate-400">Upload device telemetry data for tracking and analysis</p>
        </div>

        {/* Upload Method Selection */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">Upload Method</h3>
          <div className="flex space-x-4">
            <button
              onClick={() => setUploadMethod('file')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                uploadMethod === 'file'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Upload File</span>
            </button>
            <button
              onClick={() => setUploadMethod('code')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                uploadMethod === 'code'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Code className="w-4 h-4" />
              <span>Paste JSON</span>
            </button>
          </div>
        </div>

        {/* File Upload */}
        {uploadMethod === 'file' && (
          <div className="mb-6">
            <label className="block text-slate-300 text-sm font-medium mb-2">
              Select JSON File
            </label>
            <div className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileChange}
                className="hidden"
                disabled={isUploading}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="flex items-center space-x-2 mx-auto px-4 py-2 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-50"
              >
                <Upload className="w-4 h-4" />
                <span>{file ? file.name : 'Choose JSON File'}</span>
              </button>
              {file && (
                <p className="text-green-400 text-sm mt-2">
                  ✓ {file.name} selected
                </p>
              )}
            </div>
          </div>
        )}

        {/* Code Input */}
        {uploadMethod === 'code' && (
          <div className="mb-6">
            <label className="block text-slate-300 text-sm font-medium mb-2">
              Paste JSON Data
            </label>
            <textarea
              value={code}
              onChange={handleCodeChange}
              placeholder='[{"deviceId": "uuid", "timestamp": "2025-07-31T08:00:00Z", "energyWatts": 42.5}, ...]'
              className="w-full h-32 bg-slate-800/50 border border-slate-600/50 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all font-mono text-sm"
              disabled={isUploading}
            />
          </div>
        )}

        {/* Status Messages */}
        {uploadStatus === 'success' && (
          <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-lg">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span className="text-green-400">Telemetry data uploaded successfully!</span>
            </div>
          </div>
        )}

        {uploadStatus === 'error' && (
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
            disabled={isUploading}
            className="px-4 py-2 text-slate-300 hover:text-white transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={isUploading || (!file && !code.trim())}
            className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {isUploading ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Database className="w-4 h-4" />
                <span>Upload Data</span>
              </>
            )}
          </button>
        </div>

        {/* Data Format Info */}
        <div className="mt-6 p-4 bg-slate-800/50 border border-slate-700/50 rounded-lg">
          <h4 className="text-sm font-semibold text-white mb-2">Expected Data Format:</h4>
          <pre className="text-xs text-slate-300 overflow-x-auto">
{`[
  {
    "deviceId": "uuid-string",
    "timestamp": "2025-07-31T08:00:00Z",
    "energyWatts": 42.5
  }
]`}
          </pre>
        </div>
      </motion.div>
    </div>
  );
};

export default TelemetryUploadModal; 