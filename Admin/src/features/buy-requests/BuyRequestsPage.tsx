import { lazy, Suspense, useMemo, useState } from "react";
import { Link } from "react-router";
import {
	AlertTriangle,
	CheckCircle2,
	Clock,
	Eye,
	Inbox,
	Lock,
	MessageSquare,
	PhoneCall,
	Plus,
	RefreshCw,
	ShoppingBag,
	XCircle,
} from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import {
	Badge,
	Button,
	Card,
	CardHeader,
	Input,
	PageHeader,
	Pagination,
	Select,
	StatePanel,
} from "../../components/ui";
import {
	clampPage,
	DEFAULT_QUEUE_PAGE_SIZE,
	getSerialNumber,
} from "../../components/ui/Pagination";
import { isLocalPreviewMode } from "../../preview/previewMode";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import type { BuyEnquiryRecord } from "../../types/buyEnquiry";
import { OverviewStatCard } from "../dashboard/components/OverviewStatCard";
import { formatQueueDate } from "../enquiries/utils/formatters";
import styles from "./BuyRequestsPage.module.css";
import { BUY_REQUESTS_ENDPOINTS } from "./services/buyRequestsApi";
import {
	BUY_REQUEST_STATUS_OPTIONS,
	extractBuyRequestCollection,
	extractBuyRequestSummary,
	formatFinancePreference,
	formatPhoneDisplay,
	getBuyRequestStatusVariant,
	getFinancePreferenceVariant,
	getVehicleAvailabilityVariant,
} from "./utils/formatters";

const PreviewAddBuyRequestModal =
	import.meta.env.DEV && !import.meta.env.PROD && isLocalPreviewMode
		? lazy(() =>
				import("./components/AddBuyRequestModal").then((mod) => ({
					default: mod.AddBuyRequestModal,
				})),
			)
		: null;

