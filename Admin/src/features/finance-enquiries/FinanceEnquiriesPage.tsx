import { useMemo, useState } from "react";
import { Link } from "react-router";
import {
	CheckCircle2,
	Clock,
	Eye,
	Landmark,
	Lock,
	XCircle,
} from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import {
	AddNoteModal,
	Badge,
	Card,
	CardHeader,
	Input,
	PageHeader,
	Pagination,
	RequestInsightsModal,
	Select,
	StatePanel,
} from "../../components/ui";
import {
	clampPage,
	DEFAULT_QUEUE_PAGE_SIZE,
	getSerialNumber,
} from "../../components/ui/Pagination";
import type { RequestInsightItem } from "../../components/ui/RequestInsightsModal";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import type { CombinedCustomerHistoryData } from "../../components/ui/CustomerHistoryAccordion";
import type { FinanceEnquiryRecord } from "../../types/financeEnquiry";
import { formatQueueDate } from "../enquiries/utils/formatters";
import { OverviewStatCard } from "../dashboard/components/OverviewStatCard";
import {
	ELIGIBILITY_STATUS_OPTIONS,
	extractFinanceEnquiryCollection,
	extractFinanceSummary,
	FINANCE_TYPE_OPTIONS,
	formatIndianDate,
	formatPhoneDisplay,
	getContactBadgeVariant,
	getEligibilityBadgeVariant,
	getFinanceType,
	getFinanceTypeBadgeVariant,
} from "./utils/formatters";

interface HistoryModalState {
	title: string;
	subtitle?: string;
	items: RequestInsightItem[];
}

