/** Gắn lỗi validate từ server (errors: {field: message}) vào form react-hook-form. Trả true nếu có gắn. */
export function applyServerErrors(err, setError) {
  let applied = false;
  Object.entries(err?.errors || {}).forEach(([field, message]) => {
    setError(field, { type: 'server', message: String(message) });
    applied = true;
  });
  return applied;
}
