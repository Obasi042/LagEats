import React, { createContext, useContext, useState, ReactNode } from 'react';

interface FavoritesContextType {
  favoriteDishes: string[];
  favoriteChefs: string[];
  toggleFavoriteDish: (id: string) => void;
  toggleFavoriteChef: (id: string) => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

interface FavoritesProviderProps {
  children: ReactNode;
}

export const FavoritesProvider: React.FC<FavoritesProviderProps> = ({ children }) => {
  const [favoriteDishes, setFavoriteDishes] = useState<string[]>([]);
  const [favoriteChefs, setFavoriteChefs] = useState<string[]>([]);

  const toggleFavoriteDish = (id: string) => {
    setFavoriteDishes(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleFavoriteChef = (id: string) => {
    setFavoriteChefs(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <FavoritesContext.Provider value={{ favoriteDishes, favoriteChefs, toggleFavoriteDish, toggleFavoriteChef }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};