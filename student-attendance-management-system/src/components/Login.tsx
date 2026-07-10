/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, User, Eye, EyeOff, ClipboardCheck } from 'lucide-react';
import { Teacher } from '../types';

interface LoginProps {
  onLoginSuccess: (teacher: Teacher) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate authenticating teacher
    setTimeout(() => {
      // Normal school credentials
      if (
        (username.trim().toLowerCase() === 'teacher' && password === 'password') ||
        (username.trim().toLowerCase() === 'admin' && password === 'admin123')
      ) {
        onLoginSuccess({
          username: username.toLowerCase(),
          name: username.toLowerCase() === 'admin' ? 'Administrator' : 'Sarah Jenkins',
          role: username.toLowerCase() === 'admin' ? 'Admin' : 'Class Teacher',
        });
      } else {
        setError('Invalid username or password. Please try again.');
      }
      setIsLoading(false);
    }, 600);
  };

  const handleQuickFill = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setError('');
  };

  return (
    <div className="min-h-screen bg-natural-bg flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="sm:mx-auto sm:w-full sm:max-w-md"
      >
        <div className="flex justify-center">
          <div className="h-16 w-16 bg-natural-primary rounded-2xl flex items-center justify-center shadow-md">
            <ClipboardCheck className="h-8 w-8 text-white" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-serif italic text-natural-dark font-bold tracking-tight">
          ClassPoint Portal
        </h2>
        <p className="mt-2 text-center text-sm text-natural-secondary uppercase tracking-widest font-semibold">
          Attendance Management System
        </p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md"
      >
        <div className="bg-white py-8 px-4 shadow-xs border border-natural-border sm:rounded-2xl sm:px-10">
          {error && (
            <div className="mb-4 p-3 bg-natural-accent/10 border-l-4 border-natural-accent text-sm text-natural-accent rounded-r-md font-medium">
              {error}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleLogin} id="login-form">
            <div>
              <label htmlFor="username" className="block text-sm font-semibold text-natural-text">
                Username
              </label>
              <div className="mt-1.5 relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-natural-secondary" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-natural-border rounded-lg text-natural-dark placeholder-natural-secondary/60 focus:outline-hidden focus:ring-1 focus:ring-natural-primary focus:border-natural-primary sm:text-sm bg-natural-light-card"
                  placeholder="e.g. teacher"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-natural-text">
                Password
              </label>
              <div className="mt-1.5 relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-natural-secondary" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-10 py-2 border border-natural-border rounded-lg text-natural-dark placeholder-natural-secondary/60 focus:outline-hidden focus:ring-1 focus:ring-natural-primary focus:border-natural-primary sm:text-sm bg-natural-light-card"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  id="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-natural-secondary hover:text-natural-primary focus:outline-hidden"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div>
              <button
                type="submit"
                id="submit-login"
                disabled={isLoading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-xs text-sm font-bold text-white bg-natural-primary hover:bg-opacity-95 focus:outline-hidden focus:ring-1 focus:ring-offset-2 focus:ring-natural-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
              </button>
            </div>
          </form>

          <div className="mt-6 border-t border-natural-sep pt-6">
            <h4 className="text-[10px] font-bold text-natural-secondary uppercase tracking-widest mb-3">
              Quick Sandbox Logins
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                id="quick-login-teacher"
                onClick={() => handleQuickFill('teacher', 'password')}
                className="flex flex-col items-start p-2.5 border border-natural-border hover:border-natural-primary rounded-lg bg-natural-light-card hover:bg-natural-row-hover transition-colors text-left cursor-pointer"
              >
                <span className="text-xs font-bold text-natural-text">Teacher Account</span>
                <span className="text-[10px] text-natural-secondary font-mono mt-1">teacher / password</span>
              </button>
              <button
                type="button"
                id="quick-login-admin"
                onClick={() => handleQuickFill('admin', 'admin123')}
                className="flex flex-col items-start p-2.5 border border-natural-border hover:border-natural-primary rounded-lg bg-natural-light-card hover:bg-natural-row-hover transition-colors text-left cursor-pointer"
              >
                <span className="text-xs font-bold text-natural-text">Admin Account</span>
                <span className="text-[10px] text-natural-secondary font-mono mt-1">admin / admin123</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
