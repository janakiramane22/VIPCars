import { Link, useNavigate } from "react-router";
import { AlertCircle, ArrowRight, CarFront, Clock, Eye } from "lucide-react";
import { Badge, Card, CardHeader } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import styles from "../Dashboard.module.css";
import type { RecentVehicleRow } from "../types";

export interface RecentInventoryCardProps {
	items: RecentVehicleRow[];
	isBackendConnected: boolean;
	isLoading?: boolean;
	error?: Error | null;
}

export function RecentInventoryCard({
	items,
	isBackendConnected,
	isLoading = false,
	error = null,
}: RecentInventoryCardProps) {
	const navigate = useNavigate();

	return (
		<Card>
			<CardHeader
				title="Recent Inventory"
				description="Latest vehicles registered in the showroom catalogue."
				action={
					<Link to="/vehicles" className={shared.secondaryLinkBtnSm}>
						<span>View All Inventory</span>
						<ArrowRight size={14} aria-hidden="true" />
					</Link>
				}
			/>

			<div className={shared.tableWrap}>
				<table className={`${shared.table} ${shared.tableMin720}`}>
					<thead>
						<tr className={shared.tableHeadRow}>
							<th scope="col" className={shared.th}>Vehicle</th>
							<th scope="col" className={shared.th}>Year</th>
							<th scope="col" className={shared.th}>Selling Price</th>
							<th scope="col" className={shared.th}>Status</th>
							<th scope="col" className={shared.thRight}>Action</th>
						</tr>
					</thead>
					<tbody>
						{items.length === 0 ? (
							<tr>
								<td colSpan={5} className={shared.emptyCell}>
									<div className={shared.emptyBox}>
										<span aria-hidden="true" className={shared.emptyIcon}>
											{isLoading ? (
												<Clock size={20} />
											) : error ? (
												<AlertCircle size={20} />
											) : (
												<CarFront size={20} />
											)}
										</span>
										<p className={shared.emptyTitle}>
											{!isBackendConnected
												? "Inventory feed not connected"
												: isLoading
													? "Loading recent inventory…"
													: error
														? "Unable to load recent inventory"
														: "No vehicles in inventory yet"}
										</p>
										<p className={shared.emptyDesc}>
											{!isBackendConnected
												? "Vehicle records will appear here once the inventory API is connected."
												: isLoading
													? "Fetching the latest vehicle records from the backend."
													: error
														? error.message || "An unexpected error occurred."
														: "Add your first vehicle listing to display stock here."}
										</p>
									</div>
								</td>
							</tr>
						) : (
							items.map((vehicle) => {
								const primaryTitle =
									vehicle.make || vehicle.model
										? [vehicle.make, vehicle.model].filter(Boolean).join(" ")
										: vehicle.name || "—";
								const vehicleUrl = `/vehicles/${encodeURIComponent(vehicle.id)}`;

								return (
									<tr
										key={vehicle.id}
										className={`${shared.tableRow} ${styles.clickableRow}`}
										onClick={() => navigate(vehicleUrl)}
									>
										<td className={shared.td}>
											<div className={styles.vehicleCell}>
												<div className={styles.thumbBox}>
													{vehicle.thumbnailUrl ? (
														<img
															src={vehicle.thumbnailUrl}
															alt={primaryTitle}
															className={styles.thumbImg}
														/>
													) : (
														<CarFront size={16} aria-hidden="true" />
													)}
												</div>
												<div>
													<div className={shared.tdPrimary}>{primaryTitle}</div>
													<div className={shared.tdSub}>
														{vehicle.variant ? `${vehicle.variant} · ` : ""}
														<span className={shared.tdMono}>{vehicle.id || "—"}</span>
													</div>
												</div>
											</div>
										</td>
										<td className={`${shared.td} ${shared.tdSecondary}`}>
											{vehicle.year || "—"}
										</td>
										<td className={`${shared.td} ${shared.tdPrimary}`}>
											{vehicle.priceFormatted || "—"}
										</td>
										<td className={shared.td}>
											<Badge
												variant={
													vehicle.status === "Available"
														? "success"
														: vehicle.status === "Reserved"
															? "primary"
															: "neutral"
												}
											>
												{vehicle.status}
											</Badge>
										</td>
										<td
											className={shared.tdRight}
											onClick={(e) => e.stopPropagation()}
										>
											<Link
												to={vehicleUrl}
												className={shared.secondaryLinkBtnSm}
											>
												<Eye size={14} aria-hidden="true" />
												<span>View</span>
											</Link>
										</td>
									</tr>
								);
							})
						)}
					</tbody>
				</table>
			</div>
		</Card>
	);
}
