export default function ErrorMessage({ error, onRetry }) {
  if (!error) return null;
  const message = typeof error === 'string' ? error : error.message || 'Đã có lỗi xảy ra';
  return (
    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      {message}
      {onRetry && (
        <button onClick={onRetry} className="ml-3 underline">
          Thử lại
        </button>
      )}
    </div>
  );
}
