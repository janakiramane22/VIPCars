import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./Pagination.module.css";

export const DEFAULT_QUEUE_PAGE_SIZE = 10;

export function getTotalPages(totalItems: number, pageSize: number): number {
	if (totalItems <= 0 || pageSize <= 0) return 1;
	return Math.ceil(totalItems / pageSize);
}

export function clampPage(
	page: number,
	totalItems: number,
	pageSize: number,
): number {
	const totalPages = getTotalPages(totalItems, pageSize);
	if (!Number.isFinite(page) || page < 1) return 1;
	return Math.min(Math.floor(page), totalPages);
}

export function getSerialNumber(
	currentPage: number,
	pageSize: number,
	rowIndex: number,
): number {
	const safePage = currentPage >= 1 ? Math.floor(currentPage) : 1;
	return (safePage - 1) * pageSize + rowIndex + 1;
}

export function getVisibleRange(
	currentPage: number,
	pageSize: number,
	totalItems: number,
): { start: number; end: number } {
	if (totalItems <= 0 || pageSize <= 0) {
		return { start: 0, end: 0 };
	}
	const safePage = clampPage(currentPage, totalItems, pageSize);
	const start = (safePage - 1) * pageSize + 1;
	const end = Math.min(safePage * pageSize, totalItems);
	return { start, end };
}

export function getPaginationItems(
	currentPage: number,
	totalPages: number,
): Array<number | "ellipsis"> {
	if (totalPages <= 1) return [1];
	if (totalPages <= 7) {
		return Array.from({ length: totalPages }, (_, i) => i + 1);
	}
	const pages = new Set<number>([1, totalPages, currentPage]);
	if (currentPage - 1 > 1) pages.add(currentPage - 1);
	if (currentPage + 1 < totalPages) pages.add(currentPage + 1);

	const sorted = Array.from(pages).sort((a, b) => a - b);
	const result: Array<number | "ellipsis"> = [];
	for (let i = 0; i < sorted.length; i += 1) {
		if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
			result.push("ellipsis");
		}
		result.push(sorted[i]);
	}
	return result;
}

export interface PaginationProps {
	currentPage: number;
	pageSize: number;
	totalItems: number;
	onPageChange: (page: number) => void;
	itemLabel?: string;
	ariaLabel?: string;
}

export function Pagination({
	currentPage,
	pageSize,
	totalItems,
	onPageChange,
	itemLabel = "requests",
	ariaLabel = "Pagination",
}: PaginationProps) {
	if (totalItems <= 0) {
		return null;
	}

	const totalPages = getTotalPages(totalItems, pageSize);
	const safePage = clampPage(currentPage, totalItems, pageSize);
	const { start, end } = getVisibleRange(safePage, pageSize, totalItems);
	const items = getPaginationItems(safePage, totalPages);

	return (
		<nav className={styles.bar} aria-label={ariaLabel}>
			<p className={styles.summary} aria-live="polite">
				Showing {start}–{end} of {totalItems} {itemLabel}
			</p>

			<div className={styles.controls}>
				<button
					type="button"
					className={styles.navBtn}
					disabled={safePage <= 1}
					aria-label="Previous page"
					onClick={() => onPageChange(Math.max(1, safePage - 1))}
				>
					<ChevronLeft size={15} aria-hidden="true" />
					<span>Previous</span>
				</button>

				<ul className={styles.pageList}>
					{items.map((item, idx) =>
						item === "ellipsis" ? (
							<li key={`ellipsis-${idx}`} className={styles.ellipsis} aria-hidden="true">
								…
							</li>
						) : (
							<li key={item}>
								<button
									type="button"
									className={`${styles.pageBtn} ${
										item === safePage ? styles.pageBtnActive : ""
									}`}
									aria-label={`Page ${item}`}
									aria-current={item === safePage ? "page" : undefined}
									onClick={() => onPageChange(item)}
								>
									{item}
								</button>
							</li>
						),
					)}
				</ul>

				<button
					type="button"
					className={styles.navBtn}
					disabled={safePage >= totalPages}
					aria-label="Next page"
					onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
				>
					<span>Next</span>
					<ChevronRight size={15} aria-hidden="true" />
				</button>
			</div>
		</nav>
	);
}
