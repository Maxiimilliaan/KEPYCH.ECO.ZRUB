import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { camerasApi, ordersApi } from '../api/services';

export const ORDER_QUERY_KEYS = {
  all: ['orders'],
  cameras: ['cameras'],
};

export function useOrders({ enabled = true } = {}) {
  return useQuery({
    queryKey: ORDER_QUERY_KEYS.all,
    queryFn: ordersApi.getOrders,
    enabled,
    staleTime: 1000 * 60 * 2,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ordersApi.createOrder,
    onSuccess: newOrder => {
      queryClient.setQueryData(ORDER_QUERY_KEYS.all, oldOrders =>
        Array.isArray(oldOrders) ? [newOrder, ...oldOrders] : [newOrder]
      );
      queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.all });
    },
  });
}

export function useSendForemanMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ordersApi.sendForemanMessage,
    onSuccess: ({ order }) => {
      queryClient.setQueryData(ORDER_QUERY_KEYS.all, oldOrders => {
        if (!Array.isArray(oldOrders)) return oldOrders;
        return oldOrders.map(item => (item.id === order.id ? order : item));
      });
    },
  });
}

export function useCameras({ enabled = true } = {}) {
  return useQuery({
    queryKey: ORDER_QUERY_KEYS.cameras,
    queryFn: camerasApi.getCameras,
    enabled,
    staleTime: 1000 * 60 * 5,
  });
}
