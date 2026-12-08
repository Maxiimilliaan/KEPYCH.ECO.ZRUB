import { useQuery } from '@tanstack/react-query';
import { catalogApi } from '../api/services';

export const PRODUCT_QUERY_KEYS = {
  all: ['products'],
  list: filters => ['products', 'list', filters],
  detail: id => ['products', 'detail', id],
};

export function useProducts({ category = 'all', search = '', sort = 'default' } = {}) {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.list({ category, search, sort }),
    queryFn: () => catalogApi.getProducts({ category, search, sort }),
    staleTime: 1000 * 60 * 5,
    placeholderData: previousData => previousData,
  });
}

export function useProductById(productId) {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.detail(productId),
    queryFn: () => catalogApi.getProductById(productId),
    enabled: Boolean(productId),
    staleTime: 1000 * 60 * 5,
  });
}
