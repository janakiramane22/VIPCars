import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Link, useParams } from "react-router";
import {
	ArrowLeft,
	Clock,
	Image as ImageIcon,
	Lock,
	Pencil,
	ServerOff,
} from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import {
	Badge,
	Card,
	CardContent,
	CardHeader,
	PageHeader,
	StatePanel,
} from "../../components/ui";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import { formatIndianDate } from "../enquiries/utils/formatters";
import { VehicleEnquiryHistorySection } from "./components/VehicleEnquiryHistorySection";
import styles from "./VehicleDetailPage.module.css";
import {
	formatInr,
	normalizeVehicleRecord,
	type NormalizedVehicle,
} from "./utils/formatters";

function DetailField({
	label,
	value,
	mono = false,
}: {
	label: string;
	value: string | number;
	mono?: boolean;
}) {
	return (
		<div className={shared.detailField}>
			<dt className={shared.detailLabel}>{label}</dt>
			<dd className={mono ? shared.detailValueMono : shared.detailValue}>
				{value}
			</dd>
		</div>
	);
}

function formatKm(km: string | number | null | undefined): string {
	if (km === "" || km === null || km === undefined || Number.isNaN(Number(km))) {
		return "—";
	}
	return `${new Intl.NumberFormat("en-IN").format(Number(km))} km`;
}

function VehicleMediaAndHistoryTabs({ vehicle }: { vehicle: NormalizedVehicle }) {
	const [activeTab, setActiveTab] = useState<"images" | "history">("images");
	const imagesTabRef = useRef<HTMLButtonElement | null>(null);
	const historyTabRef = useRef<HTMLButtonElement | null>(null);

	const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
			event.preventDefault();
			const nextTab = activeTab === "images" ? "history" : "images";
			setActiveTab(nextTab);
			if (nextTab === "images") {
				imagesTabRef.current?.focus();
			} else {
				historyTabRef.current?.focus();
			}
		}
	};

	return (
		<Card>
			<CardHeader
				title={activeTab === "images" ? "Vehicle Images" : "Customer Enquiry History"}
				description={
					activeTab === "images"
						? "Uploaded photographs attached to this listing."
						: "Track customer interest for this vehicle."
				}
				action={
					<div
						role="tablist"
						aria-label="Vehicle media and enquiry history"
						className={styles.tabList}
						onKeyDown={handleTabKeyDown}
					>
						<button
							ref={imagesTabRef}
							id="tab-vehicle-images"
							type="button"
							role="tab"
							aria-selected={activeTab === "images"}
							aria-controls="panel-vehicle-images"
							tabIndex={activeTab === "images" ? 0 : -1}
							className={
								activeTab === "images"
									? `${styles.tabBtn} ${styles.tabBtnActive}`
									: styles.tabBtn
							}
							onClick={() => setActiveTab("images")}
						>
							Vehicle Images
						</button>
						<button
							ref={historyTabRef}
							id="tab-vehicle-history"
							type="button"
							role="tab"
							aria-selected={activeTab === "history"}
							aria-controls="panel-vehicle-history"
							tabIndex={activeTab === "history" ? 0 : -1}
							className={
								activeTab === "history"
									? `${styles.tabBtn} ${styles.tabBtnActive}`
									: styles.tabBtn
							}
							onClick={() => setActiveTab("history")}
						>
							Vehicle History
						</button>
					</div>
				}
			/>
			<CardContent>
				{activeTab === "images" ? (
					<div
						id="panel-vehicle-images"
						role="tabpanel"
						aria-labelledby="tab-vehicle-images"
						className={styles.tabPanel}
					>
						{vehicle.images.length === 0 ? (
							<div className={shared.emptyInlineBox}>
								<ImageIcon
									size={18}
									className={shared.emptyInlineIcon}
									aria-hidden="true"
								/>
								<p className={shared.emptyInlineTitle}>No vehicle photos</p>
								<p className={shared.emptyInlineDesc}>
									No uploaded photographs are attached to this listing.
								</p>
							</div>
						) : (
							<div className={shared.detailGrid3}>
								{vehicle.images.map((img, idx) => (
									<figure key={img.id ?? img.url ?? idx}>
										<img
											src={img.url}
											alt={img.name || `Vehicle photo ${idx + 1}`}
											style={{
												width: "100%",
												height: "180px",
												objectFit: "cover",
												borderRadius: "8px",
											}}
										/>
									</figure>
								))}
							</div>
						)}
					</div>
				) : (
					<div
						id="panel-vehicle-history"
						role="tabpanel"
						aria-labelledby="tab-vehicle-history"
						className={styles.tabPanel}
					>
						<VehicleEnquiryHistorySection vehicle={vehicle} embedded />
					</div>
				)}
			</CardContent>
		</Card>
	);
}

