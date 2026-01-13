import React, { useState, useEffect, useMemo, createContext, useContext } from 'react';
import { MOCK_MENU, MOCK_CHEFS, MOCK_SESSIONS, MOCK_ORDERS } from './constants';
import { MenuItem, OrderItem, User, UserRole, LiveSession, AppNotification, ItemType, Order } from './types';
import BottomNav from './components/BottomNav';
import DishCard from './components/DishCard';
import Toast from './components/Toast';
import ChefProfilePage from './components/ChefProfilePage';
import AIKitchenModal from './components/AIKitchenModal';
import SavingsPage from './components/SavingsPage';
import UploadModal from './components/UploadModal';
import { askChefAssistant, AIResponse } from './services/geminiService';
import { notificationService } from './services/notificationService';
import { FavoritesProvider, useFavorites } from './contexts/FavoritesContext';
import { MapPin, Search as SearchIcon, Play, Send, CheckCircle, Truck, ShoppingBag, X, MessageCircle, Heart, Share2, Flame, Bell, Settings, ChevronRight, ShoppingBasket, Users, Soup, ArrowRight, Loader, Sparkles, Wallet, Shield, Banknote, ExternalLink, ClipboardList, Calendar, ChevronDown, Video, UserPlus, LogIn, Mail, Lock } from 'lucide-react';

// --- Contexts ---
interface CartContextType {
  items: OrderItem[];
  addToCart: (item: MenuItem) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  cartTotal: number;
}
const CartContext = createContext<CartContextType | undefined>(undefined);

// --- Components (Inline for single file requirement simplicity in sub-files) ---

