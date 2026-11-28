import { useEffect, useState } from 'react';

/** Dùng cho ô tìm kiếm: const debounced = useDebounce(keyword, 400) */
export default function useDebounce(value, delay = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}
