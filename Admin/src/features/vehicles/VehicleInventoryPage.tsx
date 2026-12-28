import { useMemo, useState } from "react";
import { Link } from "react-router";
import {
	CarFront,
	CheckCircle2,
	Clock,
	Info,
	Lock,
	PlusCircle,
	ShieldAlert,
	Tag,
} from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import { ConfirmDialog, PageHeader, StatePanel } from "../../components/ui";
import { apiClient } from "../../services/apiClient";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import { OverviewStatCard } from "../dashboard/components/OverviewStatCard";
import { InventoryFiltersBar } from "./components/InventoryFiltersBar";
import { InventoryTable } from "./components/InventoryTable";
import { DEFAULT_VEHICLE_FILTERS, type VehicleFilterState } from "./types";
import {
	DEFAULT_ADMIN_PRICE_RANGES,
	extractVehicleCollection,
	extractVehicleInventorySummary,
	filterVehicles,
	normalizeVehicleRecord,
	type AdminPriceRange,
	type NormalizedVehicle,
} from "./utils/formatters";

interface ActionFeedback {
	tone: "success" | "error";
	message: string;
}

export function VehicleInventoryPage() {
	const { isBackendConnected, user } = useAuth();
	const hasReadPermission = usePermission("vehicles.read");
	const hasCreatePermission = usePermission("vehicles.create");
	const hasEditPermission = usePermission("vehicles.update");
	const hasAvailabilityPermission = usePermission("vehicles.availability");
	const hasDeletePermission = usePermission("vehicles.delete");
	const hasSettingsViewPermission = usePermission("settings.view");

	const canView = Boolean(user && hasReadPermission);
	const canAdd = Boolean(user && hasCreatePermission);
	const canEdit = Boolean(user && hasEditPermission);
	const canToggleAvailability = Boolean(
		user && (hasAvailabilityPermission || hasEditPermission),
	);
	const canDelete = Boolean(user && hasDeletePermission);
	const canViewSettingsFilters = Boolean(user && hasSettingsViewPermission);

	const [draftFilters, setDraftFilters] = useState<VehicleFilterState>(DEFAULT_VEHICLE_FILTERS);
	const [appliedFilters, setAppliedFilters] = useState<VehicleFilterState>(DEFAULT_VEHICLE_FILTERS);
	const [updatingVehicleId, setUpdatingVehicleId] = useState<string | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<NormalizedVehicle | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);
	const [actionFeedback, setActionFeedback] = useState<ActionFeedback | null>(null);

	const { status, data, error, refetch } = useApiRequest("/vehicles", {
		enabled: isBackendConnected && canView,
	});
	const filterConfigRequest = useApiRequest<{ price?: AdminPriceRange[] }>(
		"/api/admin/settings/vehicle-filters",
		{
			enabled: isBackendConnected && canView && canViewSettingsFilters,
		},
	);

	const configuredPriceRanges = useMemo(() => {
		const apiRanges = filterConfigRequest.data?.price;
		if (
			isBackendConnected &&
			canViewSettingsFilters &&
			filterConfigRequest.status === "success" &&
			Array.isArray(apiRanges) &&
			apiRanges.length > 0
		) {
			return [...apiRanges].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
		}
		return DEFAULT_ADMIN_PRICE_RANGES;
	}, [
		isBackendConnected,
		canViewSettingsFilters,
		filterConfigRequest.status,
		filterConfigRequest.data,
	]);

	const vehicles = useMemo<NormalizedVehicle[]>(() => {
		if (!isBackendConnected || status !== "success") return [];
		return extractVehicleCollection(data)
			.map(normalizeVehicleRecord)
			.filter((v): v is NormalizedVehicle => Boolean(v));
	}, [isBackendConnected, status, data]);

	const summaryCounts = useMemo(() => {
		if (!isBackendConnected || status !== "success") {
			return { total: null, available: null, reserved: null, sold: null };
		}
		return extractVehicleInventorySummary(data);
	}, [isBackendConnected, status, data]);

	const availableBrands = useMemo(
		() =>
			Array.from(new Set(vehicles.map((v) => v.make).filter(Boolean))).sort(),
		[vehicles],
	);
	const availableYears = useMemo(
		() =>
			Array.from(
				new Set(vehicles.map((v) => v.manufacturingYear).filter(Boolean)),
			).sort((a, b) => Number(b) - Number(a)),
		[vehicles],
	);
	const filteredVehicles = useMemo(
		() => filterVehicles(vehicles, appliedFilters, configuredPriceRanges),
		[vehicles, appliedFilters, configuredPriceRanges],
	);

	if (!canView) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Vehicle Inventory"
					description="Manage dealership vehicles and availability."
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

	const handleToggleAvailability = async (vehicle: NormalizedVehicle) => {
		if (!canToggleAvailability) return;
		const nextAvailability =
			vehicle.availability === "Available" ? "Sold" : "Available";

		if (!isBackendConnected) {
			setActionFeedback({
				tone: "error",
				message:
					"Availability cannot be updated because no backend API is connected.",
			});
			return;
		}

		setUpdatingVehicleId(vehicle.id);
		setActionFeedback(null);
		try {
			await apiClient.patch(`/vehicles/${encodeURIComponent(vehicle.id)}`, {
				availability: nextAvailability,
			});
			await refetch();
			setActionFeedback({
				tone: "success",
				message: `Vehicle ${vehicle.id} marked as ${nextAvailability}.`,
			});
		} catch (err: unknown) {
			setActionFeedback({
				tone: "error",
				message:
					(err instanceof Error ? err.message : null) ||
					`Unable to update availability for vehicle ${vehicle.id}.`,
			});
		} finally {
			setUpdatingVehicleId(null);
		}
	};

	const handleConfirmDelete = async () => {
		if (!deleteTarget || !canDelete) return;

		if (!isBackendConnected) {
			setActionFeedback({
				tone: "error",
				message: `Delete action for ${deleteTarget.id} requires a connected backend API and RBAC authorization.`,
			});
			setDeleteTarget(null);
			return;
		}

		setIsDeleting(true);
		setActionFeedback(null);
		try {
			await apiClient.delete(
				`/vehicles/${encodeURIComponent(deleteTarget.id)}`,
			);
			const deletedId = deleteTarget.id;
			setDeleteTarget(null);
			await refetch();
			setActionFeedback({
				tone: "success",
				message: `Vehicle ${deletedId} deleted from inventory.`,
			});
		} catch (err: unknown) {
			setActionFeedback({
				tone: "error",
				message:
					(err instanceof Error ? err.message : null) ||
					`Unable to delete vehicle ${deleteTarget.id}.`,
			});
			setDeleteTarget(null);
		} finally {
			setIsDeleting(false);
		}
	};

	const isLoading = isBackendConnected && status === "loading";

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Vehicle Inventory"
				description="Manage dealership vehicles and availability."
				actions={
					canAdd ? (
						<Link to="/vehicles/new" className={shared.primaryLinkBtn}>
							<PlusCircle size={16} aria-hidden="true" />
							<span>Add Vehicle</span>
						</Link>
					) : undefined
				}
			/>

			<section aria-label="Inventory summary" className={shared.summaryGrid4}>
				<OverviewStatCard
					label="Total Vehicles"
					value={summaryCounts.total}
					icon={CarFront}
					isLoading={isLoading}
					error={error}
				/>
				<OverviewStatCard
					label="Available"
					value={summaryCounts.available}
					icon={CheckCircle2}
					isLoading={isLoading}
					error={error}
				/>
				<OverviewStatCard
					label="Reserved"
					value={summaryCounts.reserved}
					icon={Clock}
					isLoading={isLoading}
					error={error}
				/>
				<OverviewStatCard
					label="Sold"
					value={summaryCounts.sold}
					icon={Tag}
					isLoading={isLoading}
					error={error}
				/>
			</section>

			{actionFeedback && (
				<div role="status" className={shared.noticeBannerSurface}>
					<Info size={16} className={shared.boundaryIcon} aria-hidden="true" />
					<p>{actionFeedback.message}</p>
				</div>
			)}

			<InventoryFiltersBar
				draftFilters={draftFilters}
				onDraftChange={setDraftFilters}
				onApply={() => setAppliedFilters(draftFilters)}
				onClear={() => {
					setDraftFilters(DEFAULT_VEHICLE_FILTERS);
					setAppliedFilters(DEFAULT_VEHICLE_FILTERS);
				}}
				availableBrands={availableBrands}
				availableYears={availableYears}
				priceRanges={configuredPriceRanges}
				matchedCount={filteredVehicles.length}
				totalCount={summaryCounts.total ?? vehicles.length}
				isBackendConnected={isBackendConnected}
			/>

			<InventoryTable
				vehicles={filteredVehicles}
				isBackendConnected={isBackendConnected}
				isLoading={isLoading}
				error={error}
				canAdd={canAdd}
				canEdit={canEdit}
				canToggleAvailability={canToggleAvailability}
				canDelete={canDelete}
				updatingVehicleId={updatingVehicleId}
				onToggleAvailability={handleToggleAvailability}
				onDeleteRequest={(vehicle) => setDeleteTarget(vehicle)}
			/>

			<div className={shared.boundaryNotice}>
				<ShieldAlert size={16} className={shared.boundaryIcon} aria-hidden="true" />
				<p>
					Vehicle deletion is disabled for staff by default and requires explicit Manager permission.
					Frontend permission checks only control UI visibility; real enforcement requires backend authentication and role-based authorisation.
				</p>
			</div>

			<ConfirmDialog
				open={Boolean(deleteTarget)}
				title="Delete vehicle"
				description={
					deleteTarget
						? `Permanently remove ${deleteTarget.make} ${deleteTarget.model} (${deleteTarget.id})? This requires backend RBAC authorization.`
						: ""
				}
				confirmLabel={isDeleting ? "Deleting…" : "Confirm Delete"}
				tone="danger"
				onCancel={() => setDeleteTarget(null)}
				onConfirm={handleConfirmDelete}
			/>
		</div>
	);
}
