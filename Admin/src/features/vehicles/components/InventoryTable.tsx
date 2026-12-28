import { Link } from "react-router";
import {
	AlertCircle,
	CarFront,
	Clock,
	Eye,
	Pencil,
	PlusCircle,
	ShieldCheck,
	Trash2,
} from "lucide-react";
import { Badge, Button, Card, CardHeader } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import { formatIndianDate } from "../../enquiries/utils/formatters";
import { formatInr, type NormalizedVehicle } from "../utils/formatters";

export interface InventoryTableProps {
	vehicles: NormalizedVehicle[];
	isBackendConnected: boolean;
	isLoading?: boolean;
	error?: Error | null;
	canAdd: boolean;
	canEdit: boolean;
	canToggleAvailability: boolean;
	canDelete: boolean;
	updatingVehicleId?: string | null;
	onToggleAvailability?: (vehicle: NormalizedVehicle) => void;
	onDeleteRequest?: (vehicle: NormalizedVehicle) => void;
}

export function InventoryTable({
	vehicles,
	isBackendConnected,
	isLoading = false,
	error = null,
	canAdd,
	canEdit,
	canToggleAvailability,
	canDelete,
	updatingVehicleId = null,
	onToggleAvailability,
	onDeleteRequest,
}: InventoryTableProps) {
	return (
		<Card>
			<CardHeader
				title="Inventory List"
				description="Permanent vehicle IDs follow VIP-[MODEL]-[COLOUR]-[NUMBER]."
			/>

			<div className={shared.tableWrap}>
				<table className={`${shared.table} ${shared.tableMin920}`}>
					<thead>
						<tr className={shared.tableHeadRow}>
							<th scope="col" className={shared.th}>Vehicle</th>
							<th scope="col" className={shared.th}>Vehicle ID</th>
							<th scope="col" className={shared.th}>Year</th>
							<th scope="col" className={shared.th}>Price</th>
							<th scope="col" className={shared.th}>Status</th>
							<th scope="col" className={shared.th}>Added Date</th>
							<th scope="col" className={shared.thRight}>Actions</th>
						</tr>
					</thead>

					<tbody>
						{vehicles.length === 0 ? (
							<tr>
								<td colSpan={7} className={shared.emptyCell}>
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
												? "No inventory records connected"
												: isLoading
													? "Loading vehicle inventory…"
													: error
														? "Unable to load vehicle inventory"
														: "No matching vehicles found"}
										</p>
										<p className={shared.emptyDesc}>
											{!isBackendConnected
												? "Vehicle records will appear here once inventory data is connected or added through a live backend."
												: isLoading
													? "Fetching vehicle listings from the backend."
													: error
														? error.message || "An unexpected error occurred."
														: "Try adjusting your search or filter criteria, or add a new vehicle."}
										</p>
										{canAdd && !isLoading && !error && (
											<Link
												to="/vehicles/new"
												className={shared.primaryLinkBtnSm}
											>
												<PlusCircle size={16} aria-hidden="true" />
												<span>Add Vehicle</span>
											</Link>
										)}
									</div>
								</td>
							</tr>
						) : (
							vehicles.map((vehicle) => {
								const isUpdating = updatingVehicleId === vehicle.id;
								const primaryImage = vehicle.images?.[0] ?? null;
								return (
									<tr key={vehicle.id} className={shared.tableRow}>
										<td className={shared.td}>
											<div
												style={{
													display: "flex",
													alignItems: "center",
													gap: "10px",
												}}
											>
												{primaryImage?.url ? (
													<img
														src={primaryImage.url}
														alt={`${vehicle.make} ${vehicle.model}`}
														style={{
															width: "48px",
															height: "36px",
															objectFit: "cover",
															borderRadius: "6px",
															border: "1px solid var(--color-border)",
															flexShrink: 0,
														}}
													/>
												) : (
													<span
														aria-hidden="true"
														style={{
															width: "48px",
															height: "36px",
															display: "inline-flex",
															alignItems: "center",
															justifyContent: "center",
															borderRadius: "6px",
															border: "1px solid var(--color-border)",
															backgroundColor: "var(--color-canvas)",
															color: "var(--color-text-secondary)",
															flexShrink: 0,
														}}
													>
														<CarFront size={16} />
													</span>
												)}
												<div>
													<div className={shared.tdPrimary}>
														{vehicle.make} {vehicle.model}
													</div>
													<div className={shared.tdSub}>{vehicle.variant}</div>
													{vehicle.isMechanicVerified && (
														<div
															className={shared.tdSub}
															style={{
																display: "inline-flex",
																alignItems: "center",
																gap: "4px",
																color: "var(--color-success, #15803D)",
																fontWeight: 600,
																marginTop: "2px",
															}}
														>
															<ShieldCheck size={13} aria-hidden="true" />
															<span>Mechanic Verified</span>
														</div>
													)}
												</div>
											</div>
										</td>
										<td className={`${shared.td} ${shared.tdMono}`}>
											{vehicle.id}
										</td>
										<td className={`${shared.td} ${shared.tdSecondary}`}>
											{vehicle.manufacturingYear || "—"}
										</td>
										<td className={`${shared.td} ${shared.tdPrimary}`}>
											{typeof vehicle.sellingPriceInr === "number"
												? formatInr(vehicle.sellingPriceInr)
												: "—"}
										</td>
										<td className={shared.td}>
											<Badge
												variant={
													vehicle.availability === "Available"
														? "success"
														: vehicle.availability === "Reserved"
															? "accent"
															: "neutral"
												}
											>
												{vehicle.availability}
											</Badge>
										</td>
										<td className={`${shared.td} ${shared.tdSecondary}`}>
											{formatIndianDate(vehicle.createdAt)}
										</td>
										<td className={shared.td}>
											<div className={shared.tdActions}>
												<Link
													to={`/vehicles/${encodeURIComponent(vehicle.id)}`}
													aria-label={`View ${vehicle.make} ${vehicle.model} (${vehicle.id})`}
													className={shared.secondaryLinkBtnSm}
												>
													<Eye size={14} aria-hidden="true" />
													<span>View</span>
												</Link>

												{canEdit ? (
													<Link
														to={`/vehicles/${encodeURIComponent(vehicle.id)}/edit`}
														aria-label={`Edit ${vehicle.make} ${vehicle.model} (${vehicle.id})`}
														className={shared.secondaryLinkBtnSm}
													>
														<Pencil size={14} aria-hidden="true" />
														<span>Edit</span>
													</Link>
												) : (
													<Button
														size="sm"
														variant="secondary"
														disabled
														title="Edit permission required"
													>
														Edit
													</Button>
												)}

												{onToggleAvailability && (
													<Button
														size="sm"
														variant="ghost"
														disabled={!canToggleAvailability || isUpdating}
														onClick={() => onToggleAvailability(vehicle)}
													>
														{isUpdating
															? "Updating…"
															: vehicle.availability === "Available"
																? "Mark Sold"
																: "Mark Available"}
													</Button>
												)}

												<Button
													size="sm"
													variant="ghost"
													disabled={!canDelete || isUpdating}
													onClick={() => onDeleteRequest?.(vehicle)}
													aria-label={`Delete ${vehicle.make} ${vehicle.model} (${vehicle.id})`}
													title={
														canDelete
															? "Delete vehicle"
															: "Deletion disabled by default for Staff; requires Manager permission"
													}
													className={canDelete ? shared.dangerTextBtn : ""}
												>
													<Trash2 size={16} aria-hidden="true" />
												</Button>
											</div>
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
