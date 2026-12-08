import { useQuery } from '@tanstack/react-query';
import { portfolioApi } from '../api/services';

export function usePortfolio(category = 'all') {
  return useQuery({
    queryKey: ['portfolio', category],
    queryFn: () => portfolioApi.getItems(category),
    staleTime: 1000 * 60 * 10,
    placeholderData: previousData => previousData,
  });
}
