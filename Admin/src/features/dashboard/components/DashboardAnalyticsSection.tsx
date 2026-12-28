import { Link } from "react-router";
import { AlertCircle, Clock, ShieldCheck } from "lucide-react";
import { Badge, Card, CardContent, CardHeader } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import { formatIndianDate } from "../../enquiries/utils/formatters";

export interface DistributionItem {
	label: string;
	count: number;
}

export interface VehicleDistributions {
	total: number;
	byBrand: DistributionItem[];
	byFuel: DistributionItem[];
	byTransmission: DistributionItem[];
}

export interface RequestAnalytics {
	total: number;
	sellCount: number;
	exchangeCount?: number;
	pendingSell: number;
	pending: number;
	underReview: number;
	verified: number;
	rejected: number;
	converted: number;
}

export interface VerifiedRequestSummary {
	id: string;
	requestType: string;
	status: string;
	verifiedAt?: string;
	customer: { name: string };
	vehicle: { brand?: string; model?: string };
}

export interface DashboardAnalyticsSectionProps {
	isBackendConnected: boolean;
	isVehiclesLoading: boolean;
	vehiclesError: Error | null;
	vehicleDistributions: VehicleDistributions;
	isRequestsLoading: boolean;
	requestsError: Error | null;
	requestAnalytics: RequestAnalytics;
	recentlyVerified: VerifiedRequestSummary[];
}

function DistributionList({
	title,
	items,
	total,
}: {
	title: string;
	items: DistributionItem[];
	total: number;
}) {
	if (!items || items.length === 0) {
		return (
			<div>
				<p
					style={{
						fontSize: "0.75rem",
						fontWeight: 700,
						textTransform: "uppercase",
						letterSpacing: "0.05em",
						color: "var(--color-text-secondary)",
						marginBottom: "8px",
					}}
				>
					{title}
				</p>
				<p className={shared.tdSub}>No records available.</p>
			</div>
		);
	}

	return (
		<div>
			<p
				style={{
					fontSize: "0.75rem",
					fontWeight: 700,
					textTransform: "uppercase",
					letterSpacing: "0.05em",
					color: "var(--color-text-secondary)",
					marginBottom: "8px",
				}}
			>
				{title}
			</p>
			<ul
				style={{
					listStyle: "none",
					padding: 0,
					margin: 0,
					display: "grid",
					gap: "8px",
				}}
			>
				{items.map((item) => {
					const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
					return (
						<li key={item.label}>
							<div
								style={{
									display: "flex",
									justifyContent: "space-between",
									fontSize: "0.85rem",
									marginBottom: "4px",
								}}
							>
								<span style={{ fontWeight: 500 }}>{item.label}</span>
								<span
									style={{
										color: "var(--color-text-secondary)",
										fontVariantNumeric: "tabular-nums",
									}}
								>
									{item.count} ({pct}%)
								</span>
							</div>
							<div
								style={{
									height: "6px",
									borderRadius: "999px",
									backgroundColor: "var(--color-canvas)",
									border: "1px solid var(--color-border)",
									overflow: "hidden",
								}}
							>
								<div
									style={{
										width: `${pct}%`,
										height: "100%",
										backgroundColor: "var(--color-accent)",
										borderRadius: "999px",
									}}
								/>
							</div>
						</li>
					);
				})}
			</ul>
		</div>
	);
}

