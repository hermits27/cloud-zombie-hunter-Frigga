// Shows loading and error states the same way on every page.
export function LoadState({ loading, error, onRetry }) {
  if (error) {
    return (
      <div className="notice-error" role="alert">
        <p>{error.message}</p>
        <button type="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }
  return loading ? <p role="status">Loading…</p> : null;
}
