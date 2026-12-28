import { useMemo, useState } from "react";
import { Link } from "react-router";
import { AlertCircle, Eye, Inbox, Lock, RefreshCw } from "lucide-react";
import { useAuth, usePermission } from "../../../app/auth/useAuth";
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	StatePanel,
} from "../../../components/ui";
import { useApiRequest } from "../../../services/useApiRequest";
import shared from "../../../styles/AdminFeature.module.css";
import type { BuyEnquiryRecord } from "../../../types/buyEnquiry";
import type { FinanceEnquiryRecord } from "../../../types/financeEnquiry";
import { BUY_REQUESTS_ENDPOINTS } from "../../buy-requests/services/buyRequestsApi";
import { getBuyRequestStatusVariant } from "../../buy-requests/utils/formatters";
import {
	formatIndianDate,
	getEligibilityBadgeVariant,
} from "../../finance-enquiries/utils/formatters";
import type { NormalizedVehicle } from "../utils/formatters";
import styles from "./VehicleEnquiryHistorySection.module.css";

type LinkedEnquiryItem = {
	id: string;
	customerName?: string;
	customerId?: string;
	normalizedMobile?: string;
	normalizedPhone?: string;
	submittedAt?: string;
	createdAt?: string;
	updatedAt?: string;
	status?: string;
	eligibilityStatus?: string;
	_kind: "buy" | "finance";
	_typeLabel: string;
	_statusLabel: string;
	_detailPath: string;
};

function normalizeRef(value: unknown): string | null {
	const str = String(value ?? "").trim().toUpperCase();
	return str || null;
}

function getEnquiryTimestamp(item: { submittedAt?: string; createdAt?: string; updatedAt?: string }): number {
	const raw = item?.submittedAt || item?.createdAt || item?.updatedAt || "";
	const ms = Date.parse(raw);
	return Number.isFinite(ms) ? ms : 0;
}

function isPendingEnquiry(item: { eligibilityStatus?: string; status?: string }): boolean {
	const status = String(item?.eligibilityStatus ?? item?.status ?? "").trim();
	return status === "Pending Review" || status === "Pending";
}

function getStableCustomerKey(item: {
	customerId?: string;
	normalizedMobile?: string;
	normalizedPhone?: string;
}): string | null {
	const customerId = String(item?.customerId ?? "").trim();
	if (customerId) return `cid:${customerId}`;
	const normalizedPhone = String(
		item?.normalizedMobile ?? item?.normalizedPhone ?? "",
	).trim();
	if (normalizedPhone) return `phone:${normalizedPhone}`;
	return null;
}

export interface VehicleEnquiryHistorySectionProps {
	vehicle: Pick<NormalizedVehicle, "id" | "vehicleId"> | null | undefined;
	embedded?: boolean;
}