export function FinanceEnquiriesPage() {
	const { isBackendConnected, user } = useAuth();
	const hasViewPermission = usePermission("enquiries.view");
	const hasManagePermission = usePermission("enquiries.manage");
	const canView = Boolean(user && hasViewPermission);
	const canManage = Boolean(user && hasManagePermission);
	const [search, setSearch] = useState("");
	const [financeTypeFilter, setFinanceTypeFilter] = useState("All");
	const [eligibilityFilter, setEligibilityFilter] = useState("All");
	const [currentPage, setCurrentPage] = useState(1);
	const [historyModal, setHistoryModal] = useState<HistoryModalState | null>(null);
	const [noteTarget, setNoteTarget] = useState<FinanceEnquiryRecord | null>(null);

	const { status, data, error, refetch } = useApiRequest("/finance-enquiries", {
		enabled: isBackendConnected && canView,
	});

	const items = useMemo<FinanceEnquiryRecord[]>(() => {
		if (!isBackendConnected || status !== "success") return [];
		const list = extractFinanceEnquiryCollection(data);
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
				pendingReview: null,
				eligible: null,
				notEligible: null,
			};
		}
		return extractFinanceSummary(data);
	}, [isBackendConnected, status, data]);

	const filtered = useMemo(() => {
		const q = search.trim().toLowerCase();
		return items.filter((item) => {
			if (
				financeTypeFilter !== "All" &&
				getFinanceType(item) !== financeTypeFilter
			) {
				return false;
			}
			if (
				eligibilityFilter !== "All" &&
				item.eligibilityStatus !== eligibilityFilter
			) {
				return false;
			}
			if (!q) return true;
			return (
				String(item.customerName ?? "").toLowerCase().includes(q) ||
				String(item.phone ?? "").toLowerCase().includes(q) ||
				String(item.id ?? "").toLowerCase().includes(q) ||
				String(item.carLabel ?? "").toLowerCase().includes(q) ||
				String(item.selectedCarId ?? "").toLowerCase().includes(q)
			);
		});
	}, [items, search, financeTypeFilter, eligibilityFilter]);

	const safePage = clampPage(
		currentPage,
		filtered.length,
		DEFAULT_QUEUE_PAGE_SIZE,
	);

	const paginated = useMemo(() => {
		const start = (safePage - 1) * DEFAULT_QUEUE_PAGE_SIZE;
		return filtered.slice(start, start + DEFAULT_QUEUE_PAGE_SIZE);
	}, [filtered, safePage]);

	if (!canView) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Finance Enquiries"
					description="Review customer finance applications and follow-up status."
				/>
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have enquiries.view permission. Contact the dealership Manager for access."
				/>
			</div>
		);
	}

	const isLoading = isBackendConnected && status === "loading";

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Finance Enquiries"
				description="Review customer finance applications, eligibility status, and follow-up actions."
			/>

			<section aria-label="Finance enquiry summary" className={shared.summaryGrid4}>
				<OverviewStatCard
					label="Total Finance Enquiries"
					value={summary.total}
					icon={Landmark}
					isLoading={isLoading}
					error={error}
				/>
				<OverviewStatCard
					label="Pending Review"
					value={summary.pendingReview}
					icon={Clock}
					isLoading={isLoading}
					error={error}
				/>
				<OverviewStatCard
					label="Eligible"
					value={summary.eligible}
					icon={CheckCircle2}
					isLoading={isLoading}
					error={error}
				/>
				<OverviewStatCard
					label="Not Eligible"
					value={summary.notEligible}
					icon={XCircle}
					isLoading={isLoading}
					error={error}
				/>
			</section>

			<Card>
				<CardHeader
					title="Finance Enquiry Queue"
					description="Submitted finance assistance applications from the public website."
				/>
				<div className={shared.filterGrid3} style={{ padding: "0 1.25rem 1rem" }}>
					<Input
						label="Search"
						placeholder="Customer name, phone, ID, or vehicle…"
						value={search}
						onChange={(e) => {
							setSearch(e.target.value);
							setCurrentPage(1);
						}}
					/>
					<Select
						label="Enquiry Type"
						value={financeTypeFilter}
						onChange={(e) => {
							setFinanceTypeFilter(e.target.value);
							setCurrentPage(1);
						}}
						options={[
							{ label: "All finance types", value: "All" },
							...FINANCE_TYPE_OPTIONS.map((t) => ({ label: t, value: t })),
						]}
					/>
					<Select
						label="Eligibility Status"
						value={eligibilityFilter}
						onChange={(e) => {
							setEligibilityFilter(e.target.value);
							setCurrentPage(1);
						}}
						options={[
							{ label: "All", value: "All" },
							...ELIGIBILITY_STATUS_OPTIONS.map((s) => ({ label: s, value: s })),
						]}
					/>
				</div>

				<div className={shared.tableWrap}>
					<table className={`${shared.table} ${shared.tableCompact} ${shared.tableMin920}`}>
						<thead>
							<tr className={shared.tableHeadRow}>
								<th scope="col" className={shared.th}>S.No</th>
								<th scope="col" className={shared.th}>Request ID</th>
								<th scope="col" className={shared.th}>Customer</th>
								<th scope="col" className={shared.th}>Type</th>
								<th scope="col" className={shared.th}>Phone</th>
								<th scope="col" className={shared.th}>Vehicle</th>
								<th scope="col" className={shared.th}>Eligibility</th>
								<th scope="col" className={shared.th}>Contact Status</th>
								<th scope="col" className={shared.th}>Submitted Date</th>
								<th scope="col" className={shared.th}>Latest Note</th>
								<th scope="col" className={shared.thRight}>Actions</th>
							</tr>
						</thead>
						<tbody>
							{paginated.length === 0 ? (
								<tr>
									<td colSpan={11} className={shared.emptyCell}>
										<div className={shared.emptyBox}>
											<p className={shared.emptyTitle}>
												{!isBackendConnected
													? "Backend API not connected"
													: isLoading
														? "Loading finance enquiries…"
														: error
															? "Unable to load finance enquiries"
															: "No finance enquiries found"}
											</p>
										</div>
									</td>
								</tr>
							) : (
								paginated.map((item, idx) => {
									const sNo = getSerialNumber(
										safePage,
										DEFAULT_QUEUE_PAGE_SIZE,
										idx,
									);
									const financeType = getFinanceType(item);
									const combinedHistory = item.insights?.combinedCustomerHistory as
										| (CombinedCustomerHistoryData & { totalPreviousRequests?: number })
										| undefined;
									const vehicleInsights = item.insights?.vehicleInsights;
									const duplicateWarning = item.insights?.duplicateWarning;
									const prevRequests = Array.isArray(combinedHistory?.previousRequests)
										? combinedHistory.previousRequests
										: [];

									return (
										<tr key={item.id} className={shared.tableRow}>
											<td className={`${shared.td} ${shared.tdSecondary}`}>{sNo}</td>
											<td className={`${shared.td} ${shared.tdMono}`}>
												<Link
													to={`/finance-enquiries/${encodeURIComponent(item.id)}`}
													className={shared.rowLink}
												>
													{item.id}
												</Link>
											</td>
											<td className={`${shared.td} ${shared.tdPrimary}`}>
												<div className={shared.tdStack}>
													<span>{item.customerName}</span>
													{(combinedHistory?.isRepeatCustomer ||
														duplicateWarning?.isPossibleDuplicate) && (
														<div className={shared.insightChips}>
															{combinedHistory?.isRepeatCustomer && (
																<button
																	type="button"
																	className={shared.insightChipBtn}
																	onClick={() =>
																		setHistoryModal({
																			title: `Customer History — ${item.customerName}`,
																			subtitle: `${combinedHistory.totalPreviousRequests ?? prevRequests.length} previous request(s) from ${formatPhoneDisplay(item.phone)}`,
																			items: prevRequests.map((prev) => ({
																				id: prev.id,
																				status: prev.status,
																				statusVariant: getEligibilityBadgeVariant(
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
																	Repeat Customer (
																	{combinedHistory.totalPreviousRequests ?? prevRequests.length})
																</button>
															)}
															{duplicateWarning?.isPossibleDuplicate && (
																<span
																	className={`${shared.insightChipBtn} ${shared.insightChipWarn}`}
																	title={`Possible duplicate of ${duplicateWarning.earlierRequestId}`}
																>
																	Possible Duplicate
																</span>
															)}
														</div>
													)}
												</div>
											</td>
											<td className={shared.td}>
												<Badge
													variant={getFinanceTypeBadgeVariant(financeType)}
													title={financeType}
												>
													{financeType === "Vehicle-Specific Finance Enquiry"
														? "Vehicle-Specific"
														: "General"}
												</Badge>
											</td>
											<td className={`${shared.td} ${shared.tdMonoSecondary}`}>
												{formatPhoneDisplay(item.phone)}
											</td>
											<td className={`${shared.td} ${shared.tdSecondary}`}>
												{item.selectedCarId ? (
													<div className={shared.tdStack}>
														<span
															className={shared.tdTruncate}
															title={item.carLabel || item.selectedCarId}
														>
															{item.carLabel || item.selectedCarId}
														</span>
														<span className={shared.tdSub}>{item.selectedCarId}</span>
														{vehicleInsights?.isMultipleForVehicle && (
															<div className={shared.insightChips}>
																<button
																	type="button"
																	className={shared.insightChipBtn}
																	onClick={() =>
																		setHistoryModal({
																			title:
																				vehicleInsights.label ||
																				`${item.carLabel} — Finance Enquiries`,
																			subtitle: `All enquiries for vehicle ${vehicleInsights.selectedCarId}`,
																			items: vehicleInsights.relatedRequests.map((rel) => ({
																				id: rel.id,
																				status: rel.eligibilityStatus,
																				statusVariant: getEligibilityBadgeVariant(
																					rel.eligibilityStatus,
																				),
																				primaryText: rel.customerName,
																				secondaryText: `${formatPhoneDisplay(rel.phone)} · ${formatIndianDate(rel.submittedAt)}`,
																				to: `/finance-enquiries/${encodeURIComponent(rel.id)}`,
																			})),
																		})
																	}
																>
																	{vehicleInsights.totalRequests} Finance Enquiries
																</button>
															</div>
														)}
													</div>
												) : (
													"No vehicle selected"
												)}
											</td>
											<td className={shared.td}>
												<Badge variant={getEligibilityBadgeVariant(item.eligibilityStatus)}>
													{item.eligibilityStatus}
												</Badge>
											</td>
											<td className={shared.td}>
												<Badge variant={getContactBadgeVariant(item.contactStatus)}>
													{item.contactStatus || "New"}
												</Badge>
											</td>
											<td
												className={`${shared.td} ${shared.tdSecondary}`}
												style={{ whiteSpace: "nowrap" }}
											>
												{formatQueueDate(item.submittedAt)}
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
															onClick={() => setNoteTarget(item)}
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
												<Link
													to={`/finance-enquiries/${encodeURIComponent(item.id)}`}
													className={shared.actionLink}
												>
													<Eye size={15} aria-hidden="true" />
													<span>Review</span>
												</Link>
											</td>
										</tr>
									);
								})
							)}
						</tbody>
					</table>
				</div>

				<Pagination
					currentPage={safePage}
					pageSize={DEFAULT_QUEUE_PAGE_SIZE}
					totalItems={filtered.length}
					onPageChange={setCurrentPage}
					itemLabel="finance enquiries"
					ariaLabel="Finance enquiries pagination"
				/>
			</Card>

			<RequestInsightsModal
				open={Boolean(historyModal)}
				title={historyModal?.title || ""}
				subtitle={historyModal?.subtitle || ""}
				items={historyModal?.items || []}
				onClose={() => setHistoryModal(null)}
			/>

			<AddNoteModal
				open={Boolean(noteTarget)}
				requestLabel={
					noteTarget
						? `${noteTarget.id} · ${noteTarget.customerName}`
						: ""
				}
				notesEndpoint={
					noteTarget
						? `/finance-enquiries/${encodeURIComponent(noteTarget.id)}/notes`
						: ""
				}
				latestNote={noteTarget?.latestNoteSummary ?? null}
				canManage={canManage}
				onClose={() => setNoteTarget(null)}
				onSaved={() => refetch()}
			/>
		</div>
	);
}
