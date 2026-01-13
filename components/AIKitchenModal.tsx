import React, { useState } from 'react';
import { X, Sparkles, ChefHat, Calendar, Users, ShoppingCart, ArrowRight, Loader } from 'lucide-react';
import { generateKitchenPlan, AIKitchenResponse } from '../services/geminiService';
import { MenuItem, ItemType } from '../types';

interface AIKitchenModalProps {
  onClose: () => void;
  addToCart: (item: MenuItem) => void;
}

const AIKitchenModal: React.FC<AIKitchenModalProps> = ({ onClose, addToCart }) => {
  const [mode, setMode] = useState<'recipe' | 'event' | 'timetable'>('recipe');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AIKitchenResponse | null>(null);

  const handleGenerate = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    setResult(null);
    
    // Add context to input based on mode for better prompting
    let fullQuery = input;
    if (mode === 'event' && !input.toLowerCase().includes('people')) {
        fullQuery += " (Please assume a reasonable guest count if not specified)";
    }

    const data = await generateKitchenPlan(mode, fullQuery);
    setResult(data);
    setIsLoading(false);
  };

  const handleSendToRunner = () => {
    if (!result) return;
    
    // Create a special custom menu item for the cart
    const runnerItem: MenuItem = {
      id: `ai-${Date.now()}`,
      name: `Market Run: ${result.title}`,
      description: `Ingredients: ${result.ingredients.map(i => `${i.quantity} ${i.name}`).join(', ')}.`,
      price: 5000, // Base service fee
      image: 'https://picsum.photos/400/300?grayscale', // Placeholder
      chefId: 'ai-assistant',
      chefName: 'AI Kitchen Assistant',
      type: ItemType.GROCERY,
      rating: 5.0,
      prepTime: 'ASAP'
    };

    addToCart(runnerItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh] animate-slide-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 text-white relative">
          <button onClick={onClose} className="absolute top-4 right-4 text-white/70 hover:text-white bg-white/10 rounded-full p-1">
            <X size={20} />
          </button>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-md border border-white/30">
               <Sparkles className="text-yellow-300" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold">LagosEats Intelligence</h2>
              <p className="text-xs text-purple-100">Your personal AI Chef & Event Planner</p>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="flex gap-2 mt-6">
            <button 
              onClick={() => { setMode('recipe'); setResult(null); }}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${mode === 'recipe' ? 'bg-white text-purple-700 shadow-lg' : 'bg-black/20 text-white hover:bg-black/30'}`}
            >
              <ChefHat size={14} /> Recipe
            </button>
            <button 
               onClick={() => { setMode('event'); setResult(null); }}
               className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${mode === 'event' ? 'bg-white text-purple-700 shadow-lg' : 'bg-black/20 text-white hover:bg-black/30'}`}
            >
              <Users size={14} /> Event
            </button>
            <button 
               onClick={() => { setMode('timetable'); setResult(null); }}
               className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${mode === 'timetable' ? 'bg-white text-purple-700 shadow-lg' : 'bg-black/20 text-white hover:bg-black/30'}`}
            >
              <Calendar size={14} /> Plan
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 flex-1 overflow-y-auto bg-gray-50">
          {!result && (
            <div className="space-y-4">
               <label className="block text-sm font-medium text-gray-700">
                 {mode === 'recipe' && "What do you want to cook today?"}
                 {mode === 'event' && "Describe your event (Type & Guests)"}
                 {mode === 'timetable' && "What are your meal preferences?"}
               </label>
               <div className="relative">
                 <textarea 
                   value={input}
                   onChange={(e) => setInput(e.target.value)}
                   className="w-full bg-white border border-gray-200 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-sm min-h-[100px]"
                   placeholder={
                     mode === 'recipe' ? "e.g. I want to make Egusi soup with goat meat but I don't eat crayfish..." :
                     mode === 'event' ? "e.g. Traditional wedding introduction for 50 guests, need finger foods and main dish..." :
                     "e.g. Create a low-carb meal plan for next week, no fish..."
                   }
                 />
                 <button 
                   onClick={handleGenerate}
                   disabled={!input.trim() || isLoading}
                   className="absolute bottom-3 right-3 bg-purple-600 text-white p-2 rounded-lg shadow-md hover:bg-purple-700 disabled:bg-gray-300 transition-colors"
                 >
                   {isLoading ? <Loader size={18} className="animate-spin" /> : <ArrowRight size={18} />}
                 </button>
               </div>
               
               {/* Suggestions */}
               <div className="flex flex-wrap gap-2 mt-2">
                  <span className="text-xs text-gray-400 font-bold uppercase mr-2">Try:</span>
                  {(mode === 'recipe' ? ["Afang Soup", "Jollof Spaghetti", "Yam Porridge"] :
                    mode === 'event' ? ["Birthday Party 20ppl", "Office Lunch 10ppl", "Naming Ceremony"] :
                    ["Weight Loss Plan", "Student Budget Week", "Vegetarian Nigerian"]
                  ).map(s => (
                    <button key={s} onClick={() => setInput(s)} className="text-xs bg-white border border-gray-200 px-2 py-1 rounded-md text-gray-600 hover:border-purple-300">
                      {s}
                    </button>
                  ))}
               </div>
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center">
                <h3 className="text-xl font-bold text-gray-800">{result.title}</h3>
                <p className="text-sm text-gray-500 mt-1">{result.summary}</p>
              </div>

              {/* Dynamic Content Based on Response */}
              {result.timeline && result.timeline.length > 0 && (
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                   <h4 className="font-bold text-gray-800 mb-3 text-xs uppercase tracking-wide">Schedule</h4>
                   <div className="space-y-2">
                     {result.timeline.map((t, i) => (
                       <div key={i} className="flex gap-3 text-sm border-b border-gray-50 last:border-0 pb-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0"></div>
                          <p className="text-gray-600">{t}</p>
                       </div>
                     ))}
                   </div>
                </div>
              )}

              {result.instructions && result.instructions.length > 0 && (
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                   <h4 className="font-bold text-gray-800 mb-3 text-xs uppercase tracking-wide">Instructions</h4>
                   <div className="space-y-3">
                     {result.instructions.map((step, i) => (
                       <div key={i} className="flex gap-3 text-sm">
                          <span className="font-bold text-purple-600 bg-purple-50 w-5 h-5 flex items-center justify-center rounded-full text-xs shrink-0">{i+1}</span>
                          <p className="text-gray-600">{step}</p>
                       </div>
                     ))}
                   </div>
                </div>
              )}

              {/* Shopping List Card */}
              <div className="bg-orange-50 border border-orange-100 rounded-xl p-4">
                 <div className="flex justify-between items-center mb-4">
                    <h4 className="font-bold text-gray-800 text-sm flex items-center">
                       <ShoppingCart size={16} className="mr-2 text-orange-500" />
                       Market Runner List
                    </h4>
                    <span className="text-xs font-bold text-orange-600 bg-white px-2 py-1 rounded-lg border border-orange-100">
                       Est. ~₦{result.totalEstimatedCost.toLocaleString()}
                    </span>
                 </div>
                 
                 <div className="bg-white rounded-lg p-3 space-y-2 mb-4 border border-orange-100/50">
                    {result.ingredients.map((ing, i) => (
                       <div key={i} className="flex justify-between text-sm items-center border-b border-gray-50 last:border-0 pb-1">
                          <span className="text-gray-700">{ing.name}</span>
                          <div className="text-right">
                             <span className="block font-bold text-gray-900 text-xs">{ing.quantity}</span>
                             <span className="block text-[10px] text-gray-400">~₦{ing.approxPriceNaira}</span>
                          </div>
                       </div>
                    ))}
                 </div>

                 <button 
                   onClick={handleSendToRunner}
                   className="w-full bg-gray-900 text-white py-3 rounded-xl font-bold text-sm shadow-lg hover:bg-black flex items-center justify-center gap-2"
                 >
                   Send List to Runner <ArrowRight size={16} />
                 </button>
                 <p className="text-[10px] text-center text-gray-500 mt-2">
                    Service fee of ₦5,000 applies. Food costs paid on delivery.
                 </p>
              </div>

              <button 
                onClick={() => { setResult(null); setInput(''); }}
                className="w-full text-purple-600 font-bold text-sm py-2"
              >
                Start Over
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIKitchenModal;