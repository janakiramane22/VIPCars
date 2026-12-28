import { useCallback, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Clock, Lock, ServerOff } from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import { PageHeader, StatePanel } from "../../components/ui";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import {
	buildPrivateSellerPayload,
	INITIAL_PRIVATE_SELLER,
	SellerReferenceCard,
	validatePrivateSeller,
	type PrivateSellerFormErrors,
	type PrivateSellerFormState,
} from "./components/SellerReferenceCard";
import { VehicleForm } from "./components/VehicleForm";
import { normalizeVehicleRecord, type NormalizedVehicle } from "./utils/formatters";

interface EditVehicleContentProps {
	vehicle: NormalizedVehicle;
	isBackendConnected: boolean;
	canSubmit: boolean;
	canManageMechanicVerification: boolean;
	onSaved: () => Promise<unknown> | void;
}

function EditVehicleContent({
	vehicle,
	isBackendConnected,
	canSubmit,
	canManageMechanicVerification,
	onSaved,
}: EditVehicleContentProps) {
	const [privateSeller, setPrivateSeller] = useState<PrivateSellerFormState>(() => ({
		...INITIAL_PRIVATE_SELLER,
		...(vehicle.privateSeller || {}),
		purchasePriceInr:
			vehicle.privateSeller?.purchasePriceInr !== null &&
			vehicle.privateSeller?.purchasePriceInr !== undefined
				? String(vehicle.privateSeller.purchasePriceInr)
				: "",
	}));
	const [privateSellerErrors, setPrivateSellerErrors] = useState<PrivateSellerFormErrors>({});

	const handlePrivateSellerChange = useCallback(
		(field: keyof PrivateSellerFormState, value: string) => {
			setPrivateSeller((prev) => ({ ...prev, [field]: value }));
			setPrivateSellerErrors((prev) =>
				prev[field] ? { ...prev, [field]: undefined } : prev,
			);
		},
		[],
	);

	const handleValidatePrivateSeller = useCallback(() => {
		const result = validatePrivateSeller(privateSeller);
		setPrivateSellerErrors(result.errors);
		return result.valid;
	}, [privateSeller]);

	return (
		<div className={shared.pageStack}>
			{!vehicle.sourceSellRequestId && (
				<SellerReferenceCard
					values={privateSeller}
					errors={privateSellerErrors}
					onChange={handlePrivateSellerChange}
					disabled={!canSubmit}
				/>
			)}
			<VehicleForm
				key={vehicle.id}
				mode="edit"
				initialValues={vehicle}
				sourceSellRequestId={vehicle.sourceSellRequestId}
				importedPhotos={vehicle.images}
				privateSeller={
					!vehicle.sourceSellRequestId
						? (buildPrivateSellerPayload(privateSeller) ?? null)
						: undefined
				}
				onValidatePrivateSeller={
					!vehicle.sourceSellRequestId ? handleValidatePrivateSeller : null
				}
				isBackendConnected={isBackendConnected}
				canSubmit={canSubmit}
				canManageMechanicVerification={canManageMechanicVerification}
				onSaved={onSaved}
			/>
		</div>
	);
}

export function EditVehiclePage() {
	const { id } = useParams<{ id: string }>();
	const { isBackendConnected, user } = useAuth();
	const hasReadPermission = usePermission("vehicles.read");
	const hasEditPermission = usePermission("vehicles.update");
	const canView = Boolean(user && hasReadPermission);
	const canSubmit = Boolean(user && hasEditPermission);
	const canManageMechanicVerification = user?.role === "manager";

	const { status, data, error, refetch } = useApiRequest(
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
					title="Edit Vehicle"
					description="Update vehicle specifications, pricing, and availability."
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
				title="Edit Vehicle"
				description={
					id
						? `Update listing details for ${id}.`
						: "Update vehicle specifications, pricing, and availability."
				}
				actions={
					<Link to="/vehicles" className={shared.secondaryLinkBtn}>
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Inventory</span>
					</Link>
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
				<EditVehicleContent
					key={vehicle.id}
					vehicle={vehicle}
					isBackendConnected={isBackendConnected}
					canSubmit={canSubmit}
					canManageMechanicVerification={canManageMechanicVerification}
					onSaved={() => refetch()}
				/>
			)}
		</div>
	);
}