export function BuyRequestsPage() {
	const { isBackendConnected, isPreviewMode, user } = useAuth();
	const hasViewPermission = usePermission("buyRequests.view");
	const hasCustomerHistoryPerm = usePermission("customers.view_history");
	const hasVehicleReadPerm = usePermission("vehicles.read");

	const canView = Boolean(user && hasViewPermission);
	const canViewCustomers = Boolean(user && hasCustomerHistoryPerm);
	const canViewVehicles = Boolean(user && hasVehicleReadPerm);
	const canShowPreviewAddRequest =
		import.meta.env.DEV &&
		!import.meta.env.PROD &&
		isLocalPreviewMode &&
		isPreviewMode &&
		user?.role === "manager";

	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] = useState("All");
	const [vehicleFilter, setVehicleFilter] = useState("All");
	const [currentPage, setCurrentPage] = useState(1);
	const [isAddModalOpen, setIsAddModalOpen] = useState(false);

	const { status, data, error, refetch } = useApiRequest(
		BUY_REQUESTS_ENDPOINTS.list,
		{ enabled: isBackendConnected && canView },
	);

	const items = useMemo<BuyEnquiryRecord[]>(() => {
		if (!isBackendConnected || status !== "success") return [];
		const list = extractBuyRequestCollection(data);
		return [...list].sort((a, b) => {
			const timeA = Date.parse(a.submittedAt || a.createdAt || "") || 0;
			const timeB = Date.parse(b.submittedAt || b.createdAt || "") || 0;
			return timeB - timeA || String(a.id).localeCompare(String(b.id));
		});
	}, [isBackendConnected, status, data]);

	const summary = useMemo(() => {
		if (!isBackendConnected || status !== "success") {
			return {
				total: null,
				pending: null,
				contacted: null,
				interested: null,
				closed: null,
			};
		}
		return extractBuyRequestSummary(data, items);
	}, [isBackendConnected, status, data, items]);

	const vehicleOptions = useMemo(() => {
		const map = new Map<string, string>();
		for (const item of items) {
			if (item.vehicleId && !map.has(item.vehicleId)) {
				map.set(
					item.vehicleId,
					item.vehicleLabel
						? `${item.vehicleLabel} (${item.vehicleId})`
						: item.vehicleId,
				);
			}
		}
		return Array.from(map.entries()).map(([value, label]) => ({
			value,
			label,
		}));
	}, [items]);

	const filtered = useMemo(() => {
		const q = search.trim().toLowerCase();
		return items.filter((item) => {
			const itemStatus = item.status || "Pending";
			if (statusFilter !== "All" && itemStatus !== statusFilter) {
				return false;
			}
			if (vehicleFilter !== "All" && item.vehicleId !== vehicleFilter) {
				return false;
			}
			if (!q) return true;
			return (
				String(item.id ?? "").toLowerCase().includes(q) ||
				String(item.customerName ?? "").toLowerCase().includes(q) ||
				String(item.mobileNumber ?? item.phone ?? "")
					.toLowerCase()
					.includes(q) ||
				String(item.normalizedMobile ?? "").toLowerCase().includes(q) ||
				String(item.vehicleLabel ?? "").toLowerCase().includes(q) ||
				String(item.vehicleId ?? "").toLowerCase().includes(q)
			);
		});
	}, [items, search, statusFilter, vehicleFilter]);

	const safePage = clampPage(
		currentPage,
		filtered.length,
		DEFAULT_QUEUE_PAGE_SIZE,
	);

	const paginated = useMemo(() => {
		const start = (safePage - 1) * DEFAULT_QUEUE_PAGE_SIZE;
		return filtered.slice(start, start + DEFAULT_QUEUE_PAGE_SIZE);
	}, [filtered, safePage]);

	const hasActiveFilters =
		Boolean(search.trim()) ||
		statusFilter !== "All" ||
		vehicleFilter !== "All";

	if (!canView) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Buy Requests"
					description="Review and manage customer enquiries for available vehicles."
				/>
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have buyRequests.view permission. Contact the dealership Manager for access."
				/>
			</div>
		);
	}

	const isLoading = isBackendConnected && status === "loading";

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Buy Requests"
				description="Review and manage customer enquiries for available vehicles."
				actions={
					canShowPreviewAddRequest ? (
						<Button
							type="button"
							variant="primary"
							leftIcon={<Plus size={16} aria-hidden="true" />}
							onClick={() => setIsAddModalOpen(true)}
						>
							Add Request
						</Button>
					) : undefined
				}
			/>

			<div className={shared.summaryGrid5}>
				<OverviewStatCard
					label="Total Requests"
					value={summary.total}
					icon={ShoppingBag}
					isLoading={isLoading}
				/>
				<OverviewStatCard
					label="Pending"
					value={summary.pending}
					icon={Clock}
					isLoading={isLoading}
				/>
				<OverviewStatCard
					label="Contacted"
					value={summary.contacted}
					icon={PhoneCall}
					isLoading={isLoading}
				/>
				<OverviewStatCard
					label="Interested"
					value={summary.interested}
					icon={CheckCircle2}
					isLoading={isLoading}
				/>
				<OverviewStatCard
					label="Closed"
					value={summary.closed}
					icon={XCircle}
					isLoading={isLoading}
				/>
			</div>

			<Card>
				<CardHeader
					title="All Buy Requests"
					description="Sorted newest first. Click Review to manage customer contact and status."
					action={
						hasActiveFilters ? (
							<Button
								type="button"
								variant="secondary"
								size="sm"
								onClick={() => {
									setSearch("");
									setStatusFilter("All");
									setVehicleFilter("All");
									setCurrentPage(1);
								}}
							>
								Clear Filters
							</Button>
						) : null
					}
				/>

				<div className={shared.filterBar}>
					<div className={shared.filterGrid3}>
						<Input
							label="Search"
							placeholder="Request ID, customer, mobile, or vehicle…"
							value={search}
							onChange={(e) => {
								setSearch(e.target.value);
								setCurrentPage(1);
							}}
						/>
						<Select
							label="Status"
							value={statusFilter}
							onChange={(e) => {
								setStatusFilter(e.target.value);
								setCurrentPage(1);
							}}
							options={[
								{ label: "All Statuses", value: "All" },
								...BUY_REQUEST_STATUS_OPTIONS.map((opt) => ({
									label: opt,
									value: opt,
								})),
							]}
						/>
						<Select
							label="Vehicle"
							value={vehicleFilter}
							onChange={(e) => {
								setVehicleFilter(e.target.value);
								setCurrentPage(1);
							}}
							options={[
								{ label: "All Vehicles", value: "All" },
								...vehicleOptions,
							]}
						/>
					</div>
				</div>

				{isLoading ? (
					<StatePanel
						icon={<Clock size={20} />}
						title="Loading buy requests…"
						description="Fetching vehicle purchase enquiries."
					/>
				) : status === "error" ? (
					<StatePanel
						tone="error"
						icon={<AlertTriangle size={20} />}
						title="Unable to load buy requests"
						description={
							error?.message || "Could not fetch buy requests from the server."
						}
						action={
							<Button
								type="button"
								variant="secondary"
								leftIcon={<RefreshCw size={15} aria-hidden="true" />}
								onClick={() => refetch()}
							>
								Retry
							</Button>
						}
					/>
				) : items.length === 0 ? (
					<StatePanel
						icon={<Inbox size={20} />}
						title="No buy requests yet"
						description="Customer enquiries submitted from Public Website vehicle detail pages will appear here."
					/>
				) : filtered.length === 0 ? (
					<StatePanel
						icon={<MessageSquare size={20} />}
						title="No matching buy requests"
						description="Try clearing or adjusting your search and status filters."
						action={
							<Button
								type="button"
								variant="secondary"
								onClick={() => {
									setSearch("");
									setStatusFilter("All");
									setVehicleFilter("All");
								}}
							>
								Clear Filters
							</Button>
						}
					/>
				) : (
					<>
						<div className={`${shared.tableWrap} ${styles.desktopTable}`}>
							<table className={`${shared.table} ${shared.tableMin920}`}>
								<thead>
									<tr className={shared.tableHeadRow}>
										<th scope="col" className={shared.th}>S.No</th>
										<th scope="col" className={shared.th}>Request ID</th>
										<th scope="col" className={shared.th}>Customer</th>
										<th scope="col" className={shared.th}>Mobile</th>
										<th scope="col" className={shared.th}>Interested Vehicle</th>
										<th scope="col" className={shared.th}>Finance</th>
										<th scope="col" className={shared.th}>Submitted Date</th>
										<th scope="col" className={shared.th}>Status</th>
										<th scope="col" className={shared.thRight}>Action</th>
									</tr>
								</thead>
								<tbody>
									{paginated.map((item, idx) => {
										const reqStatus = item.status || "Pending";
										const mobileRaw = item.mobileNumber ?? item.phone ?? "";
										const financePref = formatFinancePreference(item.financeRequired);
										const sNo = getSerialNumber(
											safePage,
											DEFAULT_QUEUE_PAGE_SIZE,
											idx,
										);
										return (
											<tr key={item.id} className={shared.tableRow}>
												<td className={`${shared.td} ${shared.tdSecondary}`}>
													{sNo}
												</td>
												<td className={`${shared.td} ${shared.tdMono}`}>
													<Link
														to={`/buy-requests/${encodeURIComponent(item.id)}`}
														className={shared.rowLink}
													>
														{item.id}
													</Link>
												</td>
												<td className={shared.td}>
													<div className={shared.tdStack}>
														<span className={shared.tdPrimary}>
															{item.customerName || "—"}
														</span>
														{item.customerId && canViewCustomers && (
															<Link
																to={`/customers/${encodeURIComponent(item.customerId)}`}
																className={shared.tdSub}
															>
																Customer History ({item.customerId})
															</Link>
														)}
														{item.hasNameMismatch && (
															<span className={shared.insightChipWarn}>
																Shared Mobile / Name Check
															</span>
														)}
													</div>
												</td>
												<td className={`${shared.td} ${shared.tdMonoSecondary}`}>
													{formatPhoneDisplay(mobileRaw)}
												</td>
												<td className={shared.td}>
													<div className={shared.tdStack}>
														{item.vehicleId && canViewVehicles ? (
															<Link
																to={`/vehicles/${encodeURIComponent(item.vehicleId)}`}
																className={shared.rowLink}
															>
																{item.vehicleLabel || item.vehicleId}
															</Link>
														) : (
															<span className={shared.tdPrimary}>
																{item.vehicleLabel || item.vehicleId || "—"}
															</span>
														)}
														<div className={shared.inlineBadges}>
															{item.vehicleId && (
																<span className={shared.tdSub}>
																	{item.vehicleId}
																</span>
															)}
															{item.vehicleAvailability &&
																item.vehicleAvailability !== "Available" && (
																	<Badge
																		variant={getVehicleAvailabilityVariant(
																			item.vehicleAvailability,
																		)}
																	>
																		{item.vehicleAvailability}
																	</Badge>
																)}
														</div>
													</div>
												</td>
												<td className={shared.td}>
													{financePref ? (
														<Badge
															variant={getFinancePreferenceVariant(financePref)}
															title={
																financePref === "Yes"
																	? "Customer is interested in finance."
																	: "Customer is not interested in finance."
															}
														>
															{financePref}
														</Badge>
													) : (
														<span className={shared.tdSecondary}>—</span>
													)}
												</td>
												<td
													className={`${shared.td} ${shared.tdSecondary}`}
													style={{ whiteSpace: "nowrap" }}
												>
													{formatQueueDate(item.submittedAt)}
												</td>
												<td className={shared.td}>
													<Badge variant={getBuyRequestStatusVariant(reqStatus)}>
														{reqStatus}
													</Badge>
												</td>
												<td className={shared.tdRight}>
													<Link
														to={`/buy-requests/${encodeURIComponent(item.id)}`}
														className={shared.actionLink}
													>
														<Eye size={15} aria-hidden="true" />
														<span>View</span>
													</Link>
												</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>

						<div className={styles.mobileCards}>
							{paginated.map((item, idx) => {
								const reqStatus = item.status || "Pending";
								const mobileRaw = item.mobileNumber ?? item.phone ?? "";
								const financePref = formatFinancePreference(item.financeRequired);
								const sNo = getSerialNumber(
									safePage,
									DEFAULT_QUEUE_PAGE_SIZE,
									idx,
								);
								return (
									<div key={item.id} className={styles.mobileCard}>
										<div className={styles.mobileCardTop}>
											<div>
												<span className={styles.mobileCardId}>
													#{sNo} · {item.id}
												</span>
												<p className={styles.mobileCardTitle}>
													{item.customerName || "—"}
												</p>
											</div>
											<Badge variant={getBuyRequestStatusVariant(reqStatus)}>
												{reqStatus}
											</Badge>
										</div>

										<div className={styles.mobileCardMeta}>
											<div>
												<span className={styles.mobileCardLabel}>Mobile</span>
												<span>{formatPhoneDisplay(mobileRaw)}</span>
											</div>
											<div>
												<span className={styles.mobileCardLabel}>Submitted</span>
												<span>{formatQueueDate(item.submittedAt)}</span>
											</div>
											<div>
												<span className={styles.mobileCardLabel}>Finance</span>
												<span>
													{financePref ? (
														<Badge variant={getFinancePreferenceVariant(financePref)}>
															{financePref}
														</Badge>
													) : (
														"—"
													)}
												</span>
											</div>
											<div style={{ gridColumn: "1 / -1" }}>
												<span className={styles.mobileCardLabel}>Vehicle</span>
												<span>
													{item.vehicleLabel || item.vehicleId || "—"}
													{item.vehicleId ? ` (${item.vehicleId})` : ""}
												</span>
											</div>
										</div>

										<div className={styles.mobileCardFooter}>
											{item.vehicleAvailability && (
												<Badge
													variant={getVehicleAvailabilityVariant(
														item.vehicleAvailability,
													)}
												>
													{item.vehicleAvailability}
												</Badge>
											)}
											<Link
												to={`/buy-requests/${encodeURIComponent(item.id)}`}
												className={shared.actionLink}
											>
												<Eye size={15} aria-hidden="true" />
												<span>View Details</span>
											</Link>
										</div>
									</div>
								);
							})}
						</div>

						<Pagination
							currentPage={safePage}
							pageSize={DEFAULT_QUEUE_PAGE_SIZE}
							totalItems={filtered.length}
							onPageChange={setCurrentPage}
							itemLabel="buy requests"
							ariaLabel="Buy requests pagination"
						/>
					</>
				)}
			</Card>

			{canShowPreviewAddRequest && PreviewAddBuyRequestModal && (
				<Suspense fallback={null}>
					<PreviewAddBuyRequestModal
						open={isAddModalOpen}
						onClose={() => setIsAddModalOpen(false)}
					/>
				</Suspense>
			)}
		</div>
	);
}
