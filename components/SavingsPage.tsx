import React, { useState } from 'react';
import { ArrowLeft, Plus, Lock, Unlock, TrendingUp, Shield, Calendar, Target, ChevronRight, Wallet, Gift, Star } from 'lucide-react';
import { SavingsPot } from '../types';

interface SavingsPageProps {
  onBack: () => void;
}

const MOCK_POTS: SavingsPot[] = [
  {
    id: '1',
    title: 'Detty December Stash',
    targetAmount: 200000,
    currentAmount: 85000,
    interestRate: 15, // 15% High interest
    lockedUntil: Date.now() + 1000 * 60 * 60 * 24 * 180, // locked
    category: 'festive',
    color: 'bg-red-500',
    icon: '🎄'
  },
  {
    id: '2',
    title: 'Soup Bowl Fund',
    targetAmount: 50000,
    currentAmount: 12000,
    interestRate: 8,
    category: 'monthly',
    color: 'bg-orange-500',
    icon: '🥣'
  }
];

const SavingsPage: React.FC<SavingsPageProps> = ({ onBack }) => {
  const [pots, setPots] = useState<SavingsPot[]>(MOCK_POTS);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // New Pot State
  const [newPotName, setNewPotName] = useState('');
  const [newPotTarget, setNewPotTarget] = useState('');
  const [newPotType, setNewPotType] = useState<'flex' | 'locked'>('flex');

  const totalSaved = pots.reduce((acc, pot) => acc + pot.currentAmount, 0);
  const totalInterest = Math.floor(totalSaved * 0.12); // Simulated accrued interest

  const handleCreatePot = () => {
    if(!newPotName || !newPotTarget) return;

    const newPot: SavingsPot = {
      id: Date.now().toString(),
      title: newPotName,
      targetAmount: Number(newPotTarget),
      currentAmount: 0,
      interestRate: newPotType === 'locked' ? 15 : 8,
      category: newPotType === 'locked' ? 'bulk' : 'flex',
      lockedUntil: newPotType === 'locked' ? Date.now() + 86400000 * 30 : undefined,
      color: 'bg-green-600',
      icon: '💰'
    };

    setPots([...pots, newPot]);
    setShowCreateModal(false);
    setNewPotName('');
    setNewPotTarget('');
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-10 relative z-50 animate-slide-up">
      {/* Header */}
      <div className="bg-green-900 text-white p-6 rounded-b-3xl shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -mr-10 -mt-10"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-5 -mb-5"></div>
        
        <div className="relative z-10">
          <button onClick={onBack} className="mb-6 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
            <ArrowLeft size={20} />
          </button>
          
          <div className="flex justify-between items-end mb-2">
             <div>
                <p className="text-green-200 text-sm font-medium mb-1 flex items-center">
                   <Shield size={14} className="mr-1" /> Inflation Shield
                </p>
                <h1 className="text-4xl font-bold">₦{totalSaved.toLocaleString()}</h1>
             </div>
             <div className="text-right">
                <p className="text-xs text-green-300">Accrued Interest</p>
                <p className="text-xl font-bold text-green-300">+₦{totalInterest.toLocaleString()}</p>
             </div>
          </div>
          <div className="mt-6 flex space-x-3">
             <button onClick={() => setShowCreateModal(true)} className="flex-1 bg-white text-green-900 py-3 rounded-xl font-bold text-sm shadow-lg active:scale-95 transition-transform flex items-center justify-center">
               <Plus size={16} className="mr-2" /> New Pot
             </button>
             <button className="flex-1 bg-green-800 text-white border border-green-700 py-3 rounded-xl font-bold text-sm shadow-lg active:scale-95 transition-transform">
               Top Up All
             </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4 space-y-6 -mt-4 relative z-20">
        
        {/* Banner */}
        <div className="bg-gradient-to-r from-amber-100 to-orange-100 rounded-xl p-4 border border-orange-200 flex items-center justify-between shadow-sm">
           <div className="flex-1 pr-4">
             <h3 className="font-bold text-orange-900 text-sm mb-1">Beat Food Inflation! 📈</h3>
             <p className="text-xs text-orange-800 leading-relaxed">Save towards bulk purchases and lock funds for up to <span className="font-bold">15% P.A.</span> interest.</p>
           </div>
           <div className="bg-white p-2 rounded-full shadow-sm">
             <TrendingUp className="text-orange-500" size={24} />
           </div>
        </div>

        {/* Pots Grid */}
        <div>
          <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wide">Your Kitchen Pots</h3>
          <div className="grid gap-4">
            {pots.map((pot) => {
              const progress = Math.min((pot.currentAmount / pot.targetAmount) * 100, 100);
              const isLocked = pot.lockedUntil && pot.lockedUntil > Date.now();

              return (
                <div key={pot.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
                   <div className={`absolute top-0 left-0 w-1 h-full ${pot.color}`}></div>
                   <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center">
                         <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-xl mr-3 border border-gray-100">
                           {pot.icon}
                         </div>
                         <div>
                            <h4 className="font-bold text-gray-800 text-sm">{pot.title}</h4>
                            <p className="text-xs text-gray-500 flex items-center mt-0.5">
                               {isLocked ? <Lock size={10} className="mr-1" /> : <Unlock size={10} className="mr-1" />}
                               {pot.interestRate}% Interest
                            </p>
                         </div>
                      </div>
                      <div className="text-right">
                         <span className="font-bold text-gray-900 block">₦{pot.currentAmount.toLocaleString()}</span>
                         <span className="text-[10px] text-gray-400">Target: ₦{pot.targetAmount.toLocaleString()}</span>
                      </div>
                   </div>
                   
                   {/* Progress Bar */}
                   <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden mb-3">
                      <div 
                        className={`h-full ${pot.color} transition-all duration-1000 ease-out`} 
                        style={{ width: `${progress}%` }}
                      ></div>
                   </div>
                   
                   <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-500 font-medium">{progress.toFixed(0)}% Achieved</span>
                      <button className="text-green-600 font-bold hover:underline">Add Funds</button>
                   </div>
                </div>
              );
            })}
            
            {/* Create New Trigger Card */}
            <button 
              onClick={() => setShowCreateModal(true)}
              className="border-2 border-dashed border-gray-200 rounded-2xl p-6 flex flex-col items-center justify-center text-gray-400 hover:border-green-300 hover:text-green-600 hover:bg-green-50 transition-colors min-h-[140px]"
            >
               <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-2">
                 <Plus size={24} />
               </div>
               <span className="font-bold text-sm">Create New Pot</span>
               <span className="text-xs text-center mt-1">Save for Xmas, Birthday or Bulk</span>
            </button>

            {/* VIP Promo Card (Creative Writeup) */}
            <div className="col-span-1 bg-gradient-to-r from-purple-900 to-indigo-900 rounded-2xl p-5 relative overflow-hidden border border-purple-700 shadow-xl mt-2">
               {/* Decorative background circles */}
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10"></div>
               <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-500/20 rounded-full blur-xl -ml-5 -mb-5"></div>
               
               <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="bg-gradient-to-br from-yellow-300 to-amber-500 p-3 rounded-full shadow-lg shadow-amber-900/20 shrink-0">
                     <Gift size={24} className="text-purple-900" />
                  </div>
                  
                  <div className="flex-1">
                     <div className="flex items-center gap-2 mb-1">
                        <span className="bg-white/10 backdrop-blur text-yellow-300 text-[10px] font-bold px-2 py-0.5 rounded border border-yellow-500/30 uppercase tracking-wider flex items-center gap-1">
                           <Star size={10} fill="currentColor" /> Lagos Elite Club
                        </span>
                     </div>
                     <h3 className="text-white font-bold text-lg leading-tight mb-1">
                        Save ₦100k = Free Lunch Daily! 🥘
                     </h3>
                     <p className="text-indigo-200 text-xs leading-relaxed">
                        Hit the <span className="text-yellow-300 font-bold">₦100,000</span> target in a locked pot and unlock the <strong>Taste of Lagos Pass</strong>: Get a free Chef's Special lunch delivered to you every day for a week.
                     </p>
                  </div>
                  
                  <button 
                     onClick={() => {
                        setNewPotName('100k Challenge');
                        setNewPotTarget('100000');
                        setNewPotType('locked');
                        setShowCreateModal(true);
                     }}
                     className="bg-yellow-400 hover:bg-yellow-300 text-purple-900 text-xs font-bold px-4 py-3 rounded-xl shadow-lg active:scale-95 transition-all whitespace-nowrap self-end sm:self-center"
                  >
                     Start Challenge
                  </button>
               </div>
            </div>

          </div>
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowCreateModal(false)}></div>
           <div className="bg-white w-full max-w-sm rounded-3xl p-6 relative z-10 animate-slide-up">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Create Savings Pot</h2>
              
              <div className="space-y-4">
                 <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Pot Name</label>
                    <input 
                      type="text" 
                      value={newPotName}
                      onChange={(e) => setNewPotName(e.target.value)}
                      placeholder="e.g. Xmas Chicken Fund"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                 </div>
                 
                 <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Target Amount (₦)</label>
                    <input 
                      type="number" 
                      value={newPotTarget}
                      onChange={(e) => setNewPotTarget(e.target.value)}
                      placeholder="e.g. 100000"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                 </div>

                 <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Saving Type</label>
                    <div className="grid grid-cols-2 gap-3">
                       <button 
                         onClick={() => setNewPotType('flex')}
                         className={`p-3 rounded-xl border text-left transition-colors ${newPotType === 'flex' ? 'border-green-500 bg-green-50 ring-1 ring-green-500' : 'border-gray-200'}`}
                       >
                          <Wallet size={20} className="mb-2 text-green-600" />
                          <div className="font-bold text-sm text-gray-800">Flex</div>
                          <div className="text-[10px] text-gray-500">Withdraw anytime. 8% Interest.</div>
                       </button>
                       <button 
                         onClick={() => setNewPotType('locked')}
                         className={`p-3 rounded-xl border text-left transition-colors ${newPotType === 'locked' ? 'border-green-500 bg-green-50 ring-1 ring-green-500' : 'border-gray-200'}`}
                       >
                          <Lock size={20} className="mb-2 text-red-500" />
                          <div className="font-bold text-sm text-gray-800">Locked</div>
                          <div className="text-[10px] text-gray-500">Strict savings. 15% Interest.</div>
                       </button>
                    </div>
                 </div>

                 <button 
                   onClick={handleCreatePot}
                   disabled={!newPotName || !newPotTarget}
                   className="w-full bg-green-900 text-white py-3.5 rounded-xl font-bold mt-2 shadow-lg hover:bg-black disabled:opacity-50"
                 >
                   Create Pot
                 </button>
              </div>
           </div>
        </div>
      )}

    </div>
  );
};

export default SavingsPage;