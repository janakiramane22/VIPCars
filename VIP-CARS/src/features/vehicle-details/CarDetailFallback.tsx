
type Props = {
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onBrowseAll: () => void;
};

export function CarDetailFallback({ isLoading, error, onRetry, onBrowseAll }: Props) {
  return (
    <main style={{ padding: "120px 24px 80px", maxWidth: "720px", margin: "0 auto", textAlign: "center" }}>
      {isLoading ? (
        <p role="status">{"Loading vehicle details…"}</p>
      ) : error ? (
        <div>
          <p role="alert">{error}</p>
          <button type="button" onClick={onRetry} style={{ marginTop: "16px", padding: "10px 20px", cursor: "pointer" }}>
            {"Retry"}
          </button>
        </div>
      ) : (
        <div>
          <h1>{"Vehicle Not Found"}</h1>
          <p style={{ marginTop: "8px" }}>
            {"This vehicle listing may have been removed or the ID is invalid."}
          </p>
          <button type="button" onClick={onBrowseAll} style={{ marginTop: "16px", padding: "10px 20px", cursor: "pointer" }}>
            {"Browse Available Cars"}
          </button>
        </div>
      )}
    </main>
  );
}
