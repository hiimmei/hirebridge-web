import { useQuery } from '@tanstack/react-query';
import { getCatalog } from '@/api/catalogApi';

/** Danh mục địa điểm / ngành / kỹ năng, cache vĩnh viễn trong phiên. */
export default function useCatalog() {
  const q = useQuery({ queryKey: ['catalog'], queryFn: getCatalog, staleTime: Infinity });
  return { ...q, locations: q.data?.locations || [], industries: q.data?.industries || [], skills: q.data?.skills || [] };
}
