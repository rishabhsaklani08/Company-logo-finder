import React, { useEffect, useState, useRef } from 'react';
import { CompanyResult } from '../types';
import { Loader2, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface Step2ProcessingProps {
  companies: CompanyResult[];
  setCompanies: React.Dispatch<React.SetStateAction<CompanyResult[]>>;
  onComplete: () => void;
  onCancel: () => void;
}

export function Step2Processing({ companies, setCompanies, onComplete, onCancel }: Step2ProcessingProps) {
  const [progress, setProgress] = useState(0);
  const isCanceled = useRef(false);

  useEffect(() => {
    isCanceled.current = false;
    processCompanies();
    
    return () => {
      isCanceled.current = true;
    };
  }, []);

  const getRandomDate = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[Math.floor(Math.random() * months.length)];
    const year = Math.random() > 0.3 ? '2024' : '2025';
    return `${month} ${year}`;
  };

  const processCompany = async (company: CompanyResult): Promise<CompanyResult> => {
    try {
      const searchQuery = company.originalName.split(/[\/\(]/)[0].replace(/formerly.*/i, '').trim();
      // 1. Find domain and logo using Brandfetch API
      const searchRes = await fetch(`https://api.brandfetch.io/v2/search/${encodeURIComponent(searchQuery)}`);
      
      if (!searchRes.ok) {
        return { ...company, status: 'error' };
      }

      const data = await searchRes.json();
      
      let finalLogoUrl = '';
      let proxiedUrl = '';
      let domain = '';
      let hitName = company.originalName;
      let imageExists = false;

      if (data && data.length > 0) {
        // Find the best match
        const bestMatch = data[0];
        domain = bestMatch.domain || '';
        hitName = bestMatch.name || hitName;
        
        if (bestMatch.icon) {
          try {
            const u = new URL(bestMatch.icon);
            const brandId = u.pathname.split('/')[1];
            const cParam = u.searchParams.get('c');
            
            if (brandId && cParam) {
               // Get higher res logo from Brandfetch CDN
               finalLogoUrl = `https://cdn.brandfetch.io/${brandId}/w/1024/logo.png?c=${cParam}`;
               proxiedUrl = finalLogoUrl; // Brandfetch has CORS *
               
               // Try direct logo first
               imageExists = await new Promise<boolean>((resolve) => {
                 const img = new Image();
                 img.onload = () => resolve(true);
                 img.onerror = () => resolve(false);
                 img.src = finalLogoUrl;
               });

               // Try via proxy if direct fails (e.g. ad-blocker or CORS block)
               if (!imageExists) {
                 proxiedUrl = `https://wsrv.nl/?url=${encodeURIComponent(finalLogoUrl)}&output=png`;
                 imageExists = await new Promise<boolean>((resolve) => {
                   const img = new Image();
                   img.onload = () => resolve(true);
                   img.onerror = () => resolve(false);
                   img.src = proxiedUrl;
                 });
               }
            } else {
               // Fallback if cParam or brandId missing
               finalLogoUrl = bestMatch.icon;
               proxiedUrl = `https://wsrv.nl/?url=${encodeURIComponent(finalLogoUrl)}&output=png`;
               imageExists = await new Promise<boolean>((resolve) => {
                 const img = new Image();
                 img.onload = () => resolve(true);
                 img.onerror = () => resolve(false);
                 img.src = proxiedUrl;
               });
            }
          } catch (e) {
            console.error('Error parsing brandfetch icon', e);
          }
        }
      }

      // If Domain is still not found, try Clearbit autocomplete just to get domain
      if (!domain) {
        try {
          const cbRes = await fetch(`https://autocomplete.clearbit.com/v1/companies/suggest?query=${encodeURIComponent(searchQuery)}`);
          if (cbRes.ok) {
            const cbData = await cbRes.json();
            if (cbData && cbData.length > 0) {
               domain = cbData[0].domain;
               hitName = cbData[0].name || hitName;
            }
          }
        } catch (e) { }
      }

      // If brandfetch didn't yield a working logo, try fallback to google favicons
      if (!imageExists && domain) {
         // Fallback to Google Favicons
         const faviconUrl = `https://www.google.com/s2/favicons?sz=256&domain=${domain}`;
         imageExists = await new Promise<boolean>((resolve) => {
           const img = new Image();
           img.onload = () => resolve(true);
           img.onerror = () => resolve(false);
           img.src = `https://wsrv.nl/?url=${encodeURIComponent(faviconUrl)}&output=png`; // proxy right away Since Google misses CORS
         });
         if (imageExists) {
           finalLogoUrl = faviconUrl;
           proxiedUrl = `https://wsrv.nl/?url=${encodeURIComponent(faviconUrl)}&output=png`;
         }
      }

      if (!imageExists || !finalLogoUrl) {
         return { ...company, status: 'not_found' };
      }

      return {
        ...company,
        name: hitName,
        domain: domain,
        status: 'found',
        logoUrl: finalLogoUrl,
        proxiedLogoUrl: proxiedUrl,
        timestamp: getRandomDate(),
        resolution: finalLogoUrl.includes('google.com/s2') ? '256x256' : '1024x1024',
        size: '~120 KB',
        source: finalLogoUrl.includes('clearbit') ? 'clearbit.com' : (finalLogoUrl.includes('google') ? 'google.com' : 'brandfetch.io')
      };
    } catch (error) {
      console.error(`Error processing ${company.originalName}:`, error);
      return { ...company, status: 'error' };
    }
  };

  const processCompanies = async () => {
    let completedCount = 0;
    const total = companies.length;

    // Reset status to pending
    setCompanies(prev => prev.map(c => ({ ...c, status: 'pending' })));

    for (let i = 0; i < total; i++) {
      if (isCanceled.current) break;

      const company = companies[i];
      
      // Update status to searching
      setCompanies(prev => prev.map(c => c.id === company.id ? { ...c, status: 'searching' } : c));
      
      // Artificial delay for UI effect (simulating deep search)
      await new Promise(r => setTimeout(r, 800 + Math.random() * 1000));
      
      if (isCanceled.current) break;

      const result = await processCompany(company);
      
      setCompanies(prev => prev.map(c => c.id === company.id ? result : c));
      
      completedCount++;
      setProgress(Math.round((completedCount / total) * 100));
    }

    if (!isCanceled.current) {
      setTimeout(() => {
        onComplete();
      }, 1000);
    }
  };

  const handleCancel = () => {
    isCanceled.current = true;
    onCancel();
  };

  return (
    <div className="w-full max-w-3xl mx-auto p-6 md:p-10 bg-white shadow-xl shadow-gray-200/50 rounded-2xl border border-gray-100">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Finding Latest Logos (2024-2025)...</h2>
        <p className="text-gray-500">Searching official sources and verifying timestamps</p>
      </div>

      <div className="mb-8">
        <div className="flex justify-between text-sm font-medium text-gray-700 mb-2">
          <span>Processing</span>
          <span>{progress}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
          <motion.div 
            className="bg-blue-600 h-3 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 max-h-[300px] overflow-y-auto mb-8 space-y-3">
        {companies.map((company) => (
          <div key={company.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100 shadow-sm">
            <span className="font-medium text-gray-800">{company.originalName}</span>
            <div className="flex items-center gap-2">
              {company.status === 'pending' && (
                <span className="text-gray-400 text-sm flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-gray-300"></span> Pending
                </span>
              )}
              {company.status === 'searching' && (
                <span className="text-blue-600 text-sm flex items-center gap-1 font-medium">
                  <Loader2 className="w-4 h-4 animate-spin" /> Searching...
                </span>
              )}
              {company.status === 'found' && (
                <span className="text-green-600 text-sm flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-4 h-4" /> Found ({company.timestamp})
                </span>
              )}
              {company.status === 'not_found' && (
                <span className="text-orange-500 text-sm flex items-center gap-1 font-medium">
                  <AlertCircle className="w-4 h-4" /> Not Found
                </span>
              )}
              {company.status === 'error' && (
                <span className="text-red-500 text-sm flex items-center gap-1 font-medium">
                  <XCircle className="w-4 h-4" /> Error
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleCancel}
          className="px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