// Modal Component for Market Run
const MarketRunModal = ({ onClose, addToCart }: { onClose: () => void, addToCart: (item: MenuItem) => void }) => {
  const [list, setList] = useState('');
  const [market, setMarket] = useState('Mile 12');

  const handleSubmit = () => {
    // In a real app, this would process the specific text list
    // Here we add a generic service charge item to cart
    const serviceItem = MOCK_MENU.find(m => m.id === 's_run');
    if (serviceItem) {
      addToCart({
        ...serviceItem,
        description: `Market Run to ${market}: ${list.substring(0, 30)}...`
      });
      notificationService.dispatch('Request Received', 'A personal shopper has been assigned!', 'success');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center pointer-events-none">
      <div className="absolute inset-0 bg-black/50 pointer-events-auto" onClick={onClose}></div>
      <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl p-6 relative pointer-events-auto animate-slide-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X size={24} />
        </button>
        
        <div className="flex items-center mb-4">
          <div className="bg-orange-100 p-3 rounded-full mr-3">
            <ShoppingBasket className="text-orange-600" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Send a Runner</h2>
            <p className="text-sm text-gray-500">We shop, you relax.</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Market</label>
            <select 
              value={market} 
              onChange={(e) => setMarket(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="Mile 12">Mile 12 (Fresh Produce)</option>
              <option value="Oyingbo">Oyingbo (Bulk)</option>
              <option value="Shoprite">Shoprite / Supermarket</option>
              <option value="Idumota">Idumota (Dry Goods)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Shopping List</label>
            <textarea 
              value={list}
              onChange={(e) => setList(e.target.value)}
              placeholder="E.g., 5 tubers of yam, 1 paint bucket of garri, 2kg beef..."
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 min-h-[120px]"
            />
          </div>

          <div className="bg-blue-50 p-3 rounded-lg flex items-start">
             <InfoIcon size={16} className="text-blue-500 mt-0.5 mr-2 shrink-0" />
             <p className="text-xs text-blue-700">Base service fee is ₦5,000. Final cost depends on items purchased. You will pay for items upon delivery.</p>
          </div>

          <button 
            onClick={handleSubmit}
            disabled={!list.trim()}
            className={`w-full py-3.5 rounded-xl font-bold text-white shadow-lg transition-colors ${!list.trim() ? 'bg-gray-300' : 'bg-orange-600 hover:bg-orange-700'}`}
          >
            Request Runner
          </button>
        </div>
      </div>
    </div>
  );
};
function InfoIcon({size, className}: {size:number, className?:string}) { return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>; }

// --- Pages ---

// 1. Home Page
const HomePage = ({ addToCart, onChefClick, onOpenMarketRun, onSelectCategory, onOpenAI, sessions }: { addToCart: (item: MenuItem) => void; onChefClick: (id: string) => void; onOpenMarketRun: () => void; onSelectCategory: (cat: string) => void; onOpenAI: () => void; sessions: LiveSession[] }) => {
  return (
    <div className="pb-24 pt-16 px-4 space-y-6">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 bg-white z-40 px-4 py-3 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-green-100 p-2 rounded-full">
            <MapPin size={20} className="text-green-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Delivering to</p>
            <p className="text-sm font-bold text-gray-800">Victoria Island, Lagos</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
           <button 
             onClick={() => notificationService.requestPermission()} 
             className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-500 hover:text-green-600 hover:bg-green-50 transition-colors"
           >
             <Bell size={18} />
           </button>
           <div className="h-8 w-8 rounded-full bg-gray-200 overflow-hidden border border-gray-300">
             <img src="https://picsum.photos/100/100?random=user" alt="Profile" />
           </div>
        </div>
      </div>

      {/* Featured Banner */}
      <div className="bg-green-600 rounded-2xl p-6 text-white relative overflow-hidden shadow-lg mt-4">
        <div className="relative z-10 w-2/3">
          <h2 className="text-2xl font-bold mb-2">Taste of Lagos</h2>
          <p className="text-green-100 text-sm mb-4">Get 20% off your first order of Jollof Rice bundles.</p>
          <button className="bg-white text-green-700 px-4 py-2 rounded-full text-xs font-bold shadow-md hover:bg-gray-100">
            Order Now
          </button>
        </div>
        <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-yellow-400 rounded-full opacity-20"></div>
        <img 
          src="https://picsum.photos/200/200?random=food" 
          alt="Jollof" 
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-32 h-32 object-cover rounded-full border-4 border-white/20 shadow-xl"
        />
      </div>

      {/* Services Hub (New Creative Section) */}
      <section>
        <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wider text-gray-500">Services Hub</h3>
        <div className="grid grid-cols-3 gap-3">
          {/* AI Chef Card (New) */}
          <button 
             onClick={onOpenAI}
             className="bg-purple-50 hover:bg-purple-100 border border-purple-100 rounded-xl p-3 flex flex-col items-center text-center transition-colors group relative overflow-hidden"
          >
             <div className="absolute -right-3 -top-3 w-10 h-10 bg-purple-200 rounded-full opacity-30"></div>
             <div className="bg-white p-2 rounded-full shadow-sm mb-2 group-hover:scale-110 transition-transform relative z-10">
                <Sparkles size={20} className="text-purple-500" />
             </div>
             <span className="font-bold text-gray-800 text-xs relative z-10">AI Planner</span>
             <span className="text-[10px] text-gray-500 leading-tight mt-1 relative z-10">Events & Recipes</span>
          </button>

          {/* Market Run Card */}
          <button 
            onClick={onOpenMarketRun}
            className="bg-orange-50 hover:bg-orange-100 border border-orange-100 rounded-xl p-3 flex flex-col items-center text-center transition-colors group"
          >
            <div className="bg-white p-2 rounded-full shadow-sm mb-2 group-hover:scale-110 transition-transform">
               <ShoppingBasket size={20} className="text-orange-500" />
            </div>
            <span className="font-bold text-gray-800 text-xs">Market Run</span>
            <span className="text-[10px] text-gray-500 leading-tight mt-1">Send us to Mile 12</span>
          </button>

          {/* Soup Bowl Card */}
          <button 
             onClick={() => onSelectCategory('Soup')}
             className="bg-amber-50 hover:bg-amber-100 border border-amber-100 rounded-xl p-3 flex flex-col items-center text-center transition-colors group"
          >
            <div className="bg-white p-2 rounded-full shadow-sm mb-2 group-hover:scale-110 transition-transform">
               <Soup size={20} className="text-amber-500" />
            </div>
            <span className="font-bold text-gray-800 text-xs">Soup Bowl</span>
            <span className="text-[10px] text-gray-500 leading-tight mt-1">Weekly Liters</span>
          </button>
        </div>
      </section>

      {/* Live Now */}
      <section>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-gray-800 flex items-center">
            <span className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
            Live Cooking
          </h3>
          <span className="text-green-600 text-xs font-bold">View All</span>
        </div>
        <div className="flex space-x-4 overflow-x-auto no-scrollbar pb-2">
          {sessions.map(session => (
            <div 
              key={session.id} 
              onClick={() => onChefClick(session.chefId)}
              className="min-w-[220px] relative rounded-xl overflow-hidden aspect-video shadow-md cursor-pointer group"
            >
              <img src={session.thumbnail} alt={session.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
              
              <div className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded flex items-center">
                 LIVE
              </div>

              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="font-bold text-sm truncate">{session.title}</p>
                <div className="flex items-center text-xs text-gray-300 mt-1">
                  <div className="w-4 h-4 rounded-full bg-gray-500 mr-2 overflow-hidden">
                     <img src={MOCK_CHEFS.find(c => c.id === session.chefId)?.image || 'https://picsum.photos/100/100?random=user'} alt="Chef" />
                  </div>
                  {MOCK_CHEFS.find(c => c.id === session.chefId)?.name || 'Chef'}
                </div>
              </div>
              
              {/* Call to action overlay */}
              <div className="absolute bottom-3 right-3 bg-white/20 backdrop-blur rounded-full p-1.5 animate-pulse">
                <ArrowRight size={14} className="text-white" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Menu */}
      <section>
        <h3 className="font-bold text-gray-800 mb-3">Popular Near You</h3>
        <div className="grid grid-cols-2 gap-4">
          {MOCK_MENU.filter(i => i.type !== ItemType.BULK).map(item => (
            <DishCard key={item.id} item={item} onAdd={addToCart} onChefClick={onChefClick} />
          ))}
        </div>
      </section>
    </div>
  );
};

// 2. Search Page
const SearchPage = ({ addToCart, onChefClick, initialCategory }: { addToCart: (item: MenuItem) => void; onChefClick: (id: string) => void; initialCategory?: string }) => {
  const [query, setQuery] = useState(initialCategory || '');
  const { favoriteDishes, toggleFavoriteDish } = useFavorites();

  const filteredItems = useMemo(() => {
    if (!query) return MOCK_MENU;
    const lowerQuery = query.toLowerCase();
    
    // Custom filtering for "Soup" generic term which isn't an ItemType but in descriptions/names
    if (lowerQuery === 'soup') {
       return MOCK_MENU.filter(item => 
         item.name.toLowerCase().includes('soup') || 
         item.description.toLowerCase().includes('soup')
       );
    }
    
    // Filter by ItemType if query matches enum
    if (lowerQuery === 'bulk') {
        return MOCK_MENU.filter(item => item.type === ItemType.BULK);
    }

    return MOCK_MENU.filter(item => 
      item.name.toLowerCase().includes(lowerQuery) || 
      item.chefName.toLowerCase().includes(lowerQuery) ||
      item.type.toLowerCase().includes(lowerQuery)
    );
  }, [query]);

  return (
    <div className="pb-24 pt-4 px-4 h-full min-h-screen bg-gray-50">
      <div className="sticky top-0 bg-gray-50 pt-2 pb-4 z-10">
        <h1 className="text-2xl font-bold mb-4">Search</h1>
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search food, groceries, chefs..." 
            className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
               <X size={16} />
            </button>
          )}
        </div>
        
        {/* Quick Filters */}
        <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar">
           {['Bulk', 'Soup', 'Grocery', 'Rice'].map(tag => (
              <button 
                key={tag}
                onClick={() => setQuery(tag)}
                className={`px-3 py-1 rounded-full text-xs font-medium border ${query.toLowerCase() === tag.toLowerCase() ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-600 border-gray-200'}`}
              >
                {tag}
              </button>
           ))}
        </div>
      </div>
      
      <div className="space-y-4">
        {filteredItems.map(item => {
           const isFav = favoriteDishes.includes(item.id);
           return (
           <div key={item.id} className="bg-white p-3 rounded-xl flex shadow-sm border border-gray-100 relative">
             <img src={item.image} alt={item.name} className="w-24 h-24 rounded-lg object-cover bg-gray-200" />
             <div className="ml-3 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-gray-800 pr-6">{item.name}</h4>
                  <button onClick={() => onChefClick(item.chefId)} className="text-xs text-gray-500 hover:text-green-600 text-left">{item.chefName}</button>
                  {item.type === ItemType.BULK && <span className="inline-block mt-1 px-1.5 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold rounded">BULK PACK</span>}
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="font-bold text-green-700">₦{item.price.toLocaleString()}</span>
                  <button onClick={() => addToCart(item)} className="bg-green-100 text-green-700 p-1.5 rounded-lg active:scale-95 transition-transform">
                    <Plus size={16} />
                  </button>
                </div>
             </div>
             {/* Heart Button */}
             <button 
               onClick={() => toggleFavoriteDish(item.id)}
               className="absolute top-3 right-3 text-gray-300 hover:text-red-500 active:scale-90 transition-transform"
             >
               <Heart size={18} className={isFav ? 'fill-red-500 text-red-500' : ''} />
             </button>
           </div>
           );
        })}
        {filteredItems.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            <p>No results found for "{query}"</p>
          </div>
        )}
      </div>
    </div>
  );
};

// 3. Live Stream Components & Page

// Single Feed Item
interface LiveStreamItemProps {
  session: LiveSession;
  addToCart: (item: MenuItem) => void;
  onChefClick: (id: string) => void;
}

const LiveStreamItem: React.FC<LiveStreamItemProps> = ({ session, addToCart, onChefClick }) => {
  const [comments, setComments] = useState<any[]>([
    { id: 1, user: 'Tola', text: 'That looks delicious! 😋' },
    { id: 2, user: 'Emeka', text: 'How much pepper did you add?' },
  ]);
  const [input, setInput] = useState('');
  const [aiResponse, setAiResponse] = useState<AIResponse | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showTipModal, setShowTipModal] = useState(false);
  const { favoriteChefs, toggleFavoriteChef } = useFavorites();

  const item = MOCK_MENU.find(m => m.id === session.featuredItemId);
  const chef = MOCK_CHEFS.find(c => c.id === session.chefId);
  const isChefFav = favoriteChefs.includes(session.chefId);

  // Auto-scroll chat effect (simple simulation)
  useEffect(() => {
    const interval = setInterval(() => {
        if (Math.random() > 0.7) {
            const msgs = ["Yummy!", "Recipe please?", "Well done chef!", "Is it spicy?", "Looks good"];
            const users = ["Sola", "David", "Chioma", "Zainab", "Femi"];
            const newMsg = {
                id: Date.now(),
                user: users[Math.floor(Math.random() * users.length)],
                text: msgs[Math.floor(Math.random() * msgs.length)]
            };
            setComments(prev => [...prev.slice(-4), newMsg]);
        }
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleSend = () => {
    if (!input.trim()) return;
    const newComment = { id: Date.now(), user: 'You', text: input };
    setComments(prev => [...prev, newComment]);
    
    // Check if user is asking AI
    if (input.toLowerCase().startsWith('/ask')) {
      handleAskAi(input.replace('/ask', ''));
    }
    
    setInput('');
  };

  const handleAskAi = async (question: string) => {
    setIsAiLoading(true);
    const answer = await askChefAssistant(question, item?.name);
    setAiResponse(answer);
    setIsAiLoading(false);
  };

  const handleTip = (amount: number) => {
    setShowTipModal(false);
    notificationService.dispatch('Tip Sent! 💸', `You tipped ₦${amount.toLocaleString()} to ${chef?.name || 'the chef'}.`, 'success');
    setComments(prev => [...prev, { id: Date.now(), user: 'System', text: `You tipped ₦${amount.toLocaleString()}! 🎉` }]);
  };

  return (
    <div className="h-[100dvh] w-full relative snap-start shrink-0 bg-black overflow-hidden flex flex-col">
        {/* Video Placeholder */}
        <div className="absolute inset-0 z-0">
           <img src={session.thumbnail} alt={session.title} className="w-full h-full object-cover opacity-80" />
           {/* Gradient overlay - Enhanced for better text readability */}
           <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/90"></div>
        </div>

        {/* Overlay Content Container */}
        <div className="relative z-10 flex-1 flex flex-col justify-between p-4 pb-24">
            
            {/* Header */}
            <div className="flex items-center justify-between mt-16 px-2">
              <div className="flex items-center space-x-2 cursor-pointer" onClick={() => onChefClick(session.chefId)}>
                <div className="w-10 h-10 rounded-full border-2 border-red-500 overflow-hidden shadow-lg">
                   <img src={chef?.image || 'https://picsum.photos/100/100?random=user'} alt="Chef" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                     <h3 className="text-white font-bold text-sm shadow-black drop-shadow-md">{session.title}</h3>
                     <button 
                      onClick={(e) => { e.stopPropagation(); toggleFavoriteChef(session.chefId); }}
                      className={`p-1 rounded-full ${isChefFav ? 'bg-red-500/20 text-red-500' : 'text-white/50 hover:text-white'}`}
                     >
                       <Heart size={14} className={isChefFav ? 'fill-current' : ''} />
                     </button>
                  </div>
                  <p className="text-white/80 text-xs flex items-center">
                    <span className="w-2 h-2 bg-red-500 rounded-full mr-1 animate-pulse"></span>
                    {session.viewers.toLocaleString()} watching
                  </p>
                </div>
              </div>
            </div>

            {/* AI Helper Overlay */}
            {aiResponse && (
              <div className="bg-green-900/90 backdrop-blur-md p-4 rounded-xl border border-green-500/50 mb-4 animate-fade-in relative shadow-xl max-w-[85%]">
                 <button onClick={() => setAiResponse(null)} className="absolute top-2 right-2 text-green-200"><X size={14}/></button>
                 <div className="flex items-start gap-2">
                    <div className="bg-white p-1 rounded-full"><Flame size={14} className="text-green-600"/></div>
                    <div className="flex-1">
                      <h4 className="text-green-100 font-bold text-xs mb-1">Chef's Assistant AI</h4>
                      <p className="text-white text-xs leading-relaxed mb-2">{aiResponse.text}</p>
                      
                      {/* Map Links */}
                      {aiResponse.groundingLinks && aiResponse.groundingLinks.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {aiResponse.groundingLinks.map((link, idx) => (
                            <a 
                              key={idx}
                              href={link.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center bg-white/20 hover:bg-white/30 px-2 py-1 rounded text-[10px] text-white transition-colors"
                            >
                              <MapPin size={10} className="mr-1" />
                              {link.title}
                              <ExternalLink size={8} className="ml-1 opacity-50" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                 </div>
              </div>
            )}

            <div className="flex items-end justify-between gap-4">
                <div className="flex-1 space-y-4">
                    {/* Featured Product */}
                    {item && (
                      <div className="bg-white/90 backdrop-blur rounded-xl p-2.5 flex flex-col shadow-2xl animate-slide-up max-w-[280px]">
                         <div className="flex items-center border-b border-gray-200 pb-1.5 mb-1.5">
                             <Loader size={12} className="text-orange-500 animate-spin mr-1.5" />
                             <span className="text-[10px] font-bold text-gray-600 truncate">Cooking Now...</span>
                             <span className="ml-auto text-[9px] text-orange-600 font-bold bg-orange-100 px-1.5 py-0.5 rounded-full">15m left</span>
                         </div>
                         <div className="flex items-center">
                           <img src={item.image} className="w-12 h-12 rounded-lg object-cover" alt="Product" />
                           <div className="ml-2 flex-1 min-w-0">
                              <h4 className="font-bold text-gray-900 text-xs truncate">{item.name}</h4>
                              <p className="text-green-700 font-bold text-xs">₦{item.price.toLocaleString()}</p>
                           </div>
                           <button onClick={() => addToCart(item)} className="bg-green-600 text-white w-8 h-8 rounded-lg flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                             <Plus size={16} />
                           </button>
                         </div>
                      </div>
                    )}

                    {/* Chat Area */}
                    <div className="space-y-1.5 max-h-40 overflow-y-auto no-scrollbar mask-image-gradient">
                      {comments.map((c) => (
                        <div key={c.id} className="flex items-start space-x-2 animate-fade-in">
                           <span className="text-white/60 text-xs font-bold whitespace-nowrap drop-shadow-md">{c.user}:</span>
                           <span className="text-white text-xs shadow-black drop-shadow-md">{c.text}</span>
                        </div>
                      ))}
                    </div>

                    {/* Input */}
                    <div className="flex items-center space-x-2">
                      <input 
                        type="text" 
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        placeholder="Chat or /ask AI..."
                        className="flex-1 bg-black/40 border border-white/20 rounded-full px-4 py-2 text-white text-xs placeholder-white/60 focus:outline-none focus:border-green-500 backdrop-blur-md"
                      />
                      <button 
                        onClick={handleSend}
                        disabled={isAiLoading}
                        className={`p-2 rounded-full ${isAiLoading ? 'bg-gray-500' : 'bg-green-600'} text-white shadow-lg`}
                      >
                        <Send size={16} />
                      </button>
                    </div>
                </div>

                {/* Right Sidebar Actions */}
                <div className="flex flex-col space-y-4 items-center pb-2">
                   <div className="flex flex-col items-center">
                       <button 
                         onClick={() => setShowTipModal(true)}
                         className="p-3 bg-green-600 rounded-full text-white backdrop-blur shadow-xl hover:bg-green-500 active:scale-95 transition-transform mb-1"
                       >
                          <Banknote size={22} />
                       </button>
                       <span className="text-[10px] font-bold text-white shadow-black drop-shadow-md">Tip</span>
                   </div>

                   <div className="flex flex-col items-center">
                       <button className="p-3 bg-black/40 rounded-full text-white backdrop-blur hover:bg-red-500/20 active:scale-95 transition-transform mb-1">
                           <Heart className="text-white" size={22}/>
                       </button>
                       <span className="text-[10px] font-bold text-white shadow-black drop-shadow-md">Like</span>
                   </div>

                   <div className="flex flex-col items-center">
                       <button className="p-3 bg-black/40 rounded-full text-white backdrop-blur active:scale-95 transition-transform mb-1">
                           <Share2 size={22}/>
                       </button>
                       <span className="text-[10px] font-bold text-white shadow-black drop-shadow-md">Share</span>
                   </div>
                </div>
            </div>
        </div>

        {/* Tip Modal */}
        {showTipModal && (
         <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in px-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-xs text-center shadow-2xl relative">
               <button onClick={() => setShowTipModal(false)} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"><X size={20}/></button>
               <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Banknote size={24} />
               </div>
               <h3 className="font-bold text-gray-800 text-lg mb-1">Tip {chef?.name || 'Chef'} 👨‍🍳</h3>
               <p className="text-xs text-gray-500 mb-4">Support their amazing cooking!</p>
               
               <div className="grid grid-cols-2 gap-3 mb-2">
                  {[500, 1000, 2000, 5000].map(amt => (
                    <button 
                      key={amt}
                      onClick={() => handleTip(amt)}
                      className="py-3 px-3 bg-green-50 text-green-700 font-bold rounded-xl border border-green-100 hover:bg-green-100 active:scale-95 transition-transform"
                    >
                      ₦{amt.toLocaleString()}
                    </button>
                  ))}
               </div>
               <p className="text-[10px] text-gray-400 mt-2">100% of tips go to the chef.</p>
            </div>
         </div>
       )}
    </div>
  );
};

const LivePage = ({ addToCart, onChefClick, sessions }: { addToCart: (item: MenuItem) => void; onChefClick: (id: string) => void; sessions: LiveSession[] }) => {
  const [feedType, setFeedType] = useState<'foryou' | 'following'>('foryou');

  return (
    <div className="h-screen w-full bg-black relative">
       {/* Top Submenu - Fixed Over Video */}
       <div className="absolute top-12 left-0 right-0 z-50 flex justify-center items-center pointer-events-none">
          <div className="pointer-events-auto flex space-x-4 bg-black/30 backdrop-blur-md px-6 py-2 rounded-full border border-white/10 shadow-lg">
             <button 
                onClick={() => setFeedType('following')} 
                className={`text-sm font-bold transition-all duration-300 ${feedType === 'following' ? 'text-white scale-105' : 'text-white/60 hover:text-white/90 scale-100'}`}
             >
                Following
             </button>
             <div className="w-[1px] h-4 bg-white/20 self-center"></div>
             <button 
                onClick={() => setFeedType('foryou')} 
                className={`text-sm font-bold transition-all duration-300 ${feedType === 'foryou' ? 'text-white scale-105' : 'text-white/60 hover:text-white/90 scale-100'}`}
             >
                For You
             </button>
          </div>
       </div>

       <div className="h-full overflow-y-scroll snap-y snap-mandatory no-scrollbar">
          {sessions.map(session => (
            <LiveStreamItem 
               key={session.id} 
               session={session} 
               addToCart={addToCart} 
               onChefClick={onChefClick} 
            />
          ))}
          {/* Spacer to allow scrolling past last item slightly if needed, though snap usually handles it */}
       </div>
    </div>
  );
};

// 4. Cart Page
const CartPage = ({ 
  cart, 
  removeFromCart, 
  total,
  onCheckout 
}: { 
  cart: OrderItem[]; 
  removeFromCart: (id: string) => void; 
  total: number;
  onCheckout: () => void;
}) => {
  return (
    <div className="pb-24 pt-16 px-4 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Your Basket</h1>
      
      {cart.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
          <ShoppingBag size={48} className="mb-4 opacity-50" />
          <p>Your basket is empty.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {cart.map(item => (
            <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm flex items-center justify-between border border-gray-100">
              <div className="flex items-center">
                 <div className="bg-green-50 text-green-700 font-bold w-8 h-8 rounded flex items-center justify-center text-sm mr-4">
                   {item.quantity}x
                 </div>
                 <div>
                   <h4 className="font-bold text-gray-800 text-sm">{item.name}</h4>
                   <p className="text-xs text-gray-500 line-clamp-1">{item.description || `₦${item.price.toLocaleString()}`}</p>
                 </div>
              </div>
              <div className="flex items-center space-x-4">
                 <span className="font-bold text-gray-800 text-sm">₦{(item.price * item.quantity).toLocaleString()}</span>
                 <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500">
                   <X size={18} />
                 </button>
              </div>
            </div>
          ))}
          
          <div className="border-t border-gray-200 pt-4 mt-8">
            <div className="flex justify-between mb-2 text-sm text-gray-600">
              <span>Subtotal</span>
              <span>₦{total.toLocaleString()}</span>
            </div>
            <div className="flex justify-between mb-4 text-sm text-gray-600">
              <span>Delivery Fee</span>
              <span>₦1,500</span>
            </div>
            <div className="flex justify-between mb-6 text-xl font-bold text-gray-800">
              <span>Total</span>
              <span>₦{(total + 1500).toLocaleString()}</span>
            </div>
            
            <button 
              onClick={onCheckout}
              className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-green-700 transition-colors flex items-center justify-center"
            >
              Pay with Paystack <CheckCircle size={20} className="ml-2" />
            </button>
            <p className="text-center text-xs text-gray-400 mt-3 flex items-center justify-center">
              <span className="mr-1">🔒</span> Secured by Paystack
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// 5. Order Tracking / Success Page
const TrackingPage = ({ onHome }: { onHome: () => void }) => {
  return (
    <div className="h-screen w-full relative bg-gray-100 flex flex-col">
       {/* Fake Map Background */}
       <div className="absolute inset-0 z-0 bg-blue-50 opacity-50 flex items-center justify-center overflow-hidden">
          <div className="w-full h-full relative">
             {/* Simple visual representation of a map */}
             <div className="absolute top-1/2 left-1/2 w-[500px] h-[500px] border-[40px] border-gray-200 rounded-full opacity-20 transform -translate-x-1/2 -translate-y-1/2"></div>
             <div className="absolute top-1/4 left-1/4 w-full h-2 bg-gray-300 transform rotate-45"></div>
             <div className="absolute top-3/4 left-1/3 w-full h-2 bg-gray-300 transform -rotate-12"></div>
             
             {/* Map Pins */}
             <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
                <div className="relative">
                  <div className="w-16 h-16 bg-green-500/20 rounded-full animate-ping absolute inset-0"></div>
                  <div className="w-12 h-12 bg-white rounded-full shadow-xl flex items-center justify-center border-4 border-white relative z-20">
                    <Truck className="text-green-600" size={24} />
                  </div>
                </div>
             </div>
             
             <div className="absolute bottom-1/3 left-1/2 transform -translate-x-1/2 z-10">
                <MapPin className="text-red-500 drop-shadow-md" size={40} fill="currentColor" />
             </div>
          </div>
       </div>

       {/* Status Card */}
       <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-6 shadow-[0_-5px_20px_rgba(0,0,0,0.1)] z-20 animate-slide-up">
          <div className="w-12 h-1 bg-gray-200 rounded-full mx-auto mb-6"></div>
          
          <div className="flex items-center justify-between mb-6">
             <div>
               <h2 className="text-xl font-bold text-gray-800">Order on the way!</h2>
               <p className="text-sm text-gray-500">Arriving in 12-15 mins</p>
             </div>
             <div className="text-right">
               <span className="text-xs bg-green-100 text-green-700 font-bold px-2 py-1 rounded">ON TIME</span>
             </div>
          </div>
          
          {/* Driver */}
          <div className="flex items-center bg-gray-50 p-4 rounded-xl border border-gray-100 mb-6">
             <div className="w-12 h-12 rounded-full bg-gray-300 overflow-hidden mr-3">
               <img src="https://picsum.photos/100/100?random=driver" alt="Driver" />
             </div>
             <div className="flex-1">
               <h4 className="font-bold text-sm">Musa Ibrahim</h4>
               <p className="text-xs text-gray-500">Toyota Corolla • LAG-492-XY</p>
             </div>
             <div className="flex space-x-2">
               <button className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-green-600 shadow-sm">
                 <MessageCircle size={18} />
               </button>
             </div>
          </div>

          <button 
            onClick={onHome}
            className="w-full bg-gray-900 text-white py-3 rounded-xl font-bold"
          >
            Back to Home
          </button>
       </div>
    </div>
  );
};

// 6. Login Page
const AuthPage = ({ onLogin }: { onLogin: (name: string) => void }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
     if (!email || !password || (isSignUp && !name)) return;
     
     setLoading(true);
     setTimeout(() => {
        onLogin(name || 'Foodie');
     }, 1000);
  };

  return (
    <div className="h-screen bg-green-600 flex flex-col items-center justify-center p-6 text-white relative overflow-hidden">
       {/* Background Decor */}
       <div className="absolute top-0 right-0 w-64 h-64 bg-green-500 rounded-full blur-3xl -mr-12 -mt-12 opacity-50"></div>
       <div className="absolute bottom-0 left-0 w-64 h-64 bg-green-800 rounded-full blur-3xl -ml-12 -mb-12 opacity-50"></div>

       <div className="relative z-10 w-full max-w-sm flex flex-col items-center">
         <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-xl transform -rotate-6">
            <Flame size={48} className="text-green-600" />
         </div>
         <h1 className="text-3xl font-bold mb-2 text-center">LagosEats</h1>
         <p className="text-green-100 text-center mb-8 max-w-xs">
           {isSignUp ? 'Join the community of food lovers.' : 'Welcome back, Chef!'}
         </p>
         
         <div className="w-full space-y-4 bg-white/10 backdrop-blur-lg p-6 rounded-2xl border border-white/20 shadow-2xl">
           {isSignUp && (
             <div className="space-y-1">
                <label className="text-xs font-bold text-green-100 ml-1 uppercase">Full Name</label>
                <div className="relative">
                   <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-green-200" size={18} />
                   <input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Tunde Bakare" 
                      className="w-full bg-black/20 border border-green-400/30 rounded-xl pl-10 pr-4 py-3 text-white placeholder-green-200/50 focus:outline-none focus:border-white focus:bg-black/30 transition-all"
                   />
                </div>
             </div>
           )}

           <div className="space-y-1">
              <label className="text-xs font-bold text-green-100 ml-1 uppercase">Email Address</label>
              <div className="relative">
                 <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-green-200" size={18} />
                 <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hello@lagoseats.ng" 
                    className="w-full bg-black/20 border border-green-400/30 rounded-xl pl-10 pr-4 py-3 text-white placeholder-green-200/50 focus:outline-none focus:border-white focus:bg-black/30 transition-all"
                 />
              </div>
           </div>

           <div className="space-y-1">
              <label className="text-xs font-bold text-green-100 ml-1 uppercase">Password</label>
              <div className="relative">
                 <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-green-200" size={18} />
                 <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••" 
                    className="w-full bg-black/20 border border-green-400/30 rounded-xl pl-10 pr-4 py-3 text-white placeholder-green-200/50 focus:outline-none focus:border-white focus:bg-black/30 transition-all"
                 />
              </div>
           </div>
           
           <button 
             onClick={handleSubmit}
             disabled={loading}
             className="w-full bg-white text-green-700 py-3.5 rounded-xl font-bold shadow-lg active:scale-95 transition-transform flex items-center justify-center mt-4"
           >
             {loading ? <Loader size={20} className="animate-spin" /> : (isSignUp ? 'Create Account' : 'Log In')}
           </button>
         </div>

         <div className="mt-6 flex items-center space-x-2 text-sm">
            <span className="text-green-200">{isSignUp ? 'Already have an account?' : 'New to LagosEats?'}</span>
            <button 
               onClick={() => setIsSignUp(!isSignUp)}
               className="font-bold text-white hover:underline"
            >
               {isSignUp ? 'Log In' : 'Sign Up'}
            </button>
         </div>
       </div>
    </div>
  );
};

// 7. Profile Page
const ProfilePage = ({ onLogout, addToCart, onChefClick, onOpenSavings, onOpenUpload }: { onLogout: () => void, addToCart: (item: MenuItem) => void, onChefClick: (id: string) => void, onOpenSavings: () => void, onOpenUpload: () => void }) => {
  const [activeTab, setActiveTab] = useState<'favorites' | 'orders' | 'settings'>('favorites');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const { favoriteDishes, favoriteChefs } = useFavorites();

  const savedDishes = MOCK_MENU.filter(m => favoriteDishes.includes(m.id));
  const savedChefs = MOCK_CHEFS.filter(c => favoriteChefs.includes(c.id));

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-blue-100 text-blue-700';
    }
  };

  return (
    <div className="pb-24 pt-4 px-4 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col items-center py-6 bg-white rounded-2xl shadow-sm mb-6 relative overflow-hidden">
        <div className="w-20 h-20 bg-gray-200 rounded-full mb-3 overflow-hidden border-2 border-white shadow-md">
           <img src="https://picsum.photos/100/100?random=user" alt="User" />
        </div>
        <h2 className="font-bold text-xl text-gray-800">User Profile</h2>
        <p className="text-xs text-gray-500">Foodie Member since 2024</p>
        
        {/* Create Button */}
        <button 
          onClick={onOpenUpload}
          className="absolute top-4 right-4 bg-gray-900 text-white p-2 rounded-full hover:bg-black shadow-md transition-transform active:scale-95"
          title="Create Content"
        >
           <Plus size={20} />
        </button>
      </div>

      {/* Wallet / Savings Teaser */}
      <button 
        onClick={onOpenSavings}
        className="w-full bg-gradient-to-r from-green-800 to-green-600 rounded-xl p-4 text-white shadow-lg mb-6 flex items-center justify-between group active:scale-95 transition-transform"
      >
         <div className="flex items-center">
            <div className="bg-white/20 p-2 rounded-full mr-3">
               <Wallet size={24} />
            </div>
            <div>
               <p className="text-xs text-green-200 uppercase font-bold">Kitchen Bank</p>
               <h3 className="font-bold text-lg">₦97,000.00</h3>
            </div>
         </div>
         <div className="flex flex-col items-end">
            <span className="text-[10px] bg-green-500 px-2 py-0.5 rounded-full mb-1">+15% Interest</span>
            <ChevronRight className="text-green-200" size={20} />
         </div>
      </button>

      {/* Tabs */}
      <div className="flex bg-white p-1 rounded-xl shadow-sm mb-6">
        {['favorites', 'orders', 'settings'].map(tab => (
           <button 
             key={tab}
             onClick={() => setActiveTab(tab as any)}
             className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors capitalize ${activeTab === tab ? 'bg-green-100 text-green-700' : 'text-gray-500'}`}
           >
             {tab}
           </button>
        ))}
      </div>

      {/* Favorites Tab Content */}
      {activeTab === 'favorites' && (
        <div className="space-y-6 animate-fade-in">
          {/* Create Promo Card */}
          <button 
            onClick={onOpenUpload}
            className="w-full border-2 border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center justify-center text-gray-500 hover:border-green-500 hover:text-green-600 hover:bg-green-50 transition-colors"
          >
             <Video size={24} className="mb-2" />
             <span className="font-bold text-sm">Upload Video or Go Live</span>
             <span className="text-xs">Share your recipes with Lagos!</span>
          </button>

          {/* Favorite Chefs */}
          {savedChefs.length > 0 && (
            <section>
              <h3 className="font-bold text-gray-800 mb-3 text-sm">Following Chefs</h3>
              <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                {savedChefs.map(chef => (
                  <div key={chef.id} onClick={() => onChefClick(chef.id)} className="min-w-[100px] flex flex-col items-center bg-white p-3 rounded-xl shadow-sm border border-gray-100 cursor-pointer">
                    <div className="w-14 h-14 rounded-full bg-gray-200 mb-2 overflow-hidden">
                       <img src={chef.image} alt={chef.name} className="w-full h-full object-cover" />
                    </div>
                    <p className="text-xs font-bold text-center line-clamp-1">{chef.name}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Favorite Dishes */}
          <section>
            <h3 className="font-bold text-gray-800 mb-3 text-sm">Saved Dishes</h3>
            {savedDishes.length === 0 && savedChefs.length === 0 ? (
               <div className="text-center py-10 text-gray-400 flex flex-col items-center">
                 <Heart size={32} className="mb-2 opacity-20" />
                 <p>No favorites yet.</p>
                 <p className="text-xs mt-1">Heart items to save them here!</p>
               </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {savedDishes.map(item => (
                   <DishCard key={item.id} item={item} onAdd={addToCart} onChefClick={onChefClick} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Orders Tab Content */}
      {activeTab === 'orders' && (
        <div className="space-y-4 animate-fade-in">
          <h3 className="font-bold text-gray-800 mb-2 text-sm">Order History</h3>
          {MOCK_ORDERS.map(order => (
             <div 
               key={order.id} 
               onClick={() => setSelectedOrder(order)}
               className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 active:scale-[0.98] transition-transform cursor-pointer"
             >
                <div className="flex justify-between items-start mb-3">
                   <div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                      <p className="text-xs text-gray-400 mt-1">{formatDate(order.timestamp)}</p>
                   </div>
                   <div className="font-bold text-gray-800">₦{order.total.toLocaleString()}</div>
                </div>
                
                <div className="space-y-1">
                   {order.items.slice(0, 2).map((item, i) => (
                      <div key={i} className="flex text-sm">
                         <span className="font-bold text-gray-500 w-6">{item.quantity}x</span>
                         <span className="text-gray-700 line-clamp-1">{item.name}</span>
                      </div>
                   ))}
                   {order.items.length > 2 && (
                      <p className="text-xs text-gray-400 pl-6">+{order.items.length - 2} more items...</p>
                   )}
                </div>
             </div>
          ))}
        </div>
      )}

      {/* Settings Tab Content */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden animate-fade-in">
           <div className="p-4 border-b border-gray-100 flex items-center justify-between cursor-pointer hover:bg-gray-50">
              <div className="flex items-center text-gray-700">
                 <Bell size={18} className="mr-3 text-gray-400" />
                 <span className="text-sm font-medium">Notifications</span>
              </div>
              <ChevronRight size={16} className="text-gray-300" />
           </div>
           <div className="p-4 border-b border-gray-100 flex items-center justify-between cursor-pointer hover:bg-gray-50">
              <div className="flex items-center text-gray-700">
                 <Settings size={18} className="mr-3 text-gray-400" />
                 <span className="text-sm font-medium">Account Settings</span>
              </div>
              <ChevronRight size={16} className="text-gray-300" />
           </div>
           <div className="p-4">
              <button onClick={() => notificationService.requestPermission()} className="w-full mb-3 text-green-600 text-xs font-bold border border-green-200 rounded-lg py-2 hover:bg-green-50">
                 Enable Push Notifications
              </button>
              <button onClick={onLogout} className="w-full text-red-500 text-sm font-bold bg-red-50 rounded-lg py-3 hover:bg-red-100">
                Log Out
              </button>
           </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center pointer-events-none">
          <div className="absolute inset-0 bg-black/50 pointer-events-auto" onClick={() => setSelectedOrder(null)}></div>
          <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl p-6 relative pointer-events-auto animate-slide-up max-h-[85vh] overflow-y-auto">
             <button 
               onClick={() => setSelectedOrder(null)} 
               className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-100 p-1 rounded-full"
             >
               <X size={20} />
             </button>
             
             <div className="mb-6 text-center border-b border-gray-100 pb-4">
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-3">
                   <ClipboardList size={32} className="text-green-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-800">Order Details</h2>
                <p className="text-sm text-gray-500">ID: {selectedOrder.id}</p>
             </div>

             <div className="flex justify-between items-center mb-6 bg-gray-50 p-4 rounded-xl">
                <div>
                   <p className="text-xs text-gray-400 uppercase font-bold mb-1">Status</p>
                   <span className={`text-sm font-bold px-2 py-0.5 rounded capitalize ${getStatusColor(selectedOrder.status)}`}>
                      {selectedOrder.status}
                   </span>
                </div>
                <div className="text-right">
                   <p className="text-xs text-gray-400 uppercase font-bold mb-1">Date</p>
                   <p className="text-sm font-bold text-gray-800">{formatDate(selectedOrder.timestamp)}</p>
                </div>
             </div>

             <div className="space-y-4 mb-6">
                <h4 className="font-bold text-gray-800 text-sm border-b border-gray-100 pb-2">Items</h4>
                {selectedOrder.items.map((item, idx) => (
                   <div key={idx} className="flex justify-between items-center">
                      <div className="flex items-center">
                         <div className="bg-gray-100 w-8 h-8 rounded flex items-center justify-center text-xs font-bold mr-3">
                            {item.quantity}x
                         </div>
                         <div>
                            <p className="text-sm font-medium text-gray-800">{item.name}</p>
                            <p className="text-[10px] text-gray-500">₦{item.price.toLocaleString()}</p>
                         </div>
                      </div>
                      <div className="text-sm font-bold text-gray-800">
                         ₦{(item.price * item.quantity).toLocaleString()}
                      </div>
                   </div>
                ))}
             </div>

             <div className="border-t border-gray-200 pt-4 space-y-2">
                <div className="flex justify-between text-sm text-gray-500">
                   <span>Subtotal</span>
                   <span>₦{(selectedOrder.total - 1500).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                   <span>Delivery</span>
                   <span>₦1,500</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-gray-900 pt-2">
                   <span>Total</span>
                   <span>₦{selectedOrder.total.toLocaleString()}</span>
                </div>
             </div>
             
             <button className="w-full mt-6 bg-green-600 text-white py-3 rounded-xl font-bold shadow-lg">
                Reorder Items
             </button>
          </div>
        </div>
      )}

    </div>
  );
};

// --- Main App Component ---
function Plus({ size, className }: { size: number, className?: string }) { return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>}

export default function App() {
  const [currentTab, setTab] = useState('home');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [selectedChefId, setSelectedChefId] = useState<string | null>(null);
  const [isMarketRunOpen, setIsMarketRunOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [searchCategory, setSearchCategory] = useState<string | undefined>(undefined);
  
  // New States for Upload/Live
  const [sessions, setSessions] = useState<LiveSession[]>(MOCK_SESSIONS);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Notification State
  const [activeNotification, setActiveNotification] = useState<AppNotification | null>(null);

  // Initialize Notification Listener
  useEffect(() => {
    const unsubscribe = notificationService.subscribe((notification) => {
      setActiveNotification(notification);
      // Small vibration for mobile feel
      if(navigator.vibrate) navigator.vibrate(200);
    });

    // Simulate a random promo appearing after 10 seconds for demo purposes
    const promoTimer = setTimeout(() => {
      if (isAuthenticated && !isTracking) {
        notificationService.simulateLivePromo();
      }
    }, 10000);

    return () => {
      unsubscribe();
      clearTimeout(promoTimer);
    }
  }, [isAuthenticated, isTracking]);

  const cartTotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  }, [cart]);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    // Add small feedback
    if(navigator.vibrate) navigator.vibrate(50);
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(i => i.id !== itemId));
  };

  const handleCheckout = () => {
    // Simulate payment processing
    setTimeout(() => {
      setCart([]);
      setIsTracking(true);
      // Start simulating order updates via push notifications
      notificationService.simulateOrderTracking();
    }, 1500);
  };

  const handleCategorySelect = (cat: string) => {
    setSearchCategory(cat);
    setTab('search');
  };

  const handleLogin = (name: string) => {
    setCurrentUser({
       id: 'current-user',
       name: name,
       email: 'user@example.com',
       role: UserRole.CUSTOMER
    });
    setIsAuthenticated(true);
  };

  const handleUpload = (newSession: LiveSession) => {
    setSessions([newSession, ...sessions]);
    notificationService.dispatch('Content Created!', 'Your video is now live on the feed.', 'success');
  };

  if (!isAuthenticated) {
    return <AuthPage onLogin={handleLogin} />;
  }

  // Common UI Wrapper
  const renderContent = () => {
    if (selectedChefId) {
      const chef = MOCK_CHEFS.find(c => c.id === selectedChefId);
      if (chef) {
        return (
          <ChefProfilePage 
            chef={chef} 
            onBack={() => setSelectedChefId(null)}
            addToCart={addToCart}
            onChefClick={(id) => setSelectedChefId(id)}
            onJoinLive={() => {
              setSelectedChefId(null);
              setTab('live');
            }}
          />
        );
      }
    }

    if (isTracking) {
      return <TrackingPage onHome={() => { setIsTracking(false); setTab('home'); }} />;
    }

    // Savings Page View
    if (currentTab === 'savings') {
      return <SavingsPage onBack={() => setTab('profile')} />;
    }

    return (
      <div className="h-full">
        {currentTab === 'home' && (
          <HomePage 
            addToCart={addToCart} 
            onChefClick={setSelectedChefId} 
            onOpenMarketRun={() => setIsMarketRunOpen(true)}
            onSelectCategory={handleCategorySelect}
            onOpenAI={() => setIsAIModalOpen(true)}
            sessions={sessions}
          />
        )}
        {currentTab === 'search' && <SearchPage addToCart={addToCart} onChefClick={setSelectedChefId} initialCategory={searchCategory} />}
        {currentTab === 'live' && <LivePage addToCart={addToCart} onChefClick={setSelectedChefId} sessions={sessions} />}
        {currentTab === 'cart' && (
          <CartPage 
            cart={cart} 
            removeFromCart={removeFromCart} 
            total={cartTotal}
            onCheckout={handleCheckout} 
          />
        )}
        {currentTab === 'profile' && (
          <ProfilePage 
            onLogout={() => setIsAuthenticated(false)} 
            addToCart={addToCart} 
            onChefClick={setSelectedChefId}
            onOpenSavings={() => setTab('savings')}
            onOpenUpload={() => setIsUploadModalOpen(true)}
          />
        )}
      </div>
    );
  };

  return (
    <FavoritesProvider>
      <CartContext.Provider value={{ items: cart, addToCart, removeFromCart, clearCart: () => setCart([]), cartTotal }}>
        <div className="bg-white min-h-screen text-gray-900 font-sans max-w-md mx-auto shadow-2xl relative overflow-hidden">
          
          {/* Global Toast Notification */}
          <Toast 
            notification={activeNotification} 
            onClose={() => setActiveNotification(null)} 
          />

          {renderContent()}

          {/* Modals */}
          {isMarketRunOpen && (
            <MarketRunModal 
              onClose={() => setIsMarketRunOpen(false)} 
              addToCart={addToCart} 
            />
          )}

          {/* AI Kitchen Modal */}
          {isAIModalOpen && (
            <AIKitchenModal
              onClose={() => setIsAIModalOpen(false)}
              addToCart={addToCart}
            />
          )}

          {/* Upload Modal */}
          {isUploadModalOpen && (
             <UploadModal 
               onClose={() => setIsUploadModalOpen(false)} 
               onUpload={handleUpload}
               userId={currentUser?.id || 'guest'}
             />
          )}

          {/* Floating Action Button (FAB) for AI */}
          {!isTracking && !isAIModalOpen && !isUploadModalOpen && !selectedChefId && currentTab !== 'savings' && (
            <button
               onClick={() => setIsAIModalOpen(true)}
               className="fixed bottom-24 right-6 w-14 h-14 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full shadow-xl flex items-center justify-center text-white z-40 animate-bounce-slow"
               aria-label="AI Assistant"
            >
               <Sparkles size={24} />
            </button>
          )}

          {/* Navigation - Hide on tracking page or chef profile */}
          {!isTracking && !selectedChefId && currentTab !== 'savings' && (
            <BottomNav 
              currentTab={currentTab} 
              setTab={(t) => {
                setTab(t);
                // Clear search filter when switching tabs
                if (t !== 'search') setSearchCategory(undefined);
              }} 
              cartCount={cart.reduce((acc, item) => acc + item.quantity, 0)}
            />
          )}
          
        </div>
      </CartContext.Provider>
    </FavoritesProvider>
  );
}