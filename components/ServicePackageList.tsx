
import React, { useState } from 'react';
import { Check, Crown, Zap, Package } from 'lucide-react';
import { ServicePackage } from '../types';

interface ServicePackageListProps {
    packages?: ServicePackage[];
    onPackageSelect?: (packageId: string) => void;
}

const ServicePackageList: React.FC<ServicePackageListProps> = ({ packages = [], onPackageSelect }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = () => {
      if (selectedId) {
          console.log(`Selected Package ID: ${selectedId}`);
          if (onPackageSelect) onPackageSelect(selectedId);
      }
  };

  if (packages.length === 0) {
      return (
          <div className="mt-8 pt-8 border-t border-gray-100">
             <div className="bg-slate-900 rounded-3xl p-8 shadow-xl border border-slate-800 text-center">
                 <Package className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                 <p className="text-slate-400">Bu uzman henüz hizmet paketlerini listelememiş.</p>
             </div>
          </div>
      );
  }

  return (
    <div className="mt-8 pt-8 border-t border-gray-100">
       <div className="bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xl border border-slate-800 relative overflow-hidden">
          {/* Background Gradients */}
          <div className="absolute top-[-50%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"></div>
          
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 relative z-10">
            <Package className="w-5 h-5 text-indigo-400" />
            Hizmet Paketleri
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
              {packages.map((pkg) => {
                  const isSelected = selectedId === pkg.id;
                  
                  return (
                      <div 
                        key={pkg.id}
                        onClick={() => setSelectedId(pkg.id)}
                        className={`
                            relative cursor-pointer rounded-2xl p-5 border transition-all duration-300 flex flex-col h-full
                            ${isSelected 
                                ? 'bg-indigo-600/20 border-indigo-500 shadow-lg shadow-indigo-900/40 translate-y-[-4px]' 
                                : 'bg-slate-900/50 backdrop-blur-md border-white/10 hover:bg-slate-800/60 hover:border-white/20'}
                        `}
                      >
                          {pkg.isPopular && (
                              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-bold uppercase tracking-wide px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
                                  <Crown className="w-3 h-3 fill-current" />
                                  Popüler
                              </div>
                          )}

                          <div className="mb-4 text-center">
                              <h4 className={`font-bold text-lg mb-1 ${isSelected ? 'text-white' : 'text-white'}`}>{pkg.title}</h4>
                              <div className="text-2xl font-black text-white">
                                  {pkg.price} <span className="text-sm font-medium text-slate-300">TL</span>
                              </div>
                              <p className="text-xs text-slate-300 mt-2 min-h-[40px]">{pkg.description}</p>
                          </div>

                          <div className="space-y-3 flex-1">
                              {pkg.features.map((feature, idx) => (
                                  <div key={idx} className="flex items-start gap-2 text-sm text-white">
                                      <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${isSelected ? 'text-indigo-400' : 'text-indigo-400'}`} />
                                      <span className="text-xs">{feature}</span>
                                  </div>
                              ))}
                          </div>

                          <div className={`mt-6 w-full py-2 rounded-xl text-xs font-bold uppercase text-center transition-colors ${isSelected ? 'bg-indigo-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}>
                              {isSelected ? 'Seçildi' : 'Paketi Seç'}
                          </div>
                      </div>
                  );
              })}
          </div>

          <div className="mt-8 relative z-10">
              <button
                onClick={handleSelect}
                disabled={!selectedId}
                className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-900/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                  <Zap className="w-5 h-5" />
                  {selectedId ? 'Seçimi Onayla ve Devam Et' : 'Lütfen Bir Paket Seçin'}
              </button>
          </div>
       </div>
    </div>
  );
};

export default ServicePackageList;
