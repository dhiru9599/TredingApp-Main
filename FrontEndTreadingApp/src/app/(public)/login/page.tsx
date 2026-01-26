'use client';

import AddLoginUserForm from '@/components/users/common-ui/profile/authForms/LoginUser/AddLoginUserForm';
import { selectIsAuthenticated } from '@/store/auth/AuthenticationSlice';
import { motion } from 'framer-motion';
import { TrendingUp, BarChart3, LineChart, Zap, DollarSign, Activity } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';

const LoginPage = () => {
  const features = [
    { icon: TrendingUp, text: 'Real-time Trading' },
    { icon: BarChart3, text: 'Advanced Analytics' },
    { icon: LineChart, text: 'Market Insights' },
  ];

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const router = useRouter();
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-black">
      {/* Epic Trading Animation Background */}
      <div className="absolute inset-0">
        {/* Vibrant Animated Candlesticks - MUCH MORE VISIBLE */}
        <div className="absolute inset-0 overflow-hidden opacity-80">
          {[...Array(18)].map((_, i) => {
            const isGreen = i % 2 === 0;
            const height = 80 + Math.random() * 150;
            const wickHeight = height + 40 + Math.random() * 60;
            return (
              <motion.div
                key={`candle-${i}`}
                className="absolute"
                style={{
                  left: `${(i * 5.5) + 1}%`,
                  bottom: '12%',
                  width: '6%',
                  filter: 'drop-shadow(0 0 20px currentColor)',
                }}
                initial={{ opacity: 0, y: 100 }}
                animate={{
                  opacity: [0.7, 1, 0.7],
                  y: [0, -50, 0],
                }}
                transition={{
                  duration: 2.5 + Math.random() * 1.5,
                  repeat: Infinity,
                  delay: i * 0.15,
                  ease: "easeInOut"
                }}
              >
                {/* Glowing Wick - BRIGHTER */}
                <div 
                  className={`absolute left-1/2 -translate-x-1/2 w-1.5 ${isGreen ? 'bg-emerald-300' : 'bg-red-300'}`}
                  style={{ 
                    height: `${wickHeight}px`, 
                    bottom: 0,
                    boxShadow: isGreen 
                      ? '0 0 25px rgba(52, 211, 153, 1), 0 0 50px rgba(52, 211, 153, 0.7), 0 0 75px rgba(52, 211, 153, 0.4)'
                      : '0 0 25px rgba(248, 113, 113, 1), 0 0 50px rgba(248, 113, 113, 0.7), 0 0 75px rgba(248, 113, 113, 0.4)'
                  }}
                />
                {/* Glowing Candle Body - BRIGHTER */}
                <div 
                  className={`absolute left-0 right-0 ${isGreen ? 'bg-emerald-400' : 'bg-red-400'} rounded-lg`}
                  style={{ 
                    height: `${height}px`, 
                    bottom: 0,
                    boxShadow: isGreen 
                      ? '0 0 30px rgba(16, 185, 129, 1), 0 0 60px rgba(16, 185, 129, 0.8), 0 0 90px rgba(16, 185, 129, 0.5), inset 0 0 30px rgba(255, 255, 255, 0.3)'
                      : '0 0 30px rgba(239, 68, 68, 1), 0 0 60px rgba(239, 68, 68, 0.8), 0 0 90px rgba(239, 68, 68, 0.5), inset 0 0 30px rgba(255, 255, 255, 0.3)'
                  }}
                />
              </motion.div>
            );
          })}
        </div>

        {/* Intense Price Lines with Glow - MORE VISIBLE */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(10)].map((_, i) => (
            <motion.div
              key={`line-${i}`}
              className="absolute h-1.5 w-full"
              style={{
                background: i % 2 === 0 
                  ? 'linear-gradient(90deg, transparent, rgba(16, 185, 129, 1), transparent)'
                  : 'linear-gradient(90deg, transparent, rgba(239, 68, 68, 1), transparent)',
                top: `${12 + i * 8}%`,
                boxShadow: i % 2 === 0
                  ? '0 0 30px rgba(16, 185, 129, 0.9), 0 0 60px rgba(16, 185, 129, 0.5)'
                  : '0 0 30px rgba(239, 68, 68, 0.9), 0 0 60px rgba(239, 68, 68, 0.5)',
              }}
              animate={{
                x: ['-100%', '100%'],
                opacity: [0.3, 1, 0.3],
              }}
              transition={{
                duration: 2.5 + i * 0.25,
                repeat: Infinity,
                delay: i * 0.25,
                ease: "linear"
              }}
            />
          ))}
        </div>

        {/* Large Floating Trading Arrows - SUPER VISIBLE */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(35)].map((_, i) => {
            const isUp = i % 2 === 0;
            return (
              <motion.div
                key={`arrow-${i}`}
                className={`absolute text-5xl font-bold ${isUp ? 'text-emerald-300' : 'text-red-300'}`}
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  filter: isUp 
                    ? 'drop-shadow(0 0 20px rgba(52, 211, 153, 1)) drop-shadow(0 0 40px rgba(52, 211, 153, 0.7))'
                    : 'drop-shadow(0 0 20px rgba(248, 113, 113, 1)) drop-shadow(0 0 40px rgba(248, 113, 113, 0.7))',
                }}
                animate={{
                  y: isUp ? [-140, 140] : [140, -140],
                  opacity: [0.3, 1, 0.3],
                  scale: [0.7, 1.4, 0.7],
                }}
                transition={{
                  duration: 2.2 + Math.random() * 1.8,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                  ease: "easeInOut"
                }}
              >
                {isUp ? '▲' : '▼'}
              </motion.div>
            );
          })}
        </div>

        {/* Prominent Price Numbers - MUCH BRIGHTER */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(25)].map((_, i) => {
            const price = (Math.random() * 10000).toFixed(2);
            const isPositive = Math.random() > 0.5;
            return (
              <motion.div
                key={`price-${i}`}
                className={`absolute font-mono text-xl font-bold ${isPositive ? 'text-emerald-200' : 'text-red-200'}`}
                style={{
                  left: `${Math.random() * 90}%`,
                  top: `${Math.random() * 90}%`,
                  textShadow: isPositive
                    ? '0 0 20px rgba(52, 211, 153, 1), 0 0 40px rgba(52, 211, 153, 0.8), 0 0 60px rgba(52, 211, 153, 0.5)'
                    : '0 0 20px rgba(248, 113, 113, 1), 0 0 40px rgba(248, 113, 113, 0.8), 0 0 60px rgba(248, 113, 113, 0.5)',
                }}
                animate={{
                  y: isPositive ? [0, -200] : [0, 200],
                  opacity: [0.3, 1, 0.3],
                }}
                transition={{
                  duration: 3 + Math.random() * 1.5,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                  ease: "linear"
                }}
              >
                {isPositive ? '+' : '-'}{price}
              </motion.div>
            );
          })}
        </div>

        {/* Glowing Particles - SUPER BRIGHT */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(45)].map((_, i) => (
            <motion.div
              key={`particle-${i}`}
              className="absolute rounded-full"
              style={{
                width: `${6 + Math.random() * 12}px`,
                height: `${6 + Math.random() * 12}px`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                background: i % 3 === 0 
                  ? 'rgba(52, 211, 153, 1)' 
                  : i % 3 === 1 
                  ? 'rgba(248, 113, 113, 1)'
                  : 'rgba(251, 191, 36, 1)',
                boxShadow: i % 3 === 0 
                  ? '0 0 30px rgba(52, 211, 153, 1), 0 0 60px rgba(52, 211, 153, 0.7)' 
                  : i % 3 === 1 
                  ? '0 0 30px rgba(248, 113, 113, 1), 0 0 60px rgba(248, 113, 113, 0.7)'
                  : '0 0 30px rgba(251, 191, 36, 1), 0 0 60px rgba(251, 191, 36, 0.7)',
              }}
              animate={{
                y: [0, -180, 0],
                x: [0, Math.random() * 120 - 60, 0],
                opacity: [0.4, 1, 0.4],
                scale: [0.6, 1.8, 0.6],
              }}
              transition={{
                duration: 3.5 + Math.random() * 2.5,
                repeat: Infinity,
                delay: Math.random() * 3,
                ease: "easeInOut"
              }}
            />
          ))}
        </div>

        {/* Trading Grid Pattern - MORE VISIBLE */}
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(16, 185, 129, 0.15) 2px, transparent 2px),
            linear-gradient(90deg, rgba(239, 68, 68, 0.15) 2px, transparent 2px)
          `,
          backgroundSize: '40px 40px'
        }} />

        {/* Dynamic Gradient Overlays - LESS DARK */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-black/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/40 via-transparent to-red-950/40" />
        <motion.div 
          className="absolute inset-0"
          animate={{
            background: [
              'radial-gradient(circle at 20% 50%, rgba(16, 185, 129, 0.25), transparent 50%)',
              'radial-gradient(circle at 80% 50%, rgba(239, 68, 68, 0.25), transparent 50%)',
              'radial-gradient(circle at 20% 50%, rgba(16, 185, 129, 0.25), transparent 50%)',
            ]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      <div className="relative z-10 min-h-screen w-full flex items-center justify-center px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-12 max-w-7xl w-full items-center">
          {/* Left side - Hero content */}
          <motion.div
            className="text-center lg:text-left space-y-8"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            <div className="space-y-6">
              <motion.div
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500/20 to-emerald-600/20 backdrop-blur-md rounded-full text-emerald-300 text-sm font-semibold border border-emerald-500/30 shadow-lg shadow-emerald-500/20"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                style={{
                  boxShadow: '0 0 30px rgba(16, 185, 129, 0.3), inset 0 0 20px rgba(16, 185, 129, 0.1)'
                }}
              >
                <Zap className="h-4 w-4" />
                Welcome to the Future of Trading
              </motion.div>

              <h1 className="text-5xl lg:text-7xl font-bold text-white leading-tight">
                Trade Smarter,
                <span className="bg-gradient-to-r from-emerald-400 via-green-400 to-teal-400 bg-clip-text text-transparent block" style={{
                  textShadow: '0 0 40px rgba(52, 211, 153, 0.3)'
                }}>
                  Profit Faster
                </span>
              </h1>

              <p className="text-xl text-gray-300 max-w-md mx-auto lg:mx-0 leading-relaxed">
                Access your trading dashboard and unlock the power of real-time market analytics, advanced charts, and intelligent trading signals.
              </p>
            </div>

            <div className="flex flex-wrap justify-center lg:justify-start gap-4">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white/5 backdrop-blur-md rounded-full text-white text-sm font-medium border border-white/10 hover:border-emerald-500/50 transition-all"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  style={{
                    boxShadow: '0 0 20px rgba(255, 255, 255, 0.05)'
                  }}
                >
                  <feature.icon className="h-4 w-4 text-emerald-400" />
                  {feature.text}
                </motion.div>
              ))}
            </div>

            {/* Trading Stats Section */}
            <motion.div
              className="grid grid-cols-3 gap-6 pt-8"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <div className="text-center p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border border-emerald-500/20 backdrop-blur-sm">
                <motion.div 
                  className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-green-400 bg-clip-text text-transparent"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  $2.5M+
                </motion.div>
                <div className="text-xs text-gray-400 mt-1">Daily Volume</div>
              </div>
              <div className="text-center p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 backdrop-blur-sm">
                <motion.div 
                  className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
                >
                  10K+
                </motion.div>
                <div className="text-xs text-gray-400 mt-1">Active Traders</div>
              </div>
              <div className="text-center p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-amber-600/5 border border-amber-500/20 backdrop-blur-sm">
                <motion.div 
                  className="text-3xl font-bold bg-gradient-to-r from-amber-400 to-yellow-400 bg-clip-text text-transparent"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.6 }}
                >
                  99.9%
                </motion.div>
                <div className="text-xs text-gray-400 mt-1">Uptime</div>
              </div>
            </motion.div>

            {/* Live Market Pulse */}
            <motion.div
              className="flex items-center gap-3 px-5 py-3 bg-gradient-to-r from-gray-900/80 to-gray-800/80 backdrop-blur-md rounded-xl border border-gray-700/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              <Activity className="h-5 w-5 text-emerald-400" />
              <div className="flex-1">
                <div className="text-xs text-gray-400">Market Status</div>
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <motion.span
                    className="w-2 h-2 bg-emerald-400 rounded-full"
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  Live & Active
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-gray-400">24h Change</div>
                <div className="text-sm font-bold text-emerald-400">+12.5%</div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right side - Login Form */}
          <motion.div
            className="w-full max-w-md mx-auto"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
          >
            <AddLoginUserForm />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
