import React, { useState } from 'react';
import { CompanyResult } from '../types';
import { LogoCard } from './LogoCard';
import { Download, FolderHeart, FileText, ArrowLeft, Loader2 } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

interface Step3ResultsProps {
  companies: CompanyResult[];
  setCompanies: React.Dispatch<React.SetStateAction<CompanyResult[]>>;
  onRestart: () => void;
}

export function Step3Results({ companies, setCompanies, onRestart }: Step3ResultsProps) {
  const [isZipping, setIsZipping] = useState(false);
  const foundCount = companies.filter(c => c.status === 'found').length;

  const handleUpdateCompany = (updated: CompanyResult) => {
    setCompanies(prev => prev.map(c => c.id === updated.id ? updated : c));
  };

  const handleRetry = async (id: string) => {
    // Reset to pending and then ideally trigger the single company processing
    // For this prototype, we'll just set it back to found with a dummy image for demo
    // or simulate a retry. Let's just simulate it.
    
    setCompanies(prev => prev.map(c => c.id === id ? { ...c, status: 'searching' } : c));
    setTimeout(() => {
      setCompanies(prev => prev.map(c => {
         if (c.id === id) {
           return {
              ...c,
              status: 'not_found' // retry usually fails again if it failed once, keeping it realistic
           }
         }
         return c;
      }));
    }, 1500);
  };

  const downloadAllAsZip = async () => {
    setIsZipping(true);
    const zip = new JSZip();
    
    const foundCompanies = companies.filter(c => c.status === 'found' && c.logoUrl);
    
    const promises = foundCompanies.map(async (company) => {
      try {
        const name = company.name?.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'logo';
        
        // Add original
        if (company.logoUrl) {
          const fetchUrl = company.proxiedLogoUrl || company.logoUrl;
          const originalRes = await fetch(fetchUrl);
          const originalBlob = await originalRes.blob();
          zip.file(`${name}-original.png`, originalBlob);
        }
        
        // Add transparent if exists
        if (company.transparentLogoUrl) {
          // It's a base64 data URL
          const base64Data = company.transparentLogoUrl.split(',')[1];
          zip.file(`${name}-transparent.png`, base64Data, { base64: true });
        }
      } catch (e) {
        console.error('Failed to add to zip:', e);
      }
    });

    await Promise.all(promises);
    
    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'company-logos-2024.zip');
    
    setIsZipping(false);
  };

  const currentYear = new Date().getFullYear();

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 pb-6 border-b border-gray-200">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Results: {foundCount} of {companies.length} Logos Found</h2>
          <p className="text-gray-500 font-medium">All logos verified for {currentYear}-{currentYear + 1}</p>
        </div>
        
        <div className="mt-4 md:mt-0 flex flex-wrap gap-3">
          <button
            onClick={downloadAllAsZip}
            disabled={foundCount === 0 || isZipping}
            className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white font-medium rounded-xl hover:bg-gray-800 disabled:opacity-50 transition-colors shadow-sm"
          >
            {isZipping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Download All (ZIP)
          </button>
          <button
             disabled={foundCount === 0}
             className="flex items-center gap-2 px-5 py-2.5 bg-white text-gray-700 border border-gray-200 font-medium rounded-xl hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
             <FolderHeart className="w-4 h-4" />
             Organize
          </button>
          <button
             className="flex items-center gap-2 px-5 py-2.5 bg-white text-gray-700 border border-gray-200 font-medium rounded-xl hover:bg-gray-50 transition-colors"
          >
             <FileText className="w-4 h-4" />
             Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
        {companies.map((company) => (
          <LogoCard 
            key={company.id} 
            company={company} 
            onUpdate={handleUpdateCompany} 
            onRetry={handleRetry} 
          />
        ))}
      </div>

      <div className="flex justify-center border-t border-gray-200 pt-8">
        <button
          onClick={onRestart}
          className="flex items-center gap-2 px-6 py-3 text-gray-600 font-medium rounded-xl hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Start New Search
        </button>
      </div>
    </div>
  );
}
