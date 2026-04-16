import React, { useState, useRef, useEffect } from 'react';
import { Send, Zap, Brain, TrendingUp, Calendar, Clock, Sparkles, Activity, Shield } from 'lucide-react';

const ChatInterface = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: 'Hello! I\'m your smart home energy assistant. Ask me about your device energy consumption, usage patterns, or any energy-related questions.',
      timestamp: new Date(Date.now() - 5000)
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const [error, setError] = useState(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sampleQuestions = [
    "How much energy did my fridge use yesterday?",
    "Which devices are using the most power?",
    "Show me my AC usage for the last week",
    "What's my total energy consumption today?"
  ];

  const sendMessageToBackend = async (question) => {
    try {
      const response = await window.apiService.post('/query', { question });
      return response;
    } catch (error) {
      console.error('Error sending message to backend:', error);
      throw error;
    }
  };

  const handleSendMessage = async (text = inputValue) => {
    if (!text.trim()) return;

    const newMessage = {
      id: Date.now(),
      type: 'user',
      text: text.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');
    setIsTyping(true);
    setError(null);

    try {
      const response = await sendMessageToBackend(text.trim());
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        text: response.message || response.response || 'Sorry, I received an empty response.',
        data: response.data || null,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        text: 'Sorry, I\'m having trouble connecting to the server. Please try again later.',
        error: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      setError('Failed to send message. Please check your connection.');
    } finally {
      setIsTyping(false);
    }
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderChart = (data) => {
    const max = Math.max(...data);
    return (
      <div className="flex items-end space-x-1 h-16 mt-3">
        {data.map((value, index) => (
          <div
            key={index}
            className="bg-blue-500 rounded-t flex-1"
            style={{ height: `${(value / max) * 100}%` }}
          />
        ))}
      </div>
    );
  };

  const renderDataVisualization = (data) => {
    if (!data) return null;

    switch (data.type) {
      case 'energy_usage':
        return (
          <div className="mt-4 p-5 bg-gradient-to-r from-slate-700/50 to-slate-800/50 rounded-xl border border-slate-600/50 backdrop-blur-sm shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-semibold text-slate-200">{data.device}</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-xl font-bold text-white">{data.value}</span>
                <span className={`text-xs px-3 py-1 rounded-full font-medium ${data.trend === 'up' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'}`}>
                  {data.comparison}
                </span>
              </div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-3">
              {renderChart(data.chart)}
            </div>
          </div>
        );

      case 'top_devices':
        return (
          <div className="mt-3 p-4 bg-slate-700/50 rounded-lg border border-slate-600">
            <div className="space-y-3">
              {data.devices.map((device, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    <span className="text-sm text-slate-300">{device.name}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-20 bg-slate-600 rounded-full h-2">
                      <div 
                        className="bg-blue-400 h-2 rounded-full" 
                        style={{ width: `${device.percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-white w-16 text-right">{device.usage}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'weekly_usage':
        return (
          <div className="mt-3 p-4 bg-slate-700/50 rounded-lg border border-slate-600">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-medium text-slate-300">7-Day Trend</span>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-white">{data.total}</div>
                <div className="text-xs text-slate-400">Avg: {data.average}</div>
              </div>
            </div>
            {renderChart(data.chart)}
          </div>
        );

      case 'total_consumption':
        return (
          <div className="mt-3 p-4 bg-slate-700/50 rounded-lg border border-slate-600">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-2xl font-bold text-white">{data.value}</div>
                <div className="text-sm text-slate-400">Total Today</div>
                <div className="text-xs text-orange-400 mt-1">{data.comparison}</div>
              </div>
              <div>
                <div className="text-xl font-bold text-green-400">{data.cost}</div>
                <div className="text-sm text-slate-400">Estimated Cost</div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <div className="flex-shrink-0 bg-slate-800/90 backdrop-blur-sm border-b border-slate-700/50 px-6 py-4 shadow-xl">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          {/* Left side - Status indicator */}
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-slate-400 font-medium">Online</span>
            </div>
          </div>

          {/* Center - Logo and Title */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 via-purple-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                <Brain className="w-7 h-7 text-white" />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                  <Sparkles className="w-2 h-2 text-white" />
                </div>
              </div>
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-blue-300 bg-clip-text text-transparent font-display">
                EnergyMind AI
              </h1>
              <p className="text-sm text-slate-400 font-medium tracking-wide font-text">
                Smart Energy Intelligence
              </p>
            </div>
          </div>

          {/* Right side - User Profile */}
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <div className="text-sm font-medium text-slate-300">John Doe</div>
              <div className="text-xs text-slate-500">Premium Plan</div>
            </div>
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg ring-2 ring-slate-700 hover:ring-blue-500 transition-all cursor-pointer">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-slate-800"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Banner - TODO: Uncomment when adding backend integration */}
      {/* {error && (
        <div className="flex-shrink-0 bg-red-500/20 border-b border-red-500/50 px-6 py-2">
          <div className="max-w-7xl mx-auto">
            <p className="text-sm text-red-300">{error}</p>
          </div>
        </div>
      )} */}

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-5xl mx-auto space-y-8">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-4xl ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'} ${message.type === 'user' ? 'space-x-reverse space-x-4' : 'space-x-4'}`}>
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${
                  message.type === 'user' 
                    ? 'bg-gradient-to-br from-blue-500 to-blue-600 ring-2 ring-blue-400/30' 
                    : 'bg-gradient-to-br from-purple-600 to-indigo-700 ring-2 ring-purple-400/30'
                }`}>
                  {message.type === 'user' ? (
                    <Shield className="w-5 h-5 text-white" />
                  ) : (
                    <div className="relative">
                      <Brain className="w-5 h-5 text-white" />
                      <Sparkles className="w-2 h-2 text-blue-300 absolute -top-0.5 -right-0.5" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className={`p-5 rounded-2xl shadow-lg backdrop-blur-sm ${
                    message.type === 'user' 
                      ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white border border-blue-500/30' 
                      : 'bg-slate-800/80 border border-slate-600/50 text-slate-100'
                  }`}>
                    <p className="text-sm leading-relaxed font-medium">{message.text}</p>
                    {message.data && renderDataVisualization(message.data)}
                  </div>
                  <div className="flex items-center mt-3 space-x-2 text-xs text-slate-500">
                    <Clock className="w-3 h-3" />
                    <span>{formatTime(message.timestamp)}</span>
                    {message.type === 'user' && <span className="text-blue-400">• Delivered</span>}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="flex space-x-4">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-700 rounded-full flex items-center justify-center shadow-lg ring-2 ring-purple-400/30">
                  <div className="relative">
                    <Brain className="w-5 h-5 text-white" />
                    <Sparkles className="w-2 h-2 text-blue-300 absolute -top-0.5 -right-0.5" />
                  </div>
                </div>
                <div className="bg-slate-800/80 border border-slate-600/50 p-5 rounded-2xl shadow-lg backdrop-blur-sm">
                  <div className="flex space-x-2 items-center">
                    <Activity className="w-4 h-4 text-blue-400 animate-pulse" />
                    <span className="text-sm text-slate-300 font-medium">AI is thinking...</span>
                    <div className="flex space-x-1 ml-2">
                      <div className="w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full animate-pulse"></div>
                      <div className="w-2 h-2 bg-gradient-to-r from-purple-500 to-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Sample Questions */}
      {messages.length === 1 && (
        <div className="flex-shrink-0 px-6 pb-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-6">
              <p className="text-slate-400 mb-2 font-medium">Get started with these smart questions:</p>
              <div className="w-20 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mx-auto"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {sampleQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => handleSendMessage(question)}
                  disabled={isTyping}
                  className="group text-left p-4 bg-slate-800/60 hover:bg-slate-700/80 border border-slate-700/50 hover:border-blue-500/50 rounded-xl text-sm text-slate-300 transition-all duration-300 backdrop-blur-sm hover:shadow-lg hover:shadow-blue-500/10 hover:translate-y-[-2px] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Zap className="w-4 h-4 text-white" />
                    </div>
                    <span className="group-hover:text-blue-300 transition-colors font-medium">{question}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="flex-shrink-0 bg-slate-800/90 backdrop-blur-sm border-t border-slate-700/50 px-6 py-5 shadow-2xl">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-end space-x-4">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                  placeholder="Ask anything about your energy usage..."
                  className="w-full bg-slate-700/80 backdrop-blur-sm border border-slate-600/50 rounded-2xl px-6 py-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-300 text-sm font-medium shadow-lg"
                  disabled={isTyping}
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-xs text-slate-500">Ready</span>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputValue.trim() || isTyping}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed text-white p-4 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-blue-500/25 hover:scale-105 disabled:hover:scale-100"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;