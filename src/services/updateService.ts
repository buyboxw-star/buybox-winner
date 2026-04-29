export interface UpdateInfo {
  version: string;
  downloadUrl: string;
  releaseNotes: string;
  forceUpdate: boolean;
}

export class UpdateService {
  private static readonly REPO_OWNER = 'buyboxw-star';
  private static readonly REPO_NAME = 'buybox-winner';
  private static readonly CURRENT_VERSION = '1.0.1';

  static async checkForUpdates(): Promise<UpdateInfo | null> {
    try {
      // GitHub API'den son release bilgisini al
      const response = await fetch(
        `https://api.github.com/repos/${this.REPO_OWNER}/${this.REPO_NAME}/releases/latest`
      );
      
      if (!response.ok) {
        console.error('GitHub API error:', response.status);
        return null;
      }

      const release = await response.json();
      const latestVersion = release.tag_name.replace('v', '');
      
      // Versiyon karşılaştırması
      if (this.isNewerVersion(latestVersion, this.CURRENT_VERSION)) {
        return {
          version: latestVersion,
          downloadUrl: release.assets[0]?.browser_download_url || '',
          releaseNotes: release.body || '',
          forceUpdate: this.isMajorVersionUpdate(this.CURRENT_VERSION, latestVersion)
        };
      }

      return null;
    } catch (error) {
      console.error('Update check failed:', error);
      return null;
    }
  }

  private static isNewerVersion(latest: string, current: string): boolean {
    const latestParts = latest.split('.').map(Number);
    const currentParts = current.split('.').map(Number);

    for (let i = 0; i < Math.max(latestParts.length, currentParts.length); i++) {
      const latestPart = latestParts[i] || 0;
      const currentPart = currentParts[i] || 0;

      if (latestPart > currentPart) return true;
      if (latestPart < currentPart) return false;
    }

    return false;
  }

  private static isMajorVersionUpdate(current: string, latest: string): boolean {
    const currentMajor = parseInt(current.split('.')[0]);
    const latestMajor = parseInt(latest.split('.')[0]);
    return latestMajor > currentMajor;
  }

  static getCurrentVersion(): string {
    return this.CURRENT_VERSION;
  }
}