export function DashboardAnalyticsSection({
	isBackendConnected,
	isVehiclesLoading,
	vehiclesError,
	vehicleDistributions,
	isRequestsLoading,
	requestsError,
	requestAnalytics,
	recentlyVerified,
}: DashboardAnalyticsSectionProps) {
	return (
		<div className={shared.pageStack}>
			<div className={shared.grid2}>
				<Card>
					<CardHeader
						title="Inventory Breakdown"
						description="Brand, fuel type, and transmission distribution from active inventory records."
					/>
					<CardContent>
						{!isBackendConnected ? (
							<p className={shared.tdSub}>
								Connect the backend API to view inventory analytics.
							</p>
						) : isVehiclesLoading ? (
							<div className={shared.emptyInlineBox}>
								<Clock size={18} className={shared.emptyInlineIcon} aria-hidden="true" />
								<p className={shared.emptyInlineTitle}>Loading inventory analytics…</p>
							</div>
						) : vehiclesError ? (
							<div className={shared.emptyInlineBox}>
								<AlertCircle size={18} className={shared.emptyInlineIcon} aria-hidden="true" />
								<p className={shared.emptyInlineTitle}>Unable to load inventory breakdown</p>
							</div>
						) : (
							<div style={{ display: "grid", gap: "18px" }}>
								<DistributionList
									title="By Brand"
									items={vehicleDistributions.byBrand}
									total={vehicleDistributions.total}
								/>
								<div className={shared.grid2}>
									<DistributionList
										title="By Fuel Type"
										items={vehicleDistributions.byFuel}
										total={vehicleDistributions.total}
									/>
									<DistributionList
										title="By Transmission"
										items={vehicleDistributions.byTransmission}
										total={vehicleDistributions.total}
									/>
								</div>
							</div>
						)}
					</CardContent>
				</Card>

				<Card>
					<CardHeader
						title="Sell & Exchange Request Pipeline"
						description="Canonical request status counts across Sell and Exchange submissions."
					/>
					<CardContent>
						{!isBackendConnected ? (
							<p className={shared.tdSub}>
								Connect the backend API to view request analytics.
							</p>
						) : isRequestsLoading ? (
							<div className={shared.emptyInlineBox}>
								<Clock size={18} className={shared.emptyInlineIcon} aria-hidden="true" />
								<p className={shared.emptyInlineTitle}>Loading request analytics…</p>
							</div>
						) : requestsError ? (
							<div className={shared.emptyInlineBox}>
								<AlertCircle size={18} className={shared.emptyInlineIcon} aria-hidden="true" />
								<p className={shared.emptyInlineTitle}>Unable to load request pipeline</p>
							</div>
						) : (
							<div style={{ display: "grid", gap: "18px" }}>
								<div className={shared.grid2}>
									<div className={shared.detailField}>
										<span className={shared.detailLabel}>Sell Requests</span>
										<span className={shared.detailValue}>{requestAnalytics.sellCount}</span>
									</div>
									<div className={shared.detailField}>
										<span className={shared.detailLabel}>Exchange Requests</span>
										<span className={shared.detailValue}>{requestAnalytics.exchangeCount ?? 0}</span>
									</div>
								</div>
								<DistributionList
									title="By Canonical Status"
									items={[
										{ label: "Pending", count: requestAnalytics.pending },
										{ label: "Under Review", count: requestAnalytics.underReview },
										{ label: "Verified", count: requestAnalytics.verified },
										{ label: "Converted to Inventory", count: requestAnalytics.converted },
										{ label: "Rejected", count: requestAnalytics.rejected },
									]}
									total={requestAnalytics.total}
								/>
							</div>
						)}
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader
					title="Recently Verified Requests"
					description="Sell and Exchange requests verified by Admin with recorded verification timestamps."
				/>
				<CardContent>
					{!isBackendConnected ? (
						<p className={shared.tdSub}>
							Connect the backend API to view verified request activity.
						</p>
					) : isRequestsLoading ? (
						<p className={shared.tdSub}>Loading verified requests…</p>
					) : recentlyVerified.length === 0 ? (
						<div className={shared.emptyInlineBox}>
							<ShieldCheck size={18} className={shared.emptyInlineIcon} aria-hidden="true" />
							<p className={shared.emptyInlineTitle}>No verified requests yet</p>
							<p className={shared.emptyInlineDesc}>
								Requests marked as Verified will appear here with their verification timestamp.
							</p>
						</div>
					) : (
						<ul className={shared.timelineList}>
							{recentlyVerified.map((req) => (
								<li key={req.id} className={shared.timelineItem}>
									<div
										style={{
											display: "flex",
											justifyContent: "space-between",
											alignItems: "center",
											gap: "8px",
											flexWrap: "wrap",
										}}
									>
										<div>
											<Link
												to={`/sell-requests/${encodeURIComponent(req.id)}`}
												className={shared.tdPrimary}
											>
												{req.id} — {req.vehicle.brand} {req.vehicle.model}
											</Link>
											<p className={shared.timelineMeta}>
												{req.customer.name} · Verified{" "}
												{formatIndianDate(req.verifiedAt)}
											</p>
										</div>
										<div style={{ display: "flex", gap: "6px" }}>
											<Badge variant={req.requestType === "Exchange" ? "accent" : "primary"}>
												{req.requestType}
											</Badge>
											<Badge variant="success">{req.status}</Badge>
										</div>
									</div>
								</li>
							))}
						</ul>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
