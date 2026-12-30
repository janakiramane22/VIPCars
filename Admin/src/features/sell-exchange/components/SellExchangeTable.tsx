import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import {
	AlertCircle,
	Ban,
	CarFront,
	Clock,
	Eye,
	MessageCircle,
	MoreVertical,
	Phone,
	PlusCircle,
	Trash2,
} from "lucide-react";
import { Badge, Card, CardHeader, Pagination } from "../../../components/ui";
import {
	DEFAULT_QUEUE_PAGE_SIZE,
	getSerialNumber,
} from "../../../components/ui/Pagination";
import type { RequestInsightItem } from "../../../components/ui/RequestInsightsModal";
import shared from "../../../styles/AdminFeature.module.css";
import {
	formatIndianDate,
	formatPhoneDisplay,
	formatQueueDate,
} from "../../enquiries/utils/formatters";
import { formatInr } from "../../vehicles/utils/formatters";
import styles from "../SellRequests.module.css";
import {
	formatTelHref,
	formatWhatsAppHref,
	getSellRequestStatusBadgeVariant,
	isSellRequestEligibleForConversion,
	type NormalizedSellRequest,
} from "../utils/formatters";

export interface SellHistoryModalPayload {
	title: string;
	subtitle?: string;
	items: RequestInsightItem[];
}

export interface SellExchangeTableProps {
	records: NormalizedSellRequest[];
	totalRecords?: number;
	currentPage?: number;
	pageSize?: number;
	onPageChange?: (page: number) => void;
	isBackendConnected: boolean;
	isLoading: boolean;
	loadError: Error | null;
	canManageRequests: boolean;
	canAddVehicle: boolean;
	canDeleteRequests: boolean;
	onRejectRequest: (item: NormalizedSellRequest) => void;
	onDeleteRequest: (item: NormalizedSellRequest) => void;
	onOpenHistory?: ((modal: SellHistoryModalPayload) => void) | null;
	onOpenNote?: ((item: NormalizedSellRequest) => void) | null;
}

interface OpenMenuState {
	id: string;
	top: number;
	right: number;
}

interface CombinedHistoryInsight {
	isRepeatCustomer?: boolean;
	totalPreviousRequests?: number;
	previousRequests?: Array<{
		id: string;
		status: string;
		isArchived?: boolean;
		requestType: string;
		vehicleLabel?: string;
		submittedAt?: string;
		to?: string;
	}>;
}

interface VehicleInsight {
	isMultipleForVehicle?: boolean;
	isSimilarGroup?: boolean;
	label?: string;
	matchKind?: string;
	registrationNumber?: string;
	totalRequests?: number;
	relatedRequests?: Array<{
		id: string;
		status: string;
		isArchived?: boolean;
		sellerName: string;
		phone?: string;
		submittedAt?: string;
	}>;
}

interface DuplicateWarningInsight {
	isPossibleDuplicate?: boolean;
	earlierRequestId?: string;
}

