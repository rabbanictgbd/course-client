export const Loading = () => <p className="state">Loading…</p>;

export const Empty = ({ children }) => <p className="state">{children}</p>;

export const ErrorMessage = ({ message, onRetry }) =>
  message ? (
    <p className="error" role="alert">
      {message}{' '}
      {onRetry && (
        <button className="secondary" onClick={onRetry}>
          Retry
        </button>
      )}
    </p>
  ) : null;
