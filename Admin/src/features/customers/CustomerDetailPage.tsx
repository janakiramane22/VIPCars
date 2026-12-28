import { Link, useParams } from "react-router";
import { AlertTriangle, ArrowLeft, Clock, Lock, ServerOff } from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	PageHeader,
	StatePanel,
} from "../../components/ui";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import type { BadgeVariant } from "../../types/common";
import type { CustomerHistoryResponse } from "../../types/customer";
import {
	formatIndianDate,
	formatPhoneDisplay,
} from "../enquiries/utils/formatters";

function getTimelineBadgeVariant(status: string): BadgeVariant {
	if (
		status === "Eligible" ||
		status === "Verified" ||
		status === "Converted to Inventory" ||
		status === "Interested"
	) {
		return "success";
	}
	if (status === "Rejected" || status === "Not Eligible") {
		return "error";
	}
	if (status === "Contacted") {
		return "primary";
	}
	if (status === "Pending" || status === "Pending Review" || status === "Under Review") {
		return "accent";
	}
	return "neutral";
}

export function CustomerDetailPage() {
	const { customerId } = useParams<{ customerId: string }>();
	const { isBackendConnected, user } = useAuth();
	const hasHistoryPerm = usePermission("customers.view_history");
	const canViewHistory = Boolean(user && hasHistoryPerm);

	const { status, data, error, refetch } = useApiRequest<CustomerHistoryResponse>(
		customerId
			? `/api/admin/customers/${encodeURIComponent(customerId)}/history`
			: null,
		{ enabled: isBackendConnected && canViewHistory && Boolean(customerId) },
	);

	if (!canViewHistory) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Customer History"
					description="Detailed customer enquiry timeline."
					actions={
						<Link to="/customers" className={shared.secondaryLinkBtn}>
							<ArrowLeft size={16} aria-hidden="true" />
							<span>Back to Customers</span>
						</Link>
					}
				/>
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have customers.view_history permission."
				/>
			</div>
		);
	}

	const customer = data?.customer;
	const timeline = Array.isArray(data?.timeline) ? data.timeline : [];

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title={
					customer
						? `${customer.primaryName} (${customer.customerId})`
						: "Customer History"
				}
				description="Chronological enquiry timeline across permitted Buy Requests, Sell Requests, and Finance Enquiries."
				actions={
					<Link to="/customers" className={shared.secondaryLinkBtn}>
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Customers</span>
					</Link>
				}
			/>

			{status === "loading" ? (
				<StatePanel
					icon={<Clock size={20} />}
					title="Loading customer history…"
					description="Fetching customer profile and permitted timeline."
				/>
			) : status === "error" ? (
				<StatePanel
					tone="error"
					icon={<ServerOff size={20} />}
					title="Unable to load customer history"
					description={error?.message || "Customer record could not be loaded."}
					action={
						<Button type="button" variant="secondary" onClick={refetch}>
							Retry
						</Button>
					}
				/>
			) : customer ? (
				<>
					{customer.hasNameMismatch && (
						<div className={shared.warningBanner} role="alert">
							<AlertTriangle size={18} aria-hidden="true" />
							<div>
								<strong>Multiple Names Recorded for Same Mobile:</strong>{" "}
								{customer.observedNames.join(", ")}. Review enquiries carefully
								before assuming the same individual.
							</div>
						</div>
					)}

					<div className={shared.detailGrid2}>
						<Card>
							<CardHeader
								title="Customer Profile"
								action={
									customer.isRepeatCustomer ? (
										<Badge variant="accent">Repeat Customer</Badge>
									) : null
								}
							/>
							<CardContent>
								<dl className={shared.detailGrid2}>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Customer ID</dt>
										<dd className={shared.detailValueMono}>{customer.customerId}</dd>
									</div>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Primary Name</dt>
										<dd className={shared.detailValue}>{customer.primaryName}</dd>
									</div>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Normalized Mobile</dt>
										<dd className={shared.detailValueMono}>
											{formatPhoneDisplay(customer.normalizedMobile)}
										</dd>
									</div>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>First Enquiry</dt>
										<dd className={shared.detailValue}>
											{formatIndianDate(customer.firstEnquiryAt ?? customer.createdAt)}
										</dd>
									</div>
								</dl>
							</CardContent>
						</Card>

						<Card>
							<CardHeader title="Permitted Enquiry Summary" />
							<CardContent>
								<dl className={shared.detailGrid2}>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Total Permitted Enquiries</dt>
										<dd className={shared.detailValue}>{customer.totalEnquiries}</dd>
									</div>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Sell Requests</dt>
										<dd className={shared.detailValue}>{customer.sellCount ?? 0}</dd>
									</div>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Finance Enquiries</dt>
										<dd className={shared.detailValue}>{customer.financeCount ?? 0}</dd>
									</div>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Latest Enquiry</dt>
										<dd className={shared.detailValue}>
											{formatIndianDate(customer.latestEnquiryAt ?? customer.lastEnquiryAt)}
										</dd>
									</div>
								</dl>
							</CardContent>
						</Card>
					</div>

					<Card>
						<CardHeader
							title={`Enquiry Timeline (${timeline.length})`}
							description="Only active and sanitized records permitted by your role are displayed. Deleted records are excluded."
						/>
						<CardContent>
							{timeline.length === 0 ? (
								<p>No active permitted enquiries remain for this customer.</p>
							) : (
								<ul className={shared.timelineList}>
									{timeline.map((item) => (
										<li
											key={`${item.module}-${item.id}`}
											className={shared.timelineItem}
										>
											<div
												style={{
													display: "flex",
													justifyContent: "space-between",
													alignItems: "center",
													gap: "12px",
													flexWrap: "wrap",
												}}
											>
												<div
													style={{
														display: "flex",
														alignItems: "center",
														gap: "8px",
														flexWrap: "wrap",
													}}
												>
													<Link to={item.to} className={shared.rowLink}>
														<strong>{item.id}</strong>
													</Link>
													<Badge variant="neutral">
														{item.requestType ?? item.module}
													</Badge>
													<Badge variant={getTimelineBadgeVariant(item.status)}>
														{item.status}
													</Badge>
													{item.isSanitized && (
														<Badge variant="neutral">Sanitized</Badge>
													)}
												</div>
												<Link to={item.to} className={shared.secondaryLinkBtn}>
													Open Record
												</Link>
											</div>
											<span>
												{item.vehicleLabel ?? item.title}
												{item.customerNameUsed
													? ` · Name used: ${item.customerNameUsed}`
													: ""}{" "}
												· {formatIndianDate(item.submittedAt)}
											</span>
										</li>
									))}
								</ul>
							)}
						</CardContent>
					</Card>
				</>
			) : null}
		</div>
	);
}
