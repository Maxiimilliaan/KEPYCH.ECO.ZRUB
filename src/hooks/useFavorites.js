import { useState, useEffect, useCallback } from 'react';
import { STORAGE_KEYS } from '../api/mockDatabase';

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favoriteIds));
    } catch {
      // ignore storage restrictions
    }
  }, [favoriteIds]);

  const toggleFavorite = useCallback(productId => {
    setFavoriteIds(prev =>
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  }, []);

  const isFavorite = useCallback(productId => favoriteIds.includes(productId), [favoriteIds]);

  const clearFavorites = useCallback(() => setFavoriteIds([]), []);

  return {
    favoriteIds,
    favoritesCount: favoriteIds.length,
    toggleFavorite,
    isFavorite,
    clearFavorites,
  };
}
