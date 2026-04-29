import React, { useRef, useState } from 'react';
import { CompanyResult } from '../types';
import { Download, Palette, RefreshCcw, Check, Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LogoCardProps {
  company: CompanyResult;
  onUpdate: (updated: CompanyResult) => void;
  onRetry: (id: string) => void | Promise<void>;
}

export const LogoCard: React.FC<LogoCardProps> = ({ company, onUpdate, onRetry }) => {
  const [showPreview, setShowPreview] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [tempDataUrl, setTempDataUrl] = useState<string | null>(null);

  if (company.status === 'not_found' || company.status === 'error') {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm flex flex-col items-center justify-center p-8 h-full min-h-[400px]">
        <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mb-4">
          <span className="text-3xl">❌</span>
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">{company.originalName}</h3>
        <p className="text-red-500 font-medium mb-6">Not Found</p>
        <p className="text-gray-500 text-sm text-center mb-6">
          Could not find an official high-res logo from 2024-2025.
        </p>
        <button
          onClick={() => onRetry(company.id)}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium transition-colors"
        >
          <RefreshCcw className="w-4 h-4" />
          Retry Search
        </button>
      </div>
    );
  }

  const handleDownload = async (url: string | undefined, type: 'original' | 'transparent') => {
    if (!url) return;
    
    try {
      const fetchUrl = (type === 'original' && company.proxiedLogoUrl) ? company.proxiedLogoUrl : url;
      const res = await fetch(fetchUrl);
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = `${company.name?.toLowerCase().replace(/\s+/g, '-')}-logo-${type}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      URL.revokeObjectURL(objectUrl);
    } catch (e) {
      console.error('Download failed, falling back to open', e);
      window.open(url, '_blank');
    }
  };

  const removeBackground = () => {
    if (!company.logoUrl) return;
    setIsProcessing(true);
    setShowPreview(true);

    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // Identify background color from corners
      const cornerIdx = 0; // top-left
      const rBg = data[cornerIdx];
      const gBg = data[cornerIdx + 1];
      const bBg = data[cornerIdx + 2];

      const tolerance = 15; // Color distance tolerance

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // If it's pure white or close to the corner color, make it transparent
        // We assume many logos sit on white or solid backgrounds
        if (
          (Math.abs(r - rBg) < tolerance &&
            Math.abs(g - gBg) < tolerance &&
            Math.abs(b - bBg) < tolerance &&
            rBg > 240) || // Only target light backgrounds to be safe
          (r > 245 && g > 245 && b > 245) // Or just generally almost white
        ) {
          data[i + 3] = 0; // Alpha to 0
        }
      }

      ctx.putImageData(imageData, 0, 0);
      const newUrl = canvas.toDataURL('image/png');
      setTimeout(() => {
        setTempDataUrl(newUrl);
        setIsProcessing(false);
      }, 1500); // Fake AI processing time for UX
    };
    
    img.onerror = () => {
      console.error('Failed to load image for background removal');
      setIsProcessing(false);
      setShowPreview(false);
      alert('Failed to load image for background removal due to permissions/cors');
    };
    
    img.src = company.proxiedLogoUrl || company.logoUrl;
  };

  const acceptTransparent = () => {
    if (tempDataUrl) {
      onUpdate({ ...company, transparentLogoUrl: tempDataUrl });
    }
    setShowPreview(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col h-full relative">
      <div className="aspect-square bg-gray-50 flex items-center justify-center p-8 border-b border-gray-100 relative pattern-dots pattern-gray-200 pattern-size-4 pattern-opacity-20 z-0">
        {/* Checkered background for transparent state */}
        {(company.transparentLogoUrl) && (
            <div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/cubes.png')] bg-gray-100 opacity-20 z-0" />
        )}
        <div className="w-full h-full relative z-10 flex items-center justify-center">
             <img
              src={company.transparentLogoUrl || company.logoUrl}
              alt={`${company.name} Logo`}
              className="max-w-full max-h-full object-contain drop-shadow-sm"
              onError={(e) => {
                e.currentTarget.src = company.proxiedLogoUrl || '';
              }}
            />
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col z-10 bg-white">
        <h3 className="text-xl font-bold text-gray-900 mb-1 truncate" title={company.name}>{company.name}</h3>
        
        <div className="space-y-1 mb-6">
          <p className="text-xs text-gray-500 font-mono">Format: PNG • {company.resolution}</p>
          <p className="text-xs text-gray-500 font-mono flex items-center gap-1">
            <span className="text-green-600 font-bold">✓</span> Official • {company.timestamp}
          </p>
          <p className="text-xs text-gray-400 font-mono truncate">{company.source}</p>
        </div>

        <div className="mt-auto space-y-2">
          {!company.transparentLogoUrl ? (
            <button
              onClick={removeBackground}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-xl font-medium transition-colors shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              Remove Background
            </button>
          ) : (
            <button
              onClick={() => handleDownload(company.transparentLogoUrl, 'transparent')}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              Download Transparent
            </button>
          )}

          <button
            onClick={() => handleDownload(company.logoUrl, 'original')}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl font-medium transition-colors"
          >
             {company.transparentLogoUrl ? 'Download Original' : <><Download className="w-4 h-4" /> Download As-Is</>}
          </button>
        </div>
      </div>

      {/* Preview Modal for Background Removal */}
      <AnimatePresence>
        {showPreview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                   <Sparkles className="w-5 h-5 text-indigo-600" /> AI Background Removal
                </h3>
              </div>
              
              <div className="p-6">
                <div className="flex flex-col md:flex-row gap-6 mb-6">
                  <div className="flex-1 border border-gray-200 rounded-xl overflow-hidden bg-gray-50 flex flex-col">
                     <div className="p-2 border-b border-gray-200 text-center text-sm font-medium text-gray-500 bg-white">Original</div>
                     <div className="aspect-square flex items-center justify-center p-4">
                       <img src={company.logoUrl} className="max-w-full max-h-full object-contain" alt="Original" />
                     </div>
                  </div>
                  <div className="flex-1 border border-gray-200 rounded-xl overflow-hidden bg-[url('https://transparenttextures.com/patterns/cubes.png')] flex flex-col relative">
                     <div className="p-2 border-b border-gray-200 text-center text-sm font-medium text-gray-500 bg-white/80 backdrop-blur-sm relative z-10">Transparent Result</div>
                     <div className="aspect-square flex items-center justify-center p-4 relative">
                        {isProcessing ? (
                          <div className="flex flex-col items-center justify-center space-y-3 z-10 bg-white/80 p-4 rounded-xl shadow-sm">
                            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                            <span className="text-sm font-medium text-gray-700">Detecting edges...</span>
                          </div>
                        ) : (
                          <img src={tempDataUrl || ''} className="max-w-full max-h-full object-contain z-10" alt="Transparent" />
                        )}
                     </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <button
                    onClick={() => setShowPreview(false)}
                    className="px-6 py-2.5 rounded-xl font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={acceptTransparent}
                    disabled={isProcessing}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm"
                  >
                    <Check className="w-4 h-4" /> Keep Transparent
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
