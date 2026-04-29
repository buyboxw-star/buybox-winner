import { UserSettings, SessionState } from '../types';
import { get, set, del } from 'idb-keyval';

const USER_SETTINGS_KEY = 'user_settings';
const SESSION_STATE_KEY = 'session_state';

// Basit hash fonksiyonu (gerçek uygulamada daha güvenli bir yöntem kullanın)
function hashPassword(password: string): string {
  return btoa(password + 'salt123'); // Basit encoding, gerçek uygulamada bcrypt/kullanın
}

function verifyPassword(password: string, hashedPassword: string): boolean {
  return hashPassword(password) === hashedPassword;
}

export class AuthService {
  private static sessionState: SessionState = {
    isAuthenticated: false,
    user: null,
    lastActivity: Date.now()
  };

  static async initializeAuth(): Promise<void> {
    try {
      const savedSession = await get<SessionState>(SESSION_STATE_KEY);
      if (savedSession && savedSession.isAuthenticated) {
        const now = Date.now();
        const timeoutMs = (savedSession.user?.sessionTimeout || 30) * 60 * 1000;
        
        if (now - savedSession.lastActivity < timeoutMs) {
          this.sessionState = savedSession;
          this.startSessionTimeout();
        } else {
          await this.logout();
        }
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
    }
  }

  static async login(username: string, password: string): Promise<boolean> {
    try {
      const userSettings = await get<UserSettings>(USER_SETTINGS_KEY);
      
      if (!userSettings) {
        // İlk kullanıcı oluştur
        const newUser: UserSettings = {
          username,
          password: hashPassword(password),
          sessionTimeout: 30, // 30 dakika
          isActive: true
        };
        
        await set(USER_SETTINGS_KEY, newUser);
        this.sessionState = {
          isAuthenticated: true,
          user: newUser,
          lastActivity: Date.now()
        };
        
        await this.saveSessionState();
        this.startSessionTimeout();
        return true;
      }

      if (userSettings.username === username && 
          userSettings.isActive && 
          verifyPassword(password, userSettings.password)) {
        this.sessionState = {
          isAuthenticated: true,
          user: userSettings,
          lastActivity: Date.now()
        };
        
        await this.saveSessionState();
        this.startSessionTimeout();
        return true;
      }

      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  }

  static async logout(): Promise<void> {
    if (this.sessionState.timeoutId) {
      clearTimeout(this.sessionState.timeoutId);
    }

    this.sessionState = {
      isAuthenticated: false,
      user: null,
      lastActivity: Date.now()
    };

    await del(SESSION_STATE_KEY);
  }

  static async updateUserSettings(settings: Partial<UserSettings>): Promise<boolean> {
    try {
      const currentSettings = await get<UserSettings>(USER_SETTINGS_KEY);
      if (currentSettings) {
        const updatedSettings = { ...currentSettings };
        
        if (settings.username) updatedSettings.username = settings.username;
        if (settings.password) updatedSettings.password = hashPassword(settings.password);
        if (settings.sessionTimeout) updatedSettings.sessionTimeout = settings.sessionTimeout;
        if (settings.isActive !== undefined) updatedSettings.isActive = settings.isActive;

        await set(USER_SETTINGS_KEY, updatedSettings);
        
        // Aktif oturum varsa güncelle
        if (this.sessionState.isAuthenticated) {
          this.sessionState.user = updatedSettings;
          await this.saveSessionState();
          this.startSessionTimeout();
        }
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Update user settings error:', error);
      return false;
    }
  }

  static updateActivity(): void {
    this.sessionState.lastActivity = Date.now();
    this.startSessionTimeout();
  }

  private static startSessionTimeout(): void {
    if (this.sessionState.timeoutId) {
      clearTimeout(this.sessionState.timeoutId);
    }

    const timeoutMs = (this.sessionState.user?.sessionTimeout || 30) * 60 * 1000;
    
    this.sessionState.timeoutId = setTimeout(async () => {
      await this.logout();
      window.location.reload(); // Sayfayı yenile
    }, timeoutMs);
  }

  private static async saveSessionState(): Promise<void> {
    await set(SESSION_STATE_KEY, this.sessionState);
  }

  static getSessionState(): SessionState {
    return { ...this.sessionState };
  }

  static isAuthenticated(): boolean {
    return this.sessionState.isAuthenticated;
  }

  static getCurrentUser(): UserSettings | null {
    return this.sessionState.user;
  }

  static async getUserSettings(): Promise<UserSettings | null> {
    try {
      return await get<UserSettings>(USER_SETTINGS_KEY);
    } catch (error) {
      console.error('Get user settings error:', error);
      return null;
    }
  }
}
