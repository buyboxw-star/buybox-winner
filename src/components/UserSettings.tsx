import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Settings, Save, Eye, EyeOff, Clock, User, Shield } from 'lucide-react';
import { cn } from '../lib/utils';
import { AuthService } from '../services/authService';
import { UserSettings } from '../types';

interface UserSettingsProps {
  onClose: () => void;
}

export default function UserSettingsComponent({ onClose }: UserSettingsProps) {
  const [settings, setSettings] = useState<UserSettings>({
    username: '',
    password: '',
    sessionTimeout: 30,
    isActive: true
  });
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const userSettings = await AuthService.getUserSettings();
      if (userSettings) {
        setSettings({
          username: userSettings.username,
          password: '', // Şifreyi gösterme
          sessionTimeout: userSettings.sessionTimeout,
          isActive: userSettings.isActive
        });
      }
    } catch (error) {
      console.error('Settings load error:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    // Şifre değiştirme kontrolü
    if (newPassword || confirmPassword) {
      if (newPassword !== confirmPassword) {
        setMessage('Yeni şifreler eşleşmiyor');
        setMessageType('error');
        setIsLoading(false);
        return;
      }

      if (newPassword.length < 4) {
        setMessage('Şifre en az 4 karakter olmalı');
        setMessageType('error');
        setIsLoading(false);
        return;
      }
    }

    try {
      const updateData: Partial<UserSettings> = {
        username: settings.username,
        sessionTimeout: settings.sessionTimeout,
        isActive: settings.isActive
      };

      if (newPassword) {
        updateData.password = newPassword;
      }

      const success = await AuthService.updateUserSettings(updateData);
      
      if (success) {
        setMessage('Ayarlar başarıyla güncellendi');
        setMessageType('success');
        setNewPassword('');
        setConfirmPassword('');
        
        // 2 saniye sonra kapat
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setMessage('Ayarlar güncellenirken hata oluştu');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Bir hata oluştu');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Kullanıcı Ayarları</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4" />
              Kullanıcı Adı
            </label>
            <input
              type="text"
              value={settings.username}
              onChange={(e) => setSettings({ ...settings, username: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Shield className="w-4 h-4" />
              Yeni Şifre (değiştirmek için)
            </label>
            <div className="relative">
              <input
                type={showPasswords ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Yeni şifre (boş bırakırsanız değişmez)"
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowPasswords(!showPasswords)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Shield className="w-4 h-4" />
              Şifre Tekrar
            </label>
            <input
              type={showPasswords ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Yeni şifre tekrar"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Clock className="w-4 h-4" />
              Oturum Zaman Aşımı (dakika)
            </label>
            <select
              value={settings.sessionTimeout}
              onChange={(e) => setSettings({ ...settings, sessionTimeout: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={15}>15 dakika</option>
              <option value={30}>30 dakika</option>
              <option value={60}>1 saat</option>
              <option value={120}>2 saat</option>
              <option value={240}>4 saat</option>
            </select>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="isActive"
              checked={settings.isActive}
              onChange={(e) => setSettings({ ...settings, isActive: e.target.checked })}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
              Hesap aktif
            </label>
          </div>

          {message && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={cn(
                "px-4 py-3 rounded-lg text-sm",
                messageType === 'success' 
                  ? "bg-green-50 border border-green-200 text-green-600"
                  : "bg-red-50 border border-red-200 text-red-600"
              )}
            >
              {message}
            </motion.div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className={cn(
                "flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors",
                "flex items-center justify-center gap-2",
                isLoading && "opacity-50 cursor-not-allowed"
              )}
            >
              <Save className="w-4 h-4" />
              {isLoading ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
