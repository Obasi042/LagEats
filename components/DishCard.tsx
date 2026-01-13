import React from 'react';
import { Clock, Star, Plus, Heart } from 'lucide-react';
import { MenuItem } from '../types';
import { useFavorites } from '../contexts/FavoritesContext';

interface DishCardProps {
  item: MenuItem;
  onAdd: (item: MenuItem) => void;
  onChefClick?: (chefId: string) => void;
}

const DishCard: React.FC<DishCardProps> = ({ item, onAdd, onChefClick }) => {
  const { favoriteDishes, toggleFavoriteDish } = useFavorites();
  const isFavorite = favoriteDishes.includes(item.id);

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 flex flex-col h-full relative group">
      <div className="relative h-40 w-full overflow-hidden bg-gray-200">
        <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        
        {/* Prep Time Badge - Moved to Left */}
        <div className="absolute top-2 left-2 bg-white/90 backdrop-blur px-2 py-1 rounded-full text-xs font-bold flex items-center shadow-sm z-10">
          <Clock size={12} className="mr-1 text-gray-500" />
          {item.prepTime}
        </div>

        {/* Favorite Button - Top Right */}
        <button 
          onClick={(e) => {
            e.stopPropagation();
            toggleFavoriteDish(item.id);
          }}
          className="absolute top-2 right-2 bg-white/90 backdrop-blur p-1.5 rounded-full shadow-sm z-10 active:scale-90 transition-transform"
        >
          <Heart 
            size={16} 
            className={`${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} 
          />
        </button>
      </div>

      <div className="p-3 flex flex-col flex-1">
        <div className="flex justify-between items-start">
          <div className="flex-1 mr-2">
             <h3 className="font-bold text-gray-800 text-sm md:text-base line-clamp-1">{item.name}</h3>
             <button 
               onClick={(e) => {
                 e.stopPropagation();
                 onChefClick?.(item.chefId);
               }}
               className="text-xs text-gray-500 hover:text-green-600 hover:underline text-left"
             >
               {item.chefName}
             </button>
          </div>
          <div className="flex items-center text-amber-500 text-xs font-bold bg-amber-50 px-1.5 py-0.5 rounded shrink-0">
            <Star size={10} className="mr-0.5 fill-current" />
            {item.rating}
          </div>
        </div>
        
        <p className="text-gray-500 text-xs mt-2 line-clamp-2 mb-3">{item.description}</p>
        
        <div className="mt-auto flex items-center justify-between">
          <span className="font-bold text-green-700">₦{item.price.toLocaleString()}</span>
          <button 
            onClick={() => onAdd(item)}
            className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center hover:bg-green-700 active:scale-95 transition-transform shadow-green-200 shadow-md"
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DishCard;