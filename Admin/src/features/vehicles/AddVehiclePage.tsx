import { useCallback, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowLeft, Clock, Info, ServerOff } from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import { PageHeader, StatePanel } from "../../components/ui";
import { useApiRequest } from "../../services/useApiRequest";
import {
	FALLBACK_FORM_OPTIONS,
	resolveCompatibleOptionValue,
	useFormOptions,
	type FallbackFormOptionsMap,
} from "../../services/useFormOptions";
import shared from "../../styles/AdminFeature.module.css";
import {
	normalizeSellRequestRecord,
	type NormalizedSellRequest,
} from "../sell-exchange/utils/formatters";
import {
	buildPrivateSellerPayload,
	INITIAL_PRIVATE_SELLER,
	SellerReferenceCard,
	validatePrivateSeller,
	type PrivateSellerFormErrors,
	type PrivateSellerFormState,
} from "./components/SellerReferenceCard";
import { VehicleForm } from "./components/VehicleForm";
import type { VehicleFormValues } from "./schema";

function mapSellRequestToVehicleDefaults(
	record: NormalizedSellRequest | null,
	formOptions: FallbackFormOptionsMap,
): VehicleFormValues | undefined {
	if (!record) return undefined;

	const fuelType = resolveCompatibleOptionValue(
		formOptions?.fuelTypes || FALLBACK_FORM_OPTIONS.fuelTypes,
		record.vehicle.fuel,
		"Petrol",
	);
	const transmission = resolveCompatibleOptionValue(
		formOptions?.transmissions || FALLBACK_FORM_OPTIONS.transmissions,
		record.vehicle.transmission,
		"Manual",
	);
	const bodyType = resolveCompatibleOptionValue(
		formOptions?.bodyTypes || FALLBACK_FORM_OPTIONS.bodyTypes,
		record.vehicle.bodyType,
		"",
	);

	const notesParts = [
		record.vehicle.condition
			? `Condition: ${record.vehicle.condition}`
			: "",
		record.customer.notes ? `Customer notes: ${record.customer.notes}` : "",
	].filter(Boolean);

	return {
		make: record.vehicle.brand || "",
		model: record.vehicle.model || "",
		variant: record.vehicle.variant || "",
		manufacturingYear: record.vehicle.year ? Number(record.vehicle.year) : "",
		kilometresDriven:
			record.vehicle.km !== null && record.vehicle.km !== undefined
				? Number(record.vehicle.km)
				: "",
		fuelType,
		transmission,
		bodyType,
		registrationLocation: record.customer.city || "",
		sellingPriceInr: "",
		additionalNotes: notesParts.join(" | "),
	};
}

