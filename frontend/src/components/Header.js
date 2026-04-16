import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Settings, LogOut, ChevronDown, Upload, Database, Plus } from 'lucide-react';

const Header = ({ title, subtitle, user, onNavigate, onChangePassword, onLogout, onTelemetryUpload, onGenerateData }) => {
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  return (
    <div className="flex justify-between items-center mb-8">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          {title}
        </h1>
        {subtitle && (
          <p className="text-slate-400 mt-2">{subtitle}</p>
        )}
      </div>
      
      {user && (
        <div className="flex items-center space-x-3">
          {/* Generate Data Button */}
          <motion.button
            onClick={onGenerateData}
            className="flex items-center space-x-2 bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2 hover:bg-slate-700/50 transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            title="Generate Telemetry Data"
          >
            <Plus className="w-4 h-4 text-green-400" />
            <span className="text-white font-medium">Generate Data</span>
          </motion.button>

          {/* Telemetry Upload Button */}
          <motion.button
            onClick={onTelemetryUpload}
            className="flex items-center space-x-2 bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2 hover:bg-slate-700/50 transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            title="Upload Telemetry Data"
          >
            <Database className="w-4 h-4 text-blue-400" />
            <span className="text-white font-medium">Upload Data</span>
          </motion.button>

          {/* User Profile Dropdown */}
          <div className="relative">
            <motion.button
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="flex items-center space-x-3 bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2 hover:bg-slate-700/50 transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="text-left">
                <p className="text-white font-medium">{user.username}</p>
                {/* <p className="text-slate-400 text-sm">{user.role}</p> */}
              </div>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${showProfileDropdown ? 'rotate-180' : ''}`} />
            </motion.button>

            <AnimatePresence>
              {showProfileDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute right-0 top-full mt-2 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-xl z-50"
                >
                  <div className="p-2">
                    <button
                      onClick={() => {
                        setShowProfileDropdown(false);
                        onChangePassword && onChangePassword();
                      }}
                      className="w-full flex items-center space-x-3 px-3 py-2 text-slate-300 hover:bg-slate-700 rounded-lg transition-all"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Change Password</span>
                    </button>
                    <button
                      onClick={() => {
                        setShowProfileDropdown(false);
                        onLogout && onLogout();
                      }}
                      className="w-full flex items-center space-x-3 px-3 py-2 text-red-300 hover:bg-red-500/20 rounded-lg transition-all"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
};

export default Header;
