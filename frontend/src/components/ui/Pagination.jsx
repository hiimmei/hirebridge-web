import Button from './Button';

/** Phân trang phía server: nhận page, totalPages, onChange(page) */
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="mt-6 flex items-center justify-center gap-3" aria-label="Phân trang">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Trước
      </Button>
      <span className="text-sm text-slate-600">
        Trang {page} / {totalPages}
      </span>
      <Button variant="secondary" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Sau
      </Button>
    </nav>
  );
}