export function AddVehiclePage() {
	const [searchParams] = useSearchParams();
	const sellRequestId = searchParams.get("sellRequestId");
	const { isBackendConnected, user } = useAuth();
	const hasCreatePermission = usePermission("vehicles.create");
	const canSubmit = Boolean(user && hasCreatePermission);
	const canManageMechanicVerification = user?.role === "manager";

	const [privateSeller, setPrivateSeller] = useState<PrivateSellerFormState>(INITIAL_PRIVATE_SELLER);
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

	const { status, data, error } = useApiRequest(
		`/sell-requests/${encodeURIComponent(sellRequestId ?? "")}`,
		{ enabled: isBackendConnected && Boolean(sellRequestId) },
	);

	const { formOptions } = useFormOptions({
		scope: "public",
		enabled: Boolean(sellRequestId),
	});

	const sellRequest = useMemo(
		() => (status === "success" ? normalizeSellRequestRecord(data) : null),
		[status, data],
	);

	const prefillValues = useMemo(
		() => mapSellRequestToVehicleDefaults(sellRequest, formOptions),
		[sellRequest, formOptions],
	);

	const isDuplicateVehicle = Boolean(
		sellRequest &&
			(sellRequest.linkedVehicleId ||
				sellRequest.status === "Vehicle Added" ||
				sellRequest.status === "Converted to Inventory"),
	);
	const isIneligibleSellRequest = Boolean(
		sellRequest &&
			!isDuplicateVehicle &&
			sellRequest.status !== "Verified",
	);

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Add Vehicle"
				description={
					sellRequestId
						? `Creating inventory vehicle from Sell Request ${sellRequestId}.`
						: "Register a new vehicle listing for VIP CARS inventory."
				}
				actions={
					<div className={shared.filterActions}>
						{sellRequestId && (
							<Link
								to={`/sell-requests/${encodeURIComponent(sellRequestId)}`}
								className={shared.secondaryLinkBtn}
							>
								<ArrowLeft size={16} aria-hidden="true" />
								<span>Back to Sell Request</span>
							</Link>
						)}
						<Link to="/vehicles" className={shared.secondaryLinkBtn}>
							<ArrowLeft size={16} aria-hidden="true" />
							<span>Back to Inventory</span>
						</Link>
					</div>
				}
			/>

			{sellRequestId && !isBackendConnected && (
				<div role="status" className={shared.noticeBannerSurface}>
					<Info size={16} className={shared.boundaryIcon} aria-hidden="true" />
					<p>
						Linked to Sell Request {sellRequestId}. Customer vehicle details and
						uploaded photographs cannot be prefilled automatically because no
						backend API is connected.
					</p>
				</div>
			)}

			{sellRequestId && isBackendConnected && status === "loading" ? (
				<StatePanel
					icon={<Clock size={20} />}
					title="Loading sell request…"
					description={`Retrieving submission ${sellRequestId} to prefill vehicle details.`}
				/>
			) : sellRequestId && isBackendConnected && status === "error" ? (
				<StatePanel
					tone="error"
					icon={<ServerOff size={20} />}
					title="Unable to load sell request"
					description={
						error?.message ||
						`Sell Request ${sellRequestId} could not be retrieved.`
					}
					action={
						<Link to="/sell-requests" className={shared.primaryLinkBtn}>
							Return to Submission Queue
						</Link>
					}
				/>
			) : isDuplicateVehicle && sellRequest ? (
				<StatePanel
					tone="error"
					icon={<Info size={20} />}
					title="Vehicle already created from this sell request"
					description={`Sell Request ${sellRequest.id} is already linked to inventory vehicle ${sellRequest.linkedVehicleId || "(Vehicle Added)"}. Duplicate creation is blocked.`}
					action={
						sellRequest.linkedVehicleId ? (
							<Link
								to={`/vehicles/${encodeURIComponent(sellRequest.linkedVehicleId)}/edit`}
								className={shared.primaryLinkBtn}
							>
								View Linked Vehicle
							</Link>
						) : (
							<Link to="/sell-requests" className={shared.primaryLinkBtn}>
								Return to Submission Queue
							</Link>
						)
					}
				/>
			) : isIneligibleSellRequest && sellRequest ? (
				<StatePanel
					tone="error"
					icon={<Info size={20} />}
					title="Request not eligible for Add Vehicle"
					description={`Request ${sellRequest.id} has status "${sellRequest.status}". Only Verified Sell or Exchange requests can be converted into inventory.`}
					action={
						<Link
							to={`/sell-requests/${encodeURIComponent(sellRequest.id)}`}
							className={shared.primaryLinkBtn}
						>
							Return to Request Details
						</Link>
					}
				/>
			) : (
				<>
					{sellRequest ? (
						<SellerReferenceCard sellRequest={sellRequest} />
					) : !sellRequestId ? (
						<SellerReferenceCard
							values={privateSeller}
							errors={privateSellerErrors}
							onChange={handlePrivateSellerChange}
							disabled={!canSubmit}
						/>
					) : null}
					<VehicleForm
						key={sellRequest?.id ?? "new-vehicle"}
						mode="create"
						initialValues={prefillValues}
						sourceSellRequestId={sellRequestId}
						importedPhotos={sellRequest?.photos ?? []}
						privateSeller={
							sellRequestId ? null : buildPrivateSellerPayload(privateSeller)
						}
						onValidatePrivateSeller={
							sellRequestId ? null : handleValidatePrivateSeller
						}
						isBackendConnected={isBackendConnected}
						canSubmit={canSubmit}
						canManageMechanicVerification={canManageMechanicVerification}
					/>
				</>
			)}
		</div>
	);
}