export function VehicleDetailPage() {
	const { id } = useParams<{ id: string }>();
	const { isBackendConnected, user } = useAuth();
	const hasReadPermission = usePermission("vehicles.read");
	const hasEditPermission = usePermission("vehicles.update");

	const canView = Boolean(user && hasReadPermission);
	const canEdit = Boolean(user && hasEditPermission);

	const { status, data, error } = useApiRequest(
		`/vehicles/${encodeURIComponent(id ?? "")}`,
		{ enabled: isBackendConnected && canView && Boolean(id) },
	);

	const vehicle = useMemo(
		() => (status === "success" ? normalizeVehicleRecord(data) : null),
		[status, data],
	);

	if (!canView) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Vehicle Details"
					description="View dealership vehicle specifications, pricing, and availability."
					actions={
						<Link to="/vehicles" className={shared.secondaryLinkBtn}>
							<ArrowLeft size={16} aria-hidden="true" />
							<span>Back to Inventory</span>
						</Link>
					}
				/>
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have vehicles.read permission. Contact the dealership Manager for access."
				/>
			</div>
		);
	}

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Vehicle Details"
				description={
					id
						? `Viewing listing ${id}`
						: "Dealership vehicle specifications, pricing, and availability."
				}
				actions={
					<div className={shared.filterActions}>
						<Link to="/vehicles" className={shared.secondaryLinkBtn}>
							<ArrowLeft size={16} aria-hidden="true" />
							<span>Back to Inventory</span>
						</Link>
						{vehicle && canEdit && (
							<Link
								to={`/vehicles/${encodeURIComponent(vehicle.id)}/edit`}
								className={shared.primaryLinkBtn}
							>
								<Pencil size={16} aria-hidden="true" />
								<span>Edit Vehicle</span>
							</Link>
						)}
					</div>
				}
			/>

			{!isBackendConnected ? (
				<StatePanel
					icon={<ServerOff size={20} />}
					title="Cannot load vehicle record without backend"
					description={`Requested Vehicle ID (${id ?? "unknown"}) cannot be fetched because no backend API or database is connected.`}
					action={
						<Link to="/vehicles" className={shared.primaryLinkBtn}>
							Return to Vehicle Inventory
						</Link>
					}
				/>
			) : status === "loading" ? (
				<StatePanel
					icon={<Clock size={20} />}
					title="Loading vehicle record…"
					description={`Fetching listing details for ${id ?? "vehicle"}.`}
				/>
			) : status === "error" || !vehicle ? (
				<StatePanel
					tone="error"
					icon={<ServerOff size={20} />}
					title="Vehicle record unavailable"
					description={
						error?.message ||
						`Vehicle ${id ?? "unknown"} could not be retrieved from the backend.`
					}
					action={
						<Link to="/vehicles" className={shared.primaryLinkBtn}>
							Return to Vehicle Inventory
						</Link>
					}
				/>
			) : (
				<>
					<div className={shared.grid2}>
						<Card>
							<CardHeader title="Basic Information" />
							<CardContent>
								<dl className={shared.detailGrid2}>
									<DetailField
										label="Vehicle"
										value={
											[vehicle.make, vehicle.model, vehicle.variant]
												.filter(Boolean)
												.join(" ") || "—"
										}
									/>
									<DetailField
										label="Vehicle ID"
										value={vehicle.vehicleId || vehicle.id || "—"}
										mono
									/>
									<DetailField
										label="Manufacturing year"
										value={vehicle.manufacturingYear || "—"}
									/>
									<DetailField
										label="Registration year"
										value={vehicle.registrationYear || "—"}
									/>
									<DetailField
										label="Added date"
										value={formatIndianDate(vehicle.createdAt)}
									/>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Status</dt>
										<dd>
											<Badge
												variant={
													vehicle.availability === "Available"
														? "success"
														: vehicle.availability === "Reserved"
															? "accent"
															: "neutral"
												}
											>
												{vehicle.availability || "—"}
											</Badge>
										</dd>
									</div>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Mechanic verification</dt>
										<dd>
											<Badge
												variant={
													vehicle.isMechanicVerified ? "success" : "neutral"
												}
											>
												{vehicle.isMechanicVerified
													? "Mechanic Verified"
													: "Not verified"}
											</Badge>
										</dd>
									</div>
								</dl>
							</CardContent>
						</Card>

						<Card>
							<CardHeader title="Pricing" />
							<CardContent>
								<dl className={shared.detailGrid2}>
									<DetailField
										label="Selling price"
										value={
											typeof vehicle.sellingPriceInr === "number"
												? formatInr(vehicle.sellingPriceInr)
												: "—"
										}
									/>
									<DetailField
										label="Original price"
										value={
											typeof vehicle.originalPriceInr === "number"
												? formatInr(vehicle.originalPriceInr)
												: "—"
										}
									/>
								</dl>
							</CardContent>
						</Card>
					</div>

					<Card>
						<CardHeader title="Vehicle Specifications" />
						<CardContent>
							<dl className={shared.detailGrid3}>
								<DetailField
									label="Fuel type"
									value={vehicle.fuelType || "—"}
								/>
								<DetailField
									label="Transmission"
									value={vehicle.transmission || "—"}
								/>
								<DetailField
									label="Kilometres driven"
									value={formatKm(vehicle.kilometresDriven)}
								/>
								<DetailField
									label="Owners count"
									value={
										vehicle.ownersCount !== "" &&
										vehicle.ownersCount !== null &&
										vehicle.ownersCount !== undefined
											? String(vehicle.ownersCount)
											: "—"
									}
								/>
								<DetailField label="Colour" value={vehicle.colour || "—"} />
								<DetailField
									label="Registration location"
									value={vehicle.registrationLocation || "—"}
								/>
							</dl>
						</CardContent>
					</Card>

					<Card>
						<CardHeader title="Description & Notes" />
						<CardContent>
							<dl className={shared.detailGrid2}>
								<DetailField
									label="Vehicle description"
									value={vehicle.description || "—"}
								/>
								<DetailField
									label="Additional notes"
									value={vehicle.additionalNotes || "—"}
								/>
							</dl>
						</CardContent>
					</Card>

					<VehicleMediaAndHistoryTabs key={vehicle.id} vehicle={vehicle} />
				</>
			)}
		</div>
	);
}
