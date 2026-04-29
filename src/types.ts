export interface ApiSettings {
  sellerId: string;
  apiKey: string;
  apiSecret: string;
  storeName: string;
  optimizeProfitIfNoSellers: boolean;
  priceStep: number;
  onlyRunIfOtherSellersExist: boolean;
  enablePriceUpdates: boolean; // Yeni ayar: fiyat güncellemeleri aktif/pasif
  maxCycles: number; // Maksimum döngü sayısı (0 = sonsuz)
  autoLoopMode: boolean; // Otomatik döngü modu
  autoUpdateInterval: number; // Otomatik güncelleme aralığı (dakika)
}

export interface ProductData {
  barcode: string;
  // Dashboard display fields
  buyboxRank: number | null;
  currentPrice: number | null;
  buyboxPrice: number | null;
  hasOtherSellers: boolean;
  commissionRate: number; // Default commission
  minPrice: number;
  maxPrice: number;
  
  // Tiered commission fields (Excel 2)
  tier2UpperLimit?: number;
  tier3UpperLimit?: number;
  tier4UpperLimit?: number;
  tier2Commission?: number;
  tier3Commission?: number;
  tier4Commission?: number;

  // Plus commission fields (Excel 3)
  plusCommissionOffer?: number;
  basePriceForPlusCommission?: number;

  // Promotion
  isPromotional?: boolean;

  // Status and logs
  status: 'pending' | 'running' | 'success' | 'failed';
  lastLog?: string;
  updatedAt: number;
}

export interface BuyboxResponse {
  barcode: string;
  buyboxRank: number;
  buyboxPrice: number;
  otherSellersCount: number;
}

export interface UserSettings {
  username: string;
  password: string; // Hash'lenmiş şifre
  sessionTimeout: number; // Dakika cinsinden
  isActive: boolean;
}

export interface SessionState {
  isAuthenticated: boolean;
  user: UserSettings | null;
  lastActivity: number;
  timeoutId?: NodeJS.Timeout;
}

export enum OperationType {
  PRICE_UPDATE = 'PRICE_UPDATE',
  BUYBOX_CHECK = 'BUYBOX_CHECK',
}
