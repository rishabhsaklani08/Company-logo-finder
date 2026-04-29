import React, { useState } from 'react';
import { AppStep, CompanyResult } from './types';
import { Step1Input } from './components/Step1Input';
import { Step2Processing } from './components/Step2Processing';
import { Step3Results } from './components/Step3Results';
import { Briefcase, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [step, setStep] = useState<AppStep>('INPUT');
  const [companies, setCompanies] = useState<CompanyResult[]>([]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans selection:bg-blue-200">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 text-blue-600">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Company Logo Finder</h1>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className={`h-2 w-8 rounded-full ${step === 'INPUT' ? 'bg-blue-600' : 'bg-gray-200'}`} />
              <div className={`h-2 w-8 rounded-full ${step === 'PROCESSING' ? 'bg-blue-600' : 'bg-gray-200'}`} />
              <div className={`h-2 w-8 rounded-full ${step === 'RESULTS' ? 'bg-blue-600' : 'bg-gray-200'}`} />
            </div>
          </div>

          <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <AnimatePresence mode="wait">
          {step === 'INPUT' && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <Step1Input 
                companies={companies} 
                setCompanies={setCompanies}
                onNext={() => setStep('PROCESSING')}
              />
            </motion.div>
          )}

          {step === 'PROCESSING' && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <Step2Processing 
                companies={companies}
                setCompanies={setCompanies}
                onComplete={() => setStep('RESULTS')}
                onCancel={() => setStep('INPUT')}
              />
            </motion.div>
          )}

          {step === 'RESULTS' && (
            <motion.div
               key="results"
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: 10 }}
               transition={{ duration: 0.4 }}
            >
               <Step3Results 
                  companies={companies}
                  setCompanies={setCompanies}
                  onRestart={() => {
                    setCompanies([]);
                    setStep('INPUT');
                  }}
               />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
