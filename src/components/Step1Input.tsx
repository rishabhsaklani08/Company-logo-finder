import React, { useState } from 'react';
import { FileUp, Plus, Trash2, Search, X, Copy } from 'lucide-react';
import { CompanyResult } from '../types';

interface Step1InputProps {
  companies: CompanyResult[];
  setCompanies: React.Dispatch<React.SetStateAction<CompanyResult[]>>;
  onNext: () => void;
}

export function Step1Input({ companies, setCompanies, onNext }: Step1InputProps) {
  const [inputText, setInputText] = useState('');

  const parseInput = (text: string) => {
    const names = text
      .split(/[\n,]+/)
      .map((n) => n.trim())
      .filter((n) => n.length > 0);

    const newCompanies = names.map((name) => ({
      id: crypto.randomUUID(),
      originalName: name,
      status: 'pending' as const,
    }));

    setCompanies((prev) => {
      // Avoid exact name duplicates
      const existingNames = new Set(prev.map(c => c.originalName.toLowerCase()));
      const uniqueNew = newCompanies.filter(c => !existingNames.has(c.originalName.toLowerCase()));
      return [...prev, ...uniqueNew];
    });
    
    setInputText('');
  };

  const handleAddManual = () => {
    if (inputText.trim()) {
      parseInput(inputText);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddManual();
    }
  };

  const removeCompany = (id: string) => {
    setCompanies((prev) => prev.filter((c) => c.id !== id));
  };

  const clearAll = () => {
    setCompanies([]);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 md:p-8 bg-white shadow-xl shadow-gray-200/50 rounded-2xl border border-gray-100">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Step 1: Enter Companies</h2>

      <div className="flex flex-col md:flex-row gap-6 mb-8">
        <div className="flex-1 space-y-4">
          <label className="block text-sm font-medium text-gray-700">
            Paste List or Type Names
          </label>
          <div className="relative">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. Apple, Microsoft, Google, Amazon&#10;One company per line or comma-separated"
              className="w-full min-h-[160px] p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-y text-gray-800 placeholder-gray-400"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleAddManual}
              disabled={!inputText.trim()}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Companies
            </button>
            <button
              id="file-upload-trigger"
              className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              onClick={() => document.getElementById('file-upload')?.click()}
            >
              <FileUp className="w-4 h-4" />
              Upload .txt
            </button>
            <input
              id="file-upload"
              type="file"
              accept=".txt,.csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = (e) => {
                    if (e.target?.result && typeof e.target.result === 'string') {
                      parseInput(e.target.result);
                    }
                  };
                  reader.readAsText(file);
                }
              }}
            />
          </div>
        </div>

        <div className="flex-1 bg-gray-50 rounded-xl p-5 border border-gray-200 flex flex-col h-[300px]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-700 flex items-center gap-2">
              Added Companies
              <span className="bg-blue-100 text-blue-700 py-0.5 px-2 rounded-full text-xs">
                {companies.length}
              </span>
            </h3>
            {companies.length > 0 && (
              <button
                onClick={clearAll}
                className="text-sm text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear All
              </button>
            )}
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
            {companies.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-3">
                <Copy className="w-8 h-8 opacity-50" />
                <p className="text-sm">No companies added yet</p>
              </div>
            ) : (
              companies.map((company) => (
                <div
                  key={company.id}
                  className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg shadow-sm group hover:border-blue-300 transition-colors"
                >
                  <span className="font-medium text-gray-700 truncate mr-3">
                    {company.originalName}
                  </span>
                  <button
                    onClick={() => removeCompany(company.id)}
                    className="text-gray-400 hover:text-red-500 p-1 rounded-md hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    aria-label="Remove company"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-gray-100 flex justify-end">
        <button
          onClick={onNext}
          disabled={companies.length === 0}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed transition-all shadow-md shadow-blue-600/20"
        >
          <Search className="w-5 h-5" />
          Find Logos
        </button>
      </div>
    </div>
  );
}
