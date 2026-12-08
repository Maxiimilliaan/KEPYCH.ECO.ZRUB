import { useMutation } from '@tanstack/react-query';
import { consultationsApi } from '../api/services';

export function useConsultation() {
  return useMutation({
    mutationFn: consultationsApi.createConsultation,
  });
}