export function SellExchangeTable({
	records,
	totalRecords = records.length,
	currentPage = 1,
	pageSize = DEFAULT_QUEUE_PAGE_SIZE,
	onPageChange,
	isBackendConnected,
	isLoading,
	loadError,
	canManageRequests,
	canAddVehicle,
	canDeleteRequests,
	onRejectRequest,
	onDeleteRequest,
	onOpenHistory = null,
	onOpenNote = null,
}: SellExchangeTableProps) {
	const [openMenu, setOpenMenu] = useState<OpenMenuState | null>(null);
	const menuRef = useRef<HTMLDivElement | null>(null);
	const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

	useEffect(() => {
		if (!openMenu) return undefined;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				const trigger = triggerRefs.current.get(openMenu.id);
				setOpenMenu(null);
				trigger?.focus();
			}
		};
		const handlePointerDown = (event: MouseEvent) => {
			const trigger = triggerRefs.current.get(openMenu.id);
			const target = event.target as Node | null;
			if (
				menuRef.current?.contains(target) ||
				trigger?.contains(target)
			) {
				return;
			}
			setOpenMenu(null);
		};
		const handleScrollOrResize = () => setOpenMenu(null);
		document.addEventListener("keydown", handleKeyDown);
		document.addEventListener("mousedown", handlePointerDown);
		window.addEventListener("scroll", handleScrollOrResize, true);
		window.addEventListener("resize", handleScrollOrResize);
		return () => {
			document.removeEventListener("keydown", handleKeyDown);
			document.removeEventListener("mousedown", handlePointerDown);
			window.removeEventListener("scroll", handleScrollOrResize, true);
			window.removeEventListener("resize", handleScrollOrResize);
		};
	}, [openMenu]);

	const toggleRowMenu = (itemId: string, buttonEl: HTMLButtonElement) => {
		if (openMenu?.id === itemId) {
			setOpenMenu(null);
			return;
		}
		const rect = buttonEl.getBoundingClientRect();
		setOpenMenu({
			id: itemId,
			top: Math.min(rect.bottom + 6, window.innerHeight - 220),
			right: Math.max(12, window.innerWidth - rect.right),
		});
	};

	const activeMenuItem = openMenu
		? records.find((entry) => entry.id === openMenu.id) ?? null
		: null;

	return (
		<Card>
			<CardHeader
				title="Submission Queue"
				description="Queue of customer Sell submissions from the public website."
			/>

			<div className={shared.tableWrap}>
				<table className={`${shared.table} ${shared.tableCompact} ${shared.tableMin980}`}>
					<thead>
						<tr className={shared.tableHeadRow}>
							<th scope="col" className={shared.th}>S.No</th>
							<th scope="col" className={shared.th}>Request ID</th>
							<th scope="col" className={shared.th}>Customer Name</th>
							<th scope="col" className={shared.th}>Contact Number</th>
							<th scope="col" className={shared.th}>Vehicle Make / Model</th>
							<th scope="col" className={shared.th}>Registration No.</th>
							<th scope="col" className={shared.th}>Expected Price</th>
							<th scope="col" className={shared.th}>Submission Date</th>
							<th scope="col" className={shared.th}>Status</th>
							<th scope="col" className={shared.th}>Latest Note</th>
							<th scope="col" className={shared.thRight}>Actions</th>
						</tr>
					</thead>
					<tbody>
						{records.length === 0 ? (
							<tr>
								<td colSpan={11} className={shared.emptyCell}>
									<div className={shared.emptyBox}>
										<span aria-hidden="true" className={shared.emptyIcon}>
											{isLoading ? (
												<Clock size={20} />
											) : loadError ? (
												<AlertCircle size={20} />
											) : (
												<CarFront size={20} />
											)}
										</span>
										<p className={shared.emptyTitle}>
											{!isBackendConnected
												? "Sell Requests API not connected"
												: isLoading
													? "Loading sell submissions…"
													: loadError
														? "Unable to load sell submissions"
														: "No matching sell requests"}
										</p>
										<p className={shared.emptyDesc}>
											{!isBackendConnected
												? "Customer Sell submissions will appear here once the backend API and database are connected."
												: isLoading
													? "Fetching customer submissions from the backend."
													: loadError
														? loadError.message
														: "Try adjusting your search or filter criteria."}
										</p>
									</div>
								</td>
							</tr>
						) : (
							records.map((item, idx) => {
								const sNo = getSerialNumber(currentPage, pageSize, idx);
								const telHref = formatTelHref(item.customer.phone);
								const waHref = formatWhatsAppHref(item.customer.phone);
								const isVehicleAlreadyAdded =
									Boolean(item.linkedVehicleId) ||
									item.status === "Converted to Inventory";
								const canProceedAddVehicle =
									canAddVehicle && isSellRequestEligibleForConversion(item);

								const combinedHistory = item.insights?.combinedCustomerHistory as
									| CombinedHistoryInsight
									| undefined;
								const vehicleInsights = item.insights?.vehicleInsights as
									| VehicleInsight
									| undefined;
								const duplicateWarning = item.insights?.duplicateWarning as
									| DuplicateWarningInsight
									| undefined;
								const prevReqs = Array.isArray(combinedHistory?.previousRequests)
									? combinedHistory.previousRequests
									: [];
								const relReqs = Array.isArray(vehicleInsights?.relatedRequests)
									? vehicleInsights.relatedRequests
									: [];

								return (
									<tr key={item.id} className={shared.tableRow}>
										<td className={`${shared.td} ${shared.tdSecondary}`}>{sNo}</td>
										<td className={`${shared.td} ${shared.tdMono}`}>{item.id}</td>
										<td className={`${shared.td} ${shared.tdPrimary}`}>
											<div>{item.customer.name}</div>
											{(combinedHistory?.isRepeatCustomer ||
												duplicateWarning?.isPossibleDuplicate) && (
												<div className={shared.insightChips}>
													{combinedHistory?.isRepeatCustomer && (
														<button
															type="button"
															className={shared.insightChipBtn}
															onClick={() =>
																onOpenHistory?.({
																	title: `Customer History — ${item.customer.name}`,
																	subtitle: `${combinedHistory.totalPreviousRequests ?? prevReqs.length} previous request(s) from ${formatPhoneDisplay(item.customer.phone)}`,
																	items: prevReqs.map((prev) => ({
																		id: prev.id,
																		status: prev.status,
																		statusVariant: getSellRequestStatusBadgeVariant(
																			prev.status,
																		),
																		isArchived: prev.isArchived,
																		primaryText: `${prev.requestType} · ${prev.vehicleLabel ?? ""}`,
																		secondaryText: `Submitted ${formatIndianDate(prev.submittedAt)}`,
																		to: prev.to,
																	})),
																})
															}
														>
															Repeat Customer ({combinedHistory.totalPreviousRequests ?? prevReqs.length})
														</button>
													)}
													{duplicateWarning?.isPossibleDuplicate && (
														<span
															className={`${shared.insightChipBtn} ${shared.insightChipWarn}`}
															title={`Possible duplicate of ${duplicateWarning.earlierRequestId ?? ""}`}
														>
															Possible Duplicate
														</span>
													)}
												</div>
											)}
										</td>
										<td className={`${shared.td} ${shared.tdMonoSecondary}`}>
											{formatPhoneDisplay(item.customer.phone)}
										</td>
										<td className={shared.td}>
											<div className={shared.tdPrimary}>
												{item.vehicle.brand} {item.vehicle.model}
											</div>
											<div className={shared.tdSub}>
												{[item.vehicle.year, item.vehicle.variant]
													.filter(Boolean)
													.join(" · ") || "—"}
											</div>
											{(vehicleInsights?.isMultipleForVehicle ||
												vehicleInsights?.isSimilarGroup) && (
												<div className={shared.insightChips}>
													<button
														type="button"
														className={shared.insightChipBtn}
														onClick={() =>
															onOpenHistory?.({
																title:
																	vehicleInsights.label ||
																	"Vehicle Request History",
																subtitle:
																	vehicleInsights.matchKind ===
																	"confirmed_registration"
																		? `Confirmed matching registration: ${vehicleInsights.registrationNumber ?? ""}`
																		: "Informational match on brand, model, and year (registration unavailable)",
																items: relReqs.map((rel) => ({
																	id: rel.id,
																	status: rel.status,
																	statusVariant: getSellRequestStatusBadgeVariant(
																		rel.status,
																	),
																	isArchived: rel.isArchived,
																	primaryText: rel.sellerName,
																	secondaryText: `${formatPhoneDisplay(rel.phone)} · ${formatIndianDate(rel.submittedAt)}`,
																	to: `/sell-requests/${encodeURIComponent(rel.id)}`,
																})),
															})
														}
													>
														{vehicleInsights.isMultipleForVehicle
															? `Same Vehicle (${vehicleInsights.totalRequests ?? relReqs.length})`
															: `Similar Vehicle (${vehicleInsights.totalRequests ?? relReqs.length})`}
													</button>
												</div>
											)}
										</td>
										<td className={`${shared.td} ${shared.tdMonoSecondary}`}>
											{item.vehicle.registrationNumber || "Not supplied"}
										</td>
										<td className={`${shared.td} ${shared.tdPrimary}`}>
											{typeof item.vehicle.expectedPrice === "number" &&
											Number.isFinite(item.vehicle.expectedPrice)
												? formatInr(item.vehicle.expectedPrice)
												: item.vehicle.expectedPrice || "—"}
										</td>
										<td
											className={`${shared.td} ${shared.tdSecondary}`}
											style={{ whiteSpace: "nowrap" }}
										>
											{item.submittedAt
												? formatQueueDate(item.submittedAt)
												: "—"}
										</td>
										<td className={shared.td}>
											<Badge
												variant={getSellRequestStatusBadgeVariant(item.status)}
											>
												{item.status}
											</Badge>
										</td>
										<td className={shared.td}>
											{(() => {
												const ln = item.latestNoteSummary;
												const fuState =
													ln?.activeFollowUp?.followUpState || ln?.followUpState;
												const dotClass =
													fuState === "Overdue"
														? shared.followUpDotOverdue
														: fuState === "Due Today" || fuState === "Pending"
															? shared.followUpDotPending
															: null;
												return (
													<button
														type="button"
														className={shared.latestNoteBtn}
														title={ln ? ln.note : "Add internal note"}
														onClick={() => onOpenNote?.(item)}
													>
														{dotClass && (
															<span
																aria-label={`${fuState} follow-up`}
																className={dotClass}
															/>
														)}
														<span className={shared.latestNotePreview}>
															{ln ? ln.note : "+ Add Note"}
														</span>
													</button>
												);
											})()}
										</td>
										<td className={shared.tdRight}>
											<div className={styles.actionsCluster}>
												<Link
													to={`/sell-requests/${encodeURIComponent(item.id)}`}
													aria-label={`View details for request ${item.id}`}
													className={styles.iconActionLink}
												>
													<Eye size={14} aria-hidden="true" />
													<span>View Details</span>
												</Link>

												{(telHref ||
													waHref ||
													canProceedAddVehicle ||
													(canManageRequests &&
														item.status !== "Rejected" &&
														!isVehicleAlreadyAdded) ||
													canDeleteRequests) && (
													<button
														ref={(el) => {
															if (el) triggerRefs.current.set(item.id, el);
															else triggerRefs.current.delete(item.id);
														}}
														type="button"
														aria-label={`More actions for request ${item.id}`}
														aria-haspopup="menu"
														aria-expanded={openMenu?.id === item.id}
														className={styles.moreActionBtn}
														onClick={(e) => toggleRowMenu(item.id, e.currentTarget)}
													>
														<MoreVertical size={15} aria-hidden="true" />
													</button>
												)}
											</div>
										</td>
									</tr>
								);
							})
						)}
					</tbody>
				</table>
			</div>
			{onPageChange && totalRecords > 0 && (
				<Pagination
					currentPage={currentPage}
					pageSize={pageSize}
					totalItems={totalRecords}
					onPageChange={onPageChange}
					itemLabel="sell requests"
					ariaLabel="Sell requests pagination"
				/>
			)}
			{activeMenuItem &&
				openMenu &&
				createPortal(
					<div
						ref={menuRef}
						role="menu"
						aria-label={`Actions for ${activeMenuItem.id}`}
						className={styles.actionMenu}
						style={{ top: `${openMenu.top}px`, right: `${openMenu.right}px` }}
					>
						{formatTelHref(activeMenuItem.customer.phone) && (
							<a
								role="menuitem"
								href={formatTelHref(activeMenuItem.customer.phone) || undefined}
								className={styles.actionMenuItem}
								onClick={() => setOpenMenu(null)}
							>
								<Phone size={14} aria-hidden="true" />
								<span>Call</span>
							</a>
						)}
						{formatWhatsAppHref(activeMenuItem.customer.phone) && (
							<a
								role="menuitem"
								href={formatWhatsAppHref(activeMenuItem.customer.phone) || undefined}
								target="_blank"
								rel="noopener noreferrer"
								className={styles.actionMenuItem}
								onClick={() => setOpenMenu(null)}
							>
								<MessageCircle size={14} aria-hidden="true" />
								<span>WhatsApp</span>
							</a>
						)}
						{canAddVehicle &&
							isSellRequestEligibleForConversion(activeMenuItem) && (
								<Link
									role="menuitem"
									to={`/vehicles/new?sellRequestId=${encodeURIComponent(activeMenuItem.id)}`}
									className={styles.actionMenuItem}
									onClick={() => setOpenMenu(null)}
								>
									<PlusCircle size={14} aria-hidden="true" />
									<span>Add Vehicle</span>
								</Link>
							)}
						{canManageRequests &&
							activeMenuItem.status !== "Rejected" &&
							!(
								Boolean(activeMenuItem.linkedVehicleId) ||
								activeMenuItem.status === "Converted to Inventory"
							) && (
								<button
									type="button"
									role="menuitem"
									className={styles.actionMenuItem}
									onClick={() => {
										setOpenMenu(null);
										onRejectRequest(activeMenuItem);
									}}
								>
									<Ban size={14} aria-hidden="true" />
									<span>Reject</span>
								</button>
							)}
						{canDeleteRequests && (
							<button
								type="button"
								role="menuitem"
								className={`${styles.actionMenuItem} ${styles.actionMenuDanger}`}
								onClick={() => {
									setOpenMenu(null);
									onDeleteRequest(activeMenuItem);
								}}
							>
								<Trash2 size={14} aria-hidden="true" />
								<span>Delete</span>
							</button>
						)}
					</div>,
					document.body,
				)}
		</Card>
	);
}
