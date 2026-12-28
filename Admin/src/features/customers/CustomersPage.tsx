import { useMemo, useState } from "react";
import { Link } from "react-router";
import { AlertTriangle, Clock, Lock, Search, ServerOff, Users } from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import {
	Badge,
	Button,
	Card,
	CardContent,
	Input,
	PageHeader,
	Select,
	StatePanel,
} from "../../components/ui";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import type { CustomerListResponse } from "../../types/customer";
import {
	formatIndianDate,
	formatPhoneDisplay,
} from "../enquiries/utils/formatters";

const SORT_OPTIONS = [
	{ value: "latest", label: "Latest Enquiry" },
	{ value: "oldest", label: "Oldest Enquiry" },
	{ value: "total_desc", label: "Most Enquiries" },
	{ value: "name_asc", label: "Customer Name (A–Z)" },
];

export function CustomersPage() {
	const { isBackendConnected, user } = useAuth();
	const hasCustomersView = usePermission("customers.view");
	const canViewCustomers = Boolean(user && hasCustomersView);

	const [search, setSearch] = useState("");
	const [sort, setSort] = useState("latest");
	const [page, setPage] = useState(1);

	const endpoint = useMemo(() => {
		const params = new URLSearchParams({
			search: search.trim(),
			sort,
			page: String(page),
			limit: "20",
		});
		return `/api/admin/customers?${params.toString()}`;
	}, [search, sort, page]);

	const { status, data, error, refetch } = useApiRequest<CustomerListResponse>(
		endpoint,
		{ enabled: isBackendConnected && canViewCustomers },
	);

	if (!canViewCustomers) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Customer History"
					description="Unified repeat-customer identities across Sell Requests and Finance Enquiries."
				/>
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have customers.view permission. Contact the dealership Manager for access."
				/>
			</div>
		);
	}

	const items = Array.isArray(data?.items) ? data.items : [];
	const summary = data?.summary ?? {
		totalCustomers: 0,
		repeatCustomers: 0,
		nameMismatches: 0,
	};
	const pagination = data?.pagination ?? { total: 0, page: 1, totalPages: 1 };

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Customer History"
				description="Repeat-customer identities matched by normalized mobile number across Sell Requests and Finance Enquiries."
			/>

			<div className={shared.summaryGrid}>
				<Card>
					<CardContent>
						<div className={shared.statLabel}>Total Customers</div>
						<div className={shared.statValue}>{summary.totalCustomers}</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent>
						<div className={shared.statLabel}>Repeat Customers</div>
						<div className={shared.statValue}>{summary.repeatCustomers}</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent>
						<div className={shared.statLabel}>Name Mismatch Flags</div>
						<div className={shared.statValue}>{summary.nameMismatches}</div>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardContent>
					<div className={shared.filterBar}>
						<div className={shared.searchWrap}>
							<Search size={16} className={shared.searchIcon} aria-hidden="true" />
							<Input
								aria-label="Search customers"
								placeholder="Search by Customer ID, name, or 10-digit mobile..."
								value={search}
								onChange={(e) => {
									setSearch(e.target.value);
									setPage(1);
								}}
							/>
						</div>
						<Select
							aria-label="Sort customers"
							value={sort}
							options={SORT_OPTIONS}
							onChange={(e) => {
								setSort(e.target.value);
								setPage(1);
							}}
						/>
					</div>
				</CardContent>
			</Card>

			{status === "loading" ? (
				<StatePanel
					icon={<Clock size={20} />}
					title="Loading customers…"
					description="Fetching customer identities from the backend."
				/>
			) : status === "error" ? (
				<StatePanel
					tone="error"
					icon={<ServerOff size={20} />}
					title="Unable to load customers"
					description={error?.message || "Please check backend connectivity."}
					action={
						<Button type="button" variant="secondary" onClick={refetch}>
							Retry
						</Button>
					}
				/>
			) : items.length === 0 ? (
				<StatePanel
					icon={<Users size={20} />}
					title="No matching customers"
					description={
						search.trim()
							? "Try clearing or changing your search query."
							: "No Sell Requests or Finance Enquiries have been linked yet."
					}
				/>
			) : (
				<Card>
					<div className={shared.tableWrap}>
						<table className={`${shared.table} ${shared.tableMin920}`}>
							<thead>
								<tr className={shared.tableHeadRow}>
									<th className={shared.th}>Customer ID</th>
									<th className={shared.th}>Customer Name</th>
									<th className={shared.th}>Mobile</th>
									<th className={shared.th}>Enquiries</th>
									<th className={shared.th}>Sell</th>
									<th className={shared.th}>Finance</th>
									<th className={shared.th}>Latest Enquiry</th>
									<th className={shared.thRight}>Action</th>
								</tr>
							</thead>
							<tbody>
								{items.map((c) => (
									<tr key={c.customerId} className={shared.tableRow}>
										<td className={`${shared.td} ${shared.monoCell}`}>
											<Link
												to={`/customers/${encodeURIComponent(c.customerId)}`}
												className={shared.rowLink}
											>
												{c.customerId}
											</Link>
										</td>
										<td className={shared.td}>
											<div className={shared.tdPrimary}>{c.primaryName}</div>
											{(c.isRepeatCustomer || c.hasNameMismatch) && (
												<div className={shared.insightChips}>
													{c.isRepeatCustomer && (
														<Badge variant="accent">Repeat Customer</Badge>
													)}
													{c.hasNameMismatch && (
														<Badge variant="accent">
															<AlertTriangle size={12} aria-hidden="true" />
															<span>Name Mismatch</span>
														</Badge>
													)}
												</div>
											)}
										</td>
										<td className={`${shared.td} ${shared.tdMonoSecondary}`}>
											{formatPhoneDisplay(c.normalizedMobile)}
										</td>
										<td className={`${shared.td} ${shared.tdPrimary}`}>
											{c.totalEnquiries}
										</td>
										<td className={`${shared.td} ${shared.tdSecondary}`}>
											{c.sellCount ?? 0}
										</td>
										<td className={`${shared.td} ${shared.tdSecondary}`}>
											{c.financeCount ?? 0}
										</td>
										<td
											className={`${shared.td} ${shared.tdSecondary}`}
											style={{ whiteSpace: "nowrap" }}
										>
											{formatIndianDate(c.latestEnquiryAt ?? c.lastEnquiryAt)}
										</td>
										<td className={shared.tdRight}>
											<Link
												to={`/customers/${encodeURIComponent(c.customerId)}`}
												className={shared.actionLink}
											>
												View History
											</Link>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>

					{pagination.totalPages > 1 && (
						<CardContent>
							<div
								style={{
									display: "flex",
									justifyContent: "space-between",
									alignItems: "center",
									gap: "12px",
									flexWrap: "wrap",
								}}
							>
								<span>
									Page {pagination.page} of {pagination.totalPages} (
									{pagination.total} customers)
								</span>
								<div style={{ display: "flex", gap: "8px" }}>
									<Button
										type="button"
										variant="secondary"
										size="sm"
										disabled={page <= 1}
										onClick={() => setPage((p) => Math.max(1, p - 1))}
									>
										Previous
									</Button>
									<Button
										type="button"
										variant="secondary"
										size="sm"
										disabled={page >= pagination.totalPages}
										onClick={() => setPage((p) => p + 1)}
									>
										Next
									</Button>
								</div>
							</div>
						</CardContent>
					)}
				</Card>
			)}
		</div>
	);
}
