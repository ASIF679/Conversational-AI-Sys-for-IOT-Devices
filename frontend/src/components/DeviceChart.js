import React, { useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Power, TrendingUp, TrendingDown } from 'lucide-react';

const DeviceChart = ({ device, showChart = true }) => {
  const formatTimestamp = useCallback((timestamp, fallbackIndex) => {
    if (!timestamp) return `Hour ${fallbackIndex + 1}`;
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) return `Hour ${fallbackIndex + 1}`;
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      console.error('Error formatting timestamp:', error);
      return `Hour ${fallbackIndex + 1}`;
    }
  }, []);

  const chartData = useMemo(() => {
    if (!device || !Array.isArray(device.last_5_hours_data)) {
      return [];
    }
    return device.last_5_hours_data
      .filter(entry => entry && entry.average !== undefined && entry.average > 0)
      .map((entry, idx) => ({
        hour: idx,
        usage: Number(entry.average) || 0,
        timestamp: entry.from,
        formattedTime: formatTimestamp(entry.from, idx)
      }))
      .slice(0, 5);
  }, [device, formatTimestamp]);

  const { maxUsage, totalEnergy, averageEnergy } = useMemo(() => {
    const max = chartData.length > 0 ? Math.max(...chartData.map(d => d.usage)) : 1;
    const total = device?.total_energy_consumed || 0;
    const avg = chartData.length > 0
      ? chartData.reduce((sum, d) => sum + d.usage, 0) / chartData.length
      : 0;
    return { maxUsage: max, totalEnergy: total, averageEnergy: avg };
  }, [chartData, device?.total_energy_consumed]);

  const trend = useMemo(() => {
    if (chartData.length < 2) return 'stable';
    const firstHalf = chartData.slice(0, Math.ceil(chartData.length / 2));
    const secondHalf = chartData.slice(Math.ceil(chartData.length / 2));
    const firstAvg = firstHalf.reduce((sum, d) => sum + d.usage, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, d) => sum + d.usage, 0) / secondHalf.length;
    if (secondAvg > firstAvg * 1.1) return 'increasing';
    if (secondAvg < firstAvg * 0.9) return 'decreasing';
    return 'stable';
  }, [chartData]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Power className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">{device.device_name || device.name}</h3>
            <div className="flex items-center space-x-2">
              <span className="text-slate-400 text-sm">
                Total: {totalEnergy.toFixed(2)} kWh
              </span>
              {trend !== 'stable' && (
                <>
                  {trend === 'increasing' ? (
                    <TrendingUp className="w-4 h-4 text-red-400" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-green-400" />
                  )}
                  <span className={`text-xs ${trend === 'increasing' ? 'text-red-400' : 'text-green-400'}`}>
                    {trend}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {showChart && (
        chartData.length === 0 ? (
          <div className="text-slate-400 text-center py-8">
            <Power className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No energy usage data available</p>
          </div>
        ) : (
          <>
            <div className="mb-4">
              <div className="flex items-end space-x-1 h-20">
                {chartData.map((data, index) => (
                  <motion.div
                    key={index}
                    initial={{ height: 0 }}
                    animate={{ height: `${(data.usage / maxUsage) * 100}%` }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                    className="flex-1 bg-gradient-to-t from-blue-600 to-purple-600 rounded-t-sm min-h-[2px] relative group"
                    title={`${data.formattedTime} - ${data.usage.toFixed(2)} kWh`}
                  >
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                      {data.usage.toFixed(2)} kWh
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="flex justify-between text-xs text-slate-500 mt-2">
                {chartData.map((data, idx) => (
                  <span key={idx} className="truncate text-center flex-1">
                    {data.formattedTime}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-slate-700/30 rounded-lg p-3">
                <div className="text-slate-400">Average</div>
                <div className="text-white font-semibold">{averageEnergy.toFixed(2)} kWh</div>
              </div>
              <div className="bg-slate-700/30 rounded-lg p-3">
                <div className="text-slate-400">Peak</div>
                <div className="text-white font-semibold">{maxUsage.toFixed(2)} kWh</div>
              </div>
            </div>
          </>
        )
      )}
    </motion.div>
  );
};

export default DeviceChart;
