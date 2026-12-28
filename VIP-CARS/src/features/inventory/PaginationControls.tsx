import { getPageNumbers } from "./pagination";
import styles from "../../pages/AllCars.module.css";

type Props = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export function PaginationControls({ currentPage, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <nav className={styles.pagination} aria-label={"Vehicle inventory pages"}>
      <button
        type="button"
        className={styles.pageNavBtn}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label={"Previous page"}
      >
        {"Previous"}
      </button>

      <div className={styles.pageNumbers}>
        {pages.map((entry, idx) =>
          entry === "ellipsis" ? (
            <span key={`ellipsis-${idx}`} className={styles.pageEllipsis} aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              className={styles.pageNumBtn}
              aria-current={entry === currentPage ? "page" : undefined}
              aria-label={`Page ${entry}`}
              onClick={() => onPageChange(entry)}
            >
              {entry}
            </button>
          ),
        )}
      </div>

      <button
        type="button"
        className={styles.pageNavBtn}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label={"Next page"}
      >
        {"Next"}
      </button>
    </nav>
  );
}
