import { ApiSettings, ProductData, BuyboxResponse } from '../types';
import axios from 'axios';

export class TrendyolService {
  private settings: ApiSettings;

  constructor(settings: ApiSettings) {
    this.settings = settings;
  }

  private get headers() {
    return {
      'sellerId': this.settings.sellerId,
      'apiKey': this.settings.apiKey,
      'apiSecret': this.settings.apiSecret
    };
  }

  async getBuyboxInfo(barcodes: string[]): Promise<BuyboxResponse[]> {
    if (barcodes.length === 0) return [];
    
    // Max 10 barcodes per request as per Trendyol docs
    const chunks = [];
    for (let i = 0; i < barcodes.length; i += 10) {
      chunks.push(barcodes.slice(i, i + 10));
    }

    const results: BuyboxResponse[] = [];

    for (const chunk of chunks) {
      try {
        const response = await axios.get('/api/trendyol/product-buybox-service/v1/buybox', {
          headers: this.headers,
          params: { barcodes: chunk.join(',') }
        });
        
        // Trendyol might return a different structure, adjusting based on common patterns
        // Usually it's a list of objects
        if (Array.isArray(response.data)) {
          results.push(...response.data);
        } else if (response.data && typeof response.data === 'object') {
          // Some APIs return them as values in an object
          results.push(...Object.values(response.data) as BuyboxResponse[]);
        }
      } catch (error) {
        console.error("Error fetching buybox info:", error);
      }
    }

    return results;
  }

  async updatePrice(barcode: string, quantity: number, salePrice: number, listPrice?: number): Promise<boolean> {
    try {
      const response = await axios.post(`/api/trendyol/inventory-prices-service/v1/suppliers/${this.settings.sellerId}/items/update-price-and-inventory`, {
        items: [
          {
            barcode,
            quantity,
            salePrice,
            listPrice: listPrice || salePrice
          }
        ]
      }, {
        headers: this.headers
      });
      return response.status === 200 || response.status === 202;
    } catch (error) {
      console.error("Error updating price:", error);
      return false;
    }
  }
}
