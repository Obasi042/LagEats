import React, { useState, useEffect } from 'react';
import { Chef, MenuItem, LiveSession, Review } from '../types';
import { MOCK_MENU, MOCK_SESSIONS } from '../constants';
import DishCard from './DishCard';
import { ChevronLeft, MapPin, Star, Users, Heart, MessageCircle, Play, Send, Plus, Check } from 'lucide-react';
import { useFavorites } from '../contexts/FavoritesContext';

interface ChefProfilePageProps {
  chef: Chef;
  onBack: () => void;
  addToCart: (item: MenuItem) => void;
  onChefClick: (id: string) => void;
  onJoinLive: () => void;
}

const INITIAL_REVIEWS: Review[] = [
  {
    id: 'r1',
    userName: 'Tola Adebayo',
    userAvatar: 'https://picsum.photos/100/100?random=50',
    rating: 5,
    text: 'The Jollof rice was absolutely smoky and perfect. Delivered on time too!',
    timestamp: Date.now() - 172800000 // 2 days ago
  },
  {
    id: 'r2',
    userName: 'Chinedu Okeke',
    userAvatar: 'https://picsum.photos/100/100?random=51',
    rating: 4,
    text: 'Great portions, but the pepper was a bit too much for me. Still tasty though.',
    timestamp: Date.now() - 432000000 // 5 days ago
  },
  {
    id: 'r3',
    userName: 'Sarah Jones',
    userAvatar: 'https://picsum.photos/100/100?random=52',
    rating: 5,
    text: 'Authentic flavors! Reminds me of my grandmothers cooking.',
    timestamp: Date.now() - 604800000 // 1 week ago
  }
];

