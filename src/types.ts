export type AppStep = 'INPUT' | 'PROCESSING' | 'RESULTS';

export interface CompanyResult {
  id: string;
  originalName: string;
  name?: string;
  domain?: string;
  status: 'pending' | 'searching' | 'found' | 'not_found' | 'error';
  logoUrl?: string; // Original found logo
  proxiedLogoUrl?: string; // Proxied logo for canvas
  transparentLogoUrl?: string; // Logo after bg removal
  timestamp?: string; // e.g. "Oct 2024"
  resolution?: string; // e.g. "2048x2048"
  size?: string; // e.g. "245 KB"
  source?: string;
  isRemovingBg?: boolean;
}