export function VehicleEnquiryHistorySection({
	vehicle,
	embedded = false,
}: VehicleEnquiryHistorySectionProps) {
	const { isBackendConnected, user } = useAuth();
	const hasFinanceView = usePermission("enquiries.view");
	const hasBuyView = usePermission("buyRequests.view");
	const canViewFinance = Boolean(user && hasFinanceView);
	const canViewBuy = Boolean(user && hasBuyView);
	const canViewAny = canViewFinance || canViewBuy;
	const [typeFilter, setTypeFilter] = useState<"all" | "buy" | "finance">("all");

	const vehicleRefs = useMemo(() => {
		const refs = new Set<string>();
		const idRef = normalizeRef(vehicle?.id);
		const codeRef = normalizeRef(vehicle?.vehicleId);
		if (idRef) refs.add(idRef);
		if (codeRef) refs.add(codeRef);
		return refs;
	}, [vehicle?.id, vehicle?.vehicleId]);

	const hasReliableVehicleRef = vehicleRefs.size > 0;

	const financeRequest = useApiRequest<{ items?: FinanceEnquiryRecord[]; pagination?: { total?: number } } | FinanceEnquiryRecord[]>(
		"/finance-enquiries",
		{ enabled: isBackendConnected && canViewFinance && hasReliableVehicleRef },
	);
	const buyRequest = useApiRequest<{ items?: BuyEnquiryRecord[]; pagination?: { total?: number } } | BuyEnquiryRecord[]>(
		BUY_REQUESTS_ENDPOINTS.list,
		{ enabled: isBackendConnected && canViewBuy && hasReliableVehicleRef },
	);

	const isLoading =
		(canViewFinance &&
			(financeRequest.status === "loading" || financeRequest.status === "idle")) ||
		(canViewBuy &&
			(buyRequest.status === "loading" || buyRequest.status === "idle"));

	const hasError =
		canViewFinance &&
		financeRequest.status === "error" &&
		(!canViewBuy || buyRequest.status === "error");

	const errorObj = financeRequest.error || buyRequest.error;

	const {
		linkedEnquiries,
		buyCount,
		financeCount,
		isPartialPayload,
		uniqueCustomersCount,
		pendingCount,
	} = useMemo(() => {
		const finItems: FinanceEnquiryRecord[] =
			canViewFinance && financeRequest.status === "success" && financeRequest.data
				? Array.isArray(financeRequest.data)
					? financeRequest.data
					: Array.isArray(financeRequest.data.items)
						? financeRequest.data.items
						: []
				: [];

		const buyItems: BuyEnquiryRecord[] =
			canViewBuy && buyRequest.status === "success" && buyRequest.data
				? Array.isArray(buyRequest.data)
					? buyRequest.data
					: Array.isArray(buyRequest.data.items)
						? buyRequest.data.items
						: []
				: [];

		const finTotalReported =
			!Array.isArray(financeRequest.data) &&
			typeof financeRequest.data?.pagination?.total === "number"
				? financeRequest.data.pagination.total
				: null;
		const buyTotalReported =
			!Array.isArray(buyRequest.data) &&
			typeof buyRequest.data?.pagination?.total === "number"
				? buyRequest.data.pagination.total
				: null;

		const partial =
			(finTotalReported !== null && finTotalReported > finItems.length) ||
			(buyTotalReported !== null && buyTotalReported > buyItems.length);

		const matchedFinance: LinkedEnquiryItem[] = finItems
			.filter((item) => {
				const ref = normalizeRef(item?.selectedCarId ?? item?.vehicleId);
				return Boolean(ref && vehicleRefs.has(ref));
			})
			.map((item) => ({
				...item,
				_kind: "finance",
				_typeLabel: "Finance",
				_statusLabel: item.eligibilityStatus || item.status || "Pending Review",
				_detailPath: `/finance-enquiries/${encodeURIComponent(item.id)}`,
			}));

		const matchedBuy: LinkedEnquiryItem[] = buyItems
			.filter((item) => {
				const ref = normalizeRef(item?.vehicleId);
				return Boolean(ref && vehicleRefs.has(ref));
			})
			.map((item) => ({
				...item,
				_kind: "buy",
				_typeLabel: "Buy Request",
				_statusLabel: item.status || "Pending",
				_detailPath: `/buy-requests/${encodeURIComponent(item.id)}`,
			}));

		const matched = [...matchedBuy, ...matchedFinance].sort(
			(a, b) => getEnquiryTimestamp(b) - getEnquiryTimestamp(a),
		);

		if (partial) {
			return {
				linkedEnquiries: matched,
				buyCount: matchedBuy.length,
				financeCount: matchedFinance.length,
				isPartialPayload: true,
				uniqueCustomersCount: null as number | null,
				pendingCount: null as number | null,
			};
		}

		const customerKeys = new Set<string>();
		let hasMissingIdentity = false;
		let pending = 0;

		for (const item of matched) {
			if (isPendingEnquiry(item)) pending += 1;
			const key = getStableCustomerKey(item);
			if (!key) {
				hasMissingIdentity = true;
			} else {
				customerKeys.add(key);
			}
		}

		return {
			linkedEnquiries: matched,
			buyCount: matchedBuy.length,
			financeCount: matchedFinance.length,
			isPartialPayload: false,
			uniqueCustomersCount: hasMissingIdentity ? null : customerKeys.size,
			pendingCount: pending,
		};
	}, [
		canViewFinance,
		canViewBuy,
		financeRequest.status,
		financeRequest.data,
		buyRequest.status,
		buyRequest.data,
		vehicleRefs,
	]);

	const filteredEnquiries = useMemo(() => {
		if (typeFilter === "buy") {
			return linkedEnquiries.filter((e) => e._kind === "buy");
		}
		if (typeFilter === "finance") {
			return linkedEnquiries.filter((e) => e._kind === "finance");
		}
		return linkedEnquiries;
	}, [linkedEnquiries, typeFilter]);

	const body = (
		<>
			{!canViewAny ? (
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have permission to view customer enquiries."
				/>
			) : !hasReliableVehicleRef ? (
				<StatePanel
					icon={<AlertCircle size={20} />}
					title="Enquiry history unavailable"
					description="A canonical vehicle identifier is missing, so linked customer enquiries cannot be matched safely."
				/>
			) : isLoading ? (
				<div aria-busy="true" aria-label="Loading customer enquiry history">
					<div className={styles.summaryGrid}>
						{[0, 1, 2].map((idx) => (
							<div key={idx} className={styles.summaryCard}>
								<div className={styles.skeletonLine} style={{ width: "60%" }} />
								<div className={styles.skeletonValue} />
							</div>
						))}
					</div>
					<div className={styles.skeletonLine} style={{ width: "100%", height: "3rem" }} />
				</div>
			) : hasError ? (
				<StatePanel
					tone="error"
					icon={<AlertCircle size={20} />}
					title="Unable to load enquiry history."
					description={errorObj?.message || "Please try again."}
					action={
						<Button
							type="button"
							variant="secondary"
							leftIcon={<RefreshCw size={15} aria-hidden="true" />}
							onClick={() => {
								if (canViewFinance) financeRequest.refetch();
								if (canViewBuy) buyRequest.refetch();
							}}
						>
							Try Again
						</Button>
					}
				/>
			) : isPartialPayload ? (
				<StatePanel
					icon={<AlertCircle size={20} />}
					title="Complete enquiry totals unavailable"
					description="The enquiry endpoint returned a partial page, so vehicle totals cannot be calculated reliably."
				/>
			) : (
				<>
					<div className={styles.summaryGrid} aria-label="All linked enquiries summary">
						<div className={styles.summaryCard}>
							<p className={styles.summaryLabel}>Total Enquiries</p>
							<p className={styles.summaryValue}>{linkedEnquiries.length}</p>
						</div>
						<div className={styles.summaryCard}>
							<p className={styles.summaryLabel}>Unique Customers</p>
							{uniqueCustomersCount === null ? (
								<p className={styles.summaryUnavailable}>Unavailable</p>
							) : (
								<p className={styles.summaryValue}>{uniqueCustomersCount}</p>
							)}
						</div>
						<div className={styles.summaryCard}>
							<p className={styles.summaryLabel}>Pending Enquiries</p>
							<p className={styles.summaryValue}>{pendingCount ?? 0}</p>
						</div>
					</div>

					{linkedEnquiries.length === 0 ? (
						<div className={shared.emptyInlineBox}>
							<Inbox
								size={18}
								className={shared.emptyInlineIcon}
								aria-hidden="true"
							/>
							<p className={shared.emptyInlineTitle}>No enquiries yet</p>
							<p className={shared.emptyInlineDesc}>
								Customer enquiries linked to this vehicle will appear here.
							</p>
						</div>
					) : (
						<>
							<div
								className={styles.filterRow}
								role="tablist"
								aria-label="Filter enquiries by type"
							>
								<button
									type="button"
									role="tab"
									aria-selected={typeFilter === "all"}
									className={
										typeFilter === "all"
											? `${styles.filterTab} ${styles.filterTabActive}`
											: styles.filterTab
									}
									onClick={() => setTypeFilter("all")}
								>
									{`All Enquiries (${linkedEnquiries.length})`}
								</button>
								<button
									type="button"
									role="tab"
									aria-selected={typeFilter === "buy"}
									className={
										typeFilter === "buy"
											? `${styles.filterTab} ${styles.filterTabActive}`
											: styles.filterTab
									}
									onClick={() => setTypeFilter("buy")}
								>
									{`Buy Requests (${buyCount})`}
								</button>
								<button
									type="button"
									role="tab"
									aria-selected={typeFilter === "finance"}
									className={
										typeFilter === "finance"
											? `${styles.filterTab} ${styles.filterTabActive}`
											: styles.filterTab
									}
									onClick={() => setTypeFilter("finance")}
								>
									{`Finance (${financeCount})`}
								</button>
							</div>

							<div className={`${shared.tableWrap} ${styles.desktopTableWrap}`}>
								<table className={`${shared.table} ${shared.tableMin640}`}>
									<thead>
										<tr className={shared.tableHeadRow}>
											<th className={shared.th}>Customer / Enquiry ID</th>
											<th className={shared.th}>Enquiry Type</th>
											<th className={shared.th}>Submitted Date</th>
											<th className={shared.th}>Status</th>
											<th className={shared.thRight}>Action</th>
										</tr>
									</thead>
									<tbody>
										{filteredEnquiries.map((item) => {
											const badgeVariant =
												item._kind === "buy"
													? getBuyRequestStatusVariant(item._statusLabel)
													: getEligibilityBadgeVariant(item._statusLabel);
											return (
												<tr key={`${item._kind}-${item.id}`} className={shared.tableRow}>
													<td className={shared.td}>
														<div className={styles.customerCell}>
															<span className={styles.customerName}>
																{item.customerName || "Customer"}
															</span>
															<span className={styles.enquiryId}>{item.id}</span>
														</div>
													</td>
													<td className={shared.td}>{item._typeLabel}</td>
													<td className={shared.td}>
														{formatIndianDate(item.submittedAt || item.createdAt)}
													</td>
													<td className={shared.td}>
														<Badge variant={badgeVariant}>
															{item._statusLabel}
														</Badge>
													</td>
													<td className={shared.tdRight}>
														<Link
															to={item._detailPath}
															className={shared.secondaryLinkBtnSm}
														>
															<Eye size={14} aria-hidden="true" />
															<span>View Enquiry</span>
														</Link>
													</td>
												</tr>
											);
										})}
									</tbody>
								</table>
							</div>

							<div className={styles.mobileList}>
								{filteredEnquiries.map((item) => {
									const badgeVariant =
										item._kind === "buy"
											? getBuyRequestStatusVariant(item._statusLabel)
											: getEligibilityBadgeVariant(item._statusLabel);
									return (
										<div key={`${item._kind}-${item.id}`} className={styles.mobileCard}>
											<div className={styles.mobileCardTop}>
												<div className={styles.customerCell}>
													<span className={styles.customerName}>
														{item.customerName || "Customer"}
													</span>
													<span className={styles.enquiryId}>{item.id}</span>
												</div>
												<Badge variant={badgeVariant}>
													{item._statusLabel}
												</Badge>
											</div>
											<div className={styles.mobileCardMeta}>
												<span>{item._typeLabel}</span>
												<span>
													{formatIndianDate(item.submittedAt || item.createdAt)}
												</span>
											</div>
											<div>
												<Link
													to={item._detailPath}
													className={shared.secondaryLinkBtnSm}
												>
													<Eye size={14} aria-hidden="true" />
													<span>View Enquiry</span>
												</Link>
											</div>
										</div>
									);
								})}
							</div>
						</>
					)}
				</>
			)}
		</>
	);

	if (embedded) {
		return body;
	}

	return (
		<Card>
			<CardHeader
				title="Customer Enquiry History"
				description="Track customer interest for this vehicle."
			/>
			<CardContent>{body}</CardContent>
		</Card>
	);
}