const ChefProfilePage: React.FC<ChefProfilePageProps> = ({ chef, onBack, addToCart, onChefClick, onJoinLive }) => {
  const [activeTab, setActiveTab] = useState<'menu' | 'live' | 'reviews'>('menu');
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const { favoriteChefs, toggleFavoriteChef } = useFavorites();
  
  // Follower State
  const [followerCount, setFollowerCount] = useState(chef.followers);
  const isFollowing = favoriteChefs.includes(chef.id);
  
  // Update local state if prop changes (though rarely happens in this mock)
  useEffect(() => {
    setFollowerCount(chef.followers);
  }, [chef.followers]);

  // Review Form State
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const chefMenu = MOCK_MENU.filter(m => m.chefId === chef.id);
  const chefSessions = MOCK_SESSIONS.filter(s => s.chefId === chef.id);
  
  // Get top rated dishes for showcase
  const showcaseDishes = chefMenu.filter(m => m.rating >= 4.7).slice(0, 5);

  const handleFollow = () => {
    toggleFavoriteChef(chef.id);
    if (isFollowing) {
      setFollowerCount(prev => prev - 1);
    } else {
      setFollowerCount(prev => prev + 1);
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim() || newReviewRating === 0) return;

    setIsSubmitting(true);

    // Simulate network delay
    setTimeout(() => {
      const newReview: Review = {
        id: Date.now().toString(),
        userName: 'You', // In real app, get from auth context
        userAvatar: 'https://picsum.photos/100/100?random=user',
        rating: newReviewRating,
        text: newReviewText,
        timestamp: Date.now()
      };

      setReviews([newReview, ...reviews]);
      setNewReviewText('');
      setNewReviewRating(0);
      setIsSubmitting(false);
    }, 800);
  };

  const renderStars = (rating: number, interactive = false) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && setNewReviewRating(star)}
            className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}`}
          >
            <Star 
              size={interactive ? 24 : 12} 
              className={`${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'} transition-colors`} 
            />
          </button>
        ))}
      </div>
    );
  };

  const formatTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-24 relative z-50">
      {/* Header Image & Nav */}
      <div className="relative h-48 bg-gray-800">
        <img src={chef.image} alt={chef.name} className="w-full h-full object-cover opacity-60 blur-sm" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
        <button 
          onClick={onBack}
          className="absolute top-4 left-4 bg-white/20 backdrop-blur text-white p-2 rounded-full hover:bg-white/30"
        >
          <ChevronLeft size={24} />
        </button>
      </div>

      {/* Profile Info Card */}
      <div className="relative px-4 -mt-16">
        <div className="bg-white rounded-2xl shadow-lg p-4">
          <div className="flex justify-between items-start">
            <div className="flex -mt-12 mb-3">
              <div className="w-24 h-24 rounded-2xl border-4 border-white overflow-hidden bg-gray-200 shadow-md">
                <img src={chef.image} alt={chef.name} className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="flex space-x-2 mt-2">
               <button className="p-2 bg-gray-100 rounded-full text-gray-600 hover:bg-gray-200">
                 <MessageCircle size={20} />
               </button>
            </div>
          </div>
          
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                {chef.name}
                {chef.isLive && <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-[10px] uppercase font-bold rounded-full animate-pulse">Live</span>}
              </h1>
            </div>
            
            {/* Follow Button - Inline */}
            <div className="flex items-center mt-2 mb-2">
                <button 
                    onClick={handleFollow}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center transition-all ${
                        isFollowing 
                        ? 'bg-white text-green-700 border border-green-200' 
                        : 'bg-green-600 text-white border border-green-600 shadow-md active:scale-95'
                    }`}
                >
                    {isFollowing ? (
                        <>Following <Check size={12} className="ml-1" /></>
                    ) : (
                        <>Follow <Plus size={12} className="ml-1" /></>
                    )}
                </button>
                <div className="flex items-center text-gray-500 text-xs ml-3">
                  <MapPin size={12} className="mr-1" />
                  {chef.location}
                </div>
            </div>

            <p className="text-green-600 font-medium text-sm">{chef.specialty}</p>
          </div>

          <div className="flex justify-between items-center py-4 border-t border-gray-100">
            <div className="text-center flex-1 border-r border-gray-100">
              <div className="flex items-center justify-center font-bold text-gray-800">
                <Star size={14} className="text-amber-500 mr-1 fill-current" /> {chef.rating}
              </div>
              <div className="text-xs text-gray-400">Rating</div>
            </div>
            <div className="text-center flex-1 border-r border-gray-100">
              <div className="font-bold text-gray-800">{followerCount.toLocaleString()}</div>
              <div className="text-xs text-gray-400">Followers</div>
            </div>
            <div className="text-center flex-1">
              <div className="font-bold text-gray-800">{reviews.length}</div>
              <div className="text-xs text-gray-400">Reviews</div>
            </div>
          </div>

          <p className="text-sm text-gray-600 leading-relaxed mt-2">{chef.bio}</p>
        </div>
      </div>

      {/* Modern Tabs (Pill Style) */}
      <div className="sticky top-0 z-40 bg-gray-50/95 backdrop-blur-sm py-4 px-4 border-b border-gray-200">
        <div className="flex p-1 bg-gray-200/80 rounded-xl">
          {['menu', 'live', 'reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 py-2 text-xs font-bold capitalize rounded-lg transition-all duration-300 ${
                activeTab === tab 
                  ? 'bg-white text-green-700 shadow-sm scale-100' 
                  : 'text-gray-500 hover:text-gray-700 scale-95'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {activeTab === 'menu' && (
          <div className="space-y-6">
            {/* Visual Gallery Showcase */}
            {showcaseDishes.length > 0 && (
              <div className="mb-2">
                <h3 className="font-bold text-gray-800 mb-3 text-sm px-1">Chef's Best</h3>
                <div className="flex space-x-3 overflow-x-auto no-scrollbar pb-2 px-1">
                  {showcaseDishes.map(item => (
                     <div 
                       key={'gallery-' + item.id}
                       className="relative min-w-[200px] h-32 rounded-xl overflow-hidden shadow-md cursor-pointer group"
                       onClick={() => addToCart(item)}
                     >
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                        <div className="absolute bottom-2 left-2 right-2">
                          <p className="text-white font-bold text-xs truncate">{item.name}</p>
                          <div className="flex justify-between items-center mt-0.5">
                             <span className="text-green-400 font-bold text-[10px]">₦{item.price.toLocaleString()}</span>
                             <div className="bg-white/20 backdrop-blur rounded-full p-1 hover:bg-white/40 transition-colors">
                               <Plus size={12} className="text-white" />
                             </div>
                          </div>
                        </div>
                        {/* Rating Badge */}
                        <div className="absolute top-2 right-2 bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md flex items-center shadow-sm">
                          <Star size={8} className="fill-current mr-0.5" /> {item.rating}
                        </div>
                     </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {chefMenu.map(item => (
                <DishCard key={item.id} item={item} onAdd={addToCart} onChefClick={onChefClick} />
              ))}
            </div>
            {chefMenu.length === 0 && <p className="text-center text-gray-400 py-8">No items on the menu yet.</p>}
          </div>
        )}

        {activeTab === 'live' && (
          <div className="space-y-6">
            {chefSessions.map(session => {
               const featuredItem = MOCK_MENU.find(m => m.id === session.featuredItemId);
               
               return (
               <div key={session.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
                 {/* Video Thumbnail Area */}
                 <div className="relative aspect-video group cursor-pointer" onClick={onJoinLive}>
                    <img src={session.thumbnail} alt={session.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-white">
                            <Play size={24} fill="currentColor" />
                        </div>
                    </div>
                    <div className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                        LIVE
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                        <p className="text-white/90 text-xs font-medium">{session.viewers.toLocaleString()} watching</p>
                    </div>
                 </div>
                 
                 <div className="p-4">
                    <h3 className="font-bold text-gray-800 text-sm mb-3">{session.title}</h3>
                    
                    {featuredItem && (
                        <div className="bg-green-50/50 rounded-xl p-3 border border-green-100 relative overflow-hidden">
                            {/* Decorative background element */}
                            <div className="absolute -right-4 -top-4 w-16 h-16 bg-green-100 rounded-full opacity-50"></div>
                            
                            <div className="flex items-center relative z-10">
                                <img src={featuredItem.image} alt={featuredItem.name} className="w-14 h-14 rounded-lg object-cover shadow-sm mr-3" />
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <span className="text-[10px] font-extrabold text-white bg-orange-500 px-1.5 py-0.5 rounded-sm uppercase tracking-wide">Featured Dish</span>
                                    </div>
                                    <h4 className="font-bold text-sm text-gray-900 line-clamp-1">{featuredItem.name}</h4>
                                    <p className="text-green-700 font-bold text-xs">₦{featuredItem.price.toLocaleString()}</p>
                                </div>
                                <button 
                                    onClick={() => addToCart(featuredItem)}
                                    className="bg-green-600 text-white w-9 h-9 rounded-full flex items-center justify-center shadow-md hover:bg-green-700 active:scale-95 transition-all"
                                >
                                    <Plus size={18} />
                                </button>
                            </div>
                        </div>
                    )}

                    <button 
                        onClick={onJoinLive}
                        className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold flex items-center justify-center transition-colors shadow-lg shadow-red-200"
                    >
                        <Play size={18} fill="currentColor" className="mr-2" />
                        Join Live Session
                    </button>
                 </div>
               </div>
            )})}
            {chefSessions.length === 0 && (
              <div className="text-center py-10 bg-white rounded-xl border border-dashed border-gray-200">
                <p className="text-gray-400 text-sm">Chef {chef.name} is not live right now.</p>
                <button className="mt-2 text-green-600 font-bold text-xs">Notify me when live</button>
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'reviews' && (
           <div className="space-y-6">
              {/* Write Review Form */}
              <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="font-bold text-gray-800 mb-3 text-sm">Write a Review</h3>
                <form onSubmit={handleSubmitReview}>
                  <div className="flex flex-col items-center mb-4">
                    <p className="text-xs text-gray-500 mb-2">Tap stars to rate</p>
                    {renderStars(newReviewRating, true)}
                  </div>
                  <textarea
                    value={newReviewText}
                    onChange={(e) => setNewReviewText(e.target.value)}
                    placeholder="Share your experience..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 min-h-[80px] resize-none mb-3"
                  />
                  <button 
                    type="submit"
                    disabled={!newReviewText.trim() || newReviewRating === 0 || isSubmitting}
                    className={`w-full py-2.5 rounded-lg font-bold text-sm flex items-center justify-center transition-colors ${
                      !newReviewText.trim() || newReviewRating === 0 || isSubmitting
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                  >
                    {isSubmitting ? 'Submitting...' : 'Post Review'}
                    {!isSubmitting && <Send size={14} className="ml-2" />}
                  </button>
                </form>
              </div>

              {/* Reviews List */}
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm animate-fade-in">
                     <div className="flex items-start mb-2">
                       <div className="w-10 h-10 rounded-full bg-gray-200 mr-3 overflow-hidden shrink-0">
                         <img src={review.userAvatar} alt={review.userName} className="w-full h-full object-cover" />
                       </div>
                       <div className="flex-1">
                         <div className="flex justify-between items-start">
                           <div>
                              <p className="text-sm font-bold text-gray-800">{review.userName}</p>
                              {renderStars(review.rating)}
                           </div>
                           <span className="text-xs text-gray-400">{formatTimeAgo(review.timestamp)}</span>
                         </div>
                         <p className="text-xs text-gray-600 mt-2 leading-relaxed">{review.text}</p>
                       </div>
                     </div>
                  </div>
                ))}
              </div>
           </div>
        )}
      </div>
    </div>
  );
};

export default ChefProfilePage;