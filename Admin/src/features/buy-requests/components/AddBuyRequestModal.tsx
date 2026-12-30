import {
	useCallback,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
	type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { Info, Search, X } from "lucide-react";
import { useAuth } from "../../../app/auth/useAuth";
import { Badge, Button, Input, Textarea } from "../../../components/ui";
import { useApiRequest } from "../../../services/useApiRequest";
import type { VehicleRecord } from "../../../types/vehicle";
import { isIndianMobile } from "../../../utils/contact";
import { extractVehicleCollection, formatInr } from "../../vehicles/utils/formatters";
import { getVehicleAvailabilityVariant } from "../utils/formatters";
import styles from "./AddBuyRequestModal.module.css";

export type FinanceSelection = "yes" | "no" | null;

export interface AddBuyRequestModalProps {
	open: boolean;
	onClose: () => void;
}

interface FormErrors {
	customerName?: string;
	mobileNumber?: string;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
	const selector = [
		'a[href]:not([disabled])',
		'button:not([disabled])',
		'input:not([disabled])',
		'textarea:not([disabled])',
		'select:not([disabled])',
		'[tabindex]:not([tabindex="-1"]):not([disabled])',
	].join(", ");
	return Array.from(container.querySelectorAll<HTMLElement>(selector));
}

function formatVehicleTitle(vehicle: VehicleRecord): string {
	return [vehicle.make, vehicle.model, vehicle.variant]
		.filter(Boolean)
		.join(" ")
		.trim() || vehicle.id;
}

export function AddBuyRequestModal({ open, onClose }: AddBuyRequestModalProps) {
	const { isBackendConnected } = useAuth();
	const titleId = useId();
	const financeGroupId = useId();
	const disabledReasonId = useId();

	const dialogRef = useRef<HTMLDivElement | null>(null);
	const nameInputRef = useRef<HTMLInputElement | null>(null);
	const previousFocusRef = useRef<HTMLElement | null>(null);

	const [customerName, setCustomerName] = useState("");
	const [mobileNumber, setMobileNumber] = useState("");
	const [vehicleQuery, setVehicleQuery] = useState("");
	const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
	const [customerComment, setCustomerComment] = useState("");
	const [financeRequired, setFinanceRequired] = useState<FinanceSelection>(null);
	const [errors, setErrors] = useState<FormErrors>({});

	const vehiclesRequest = useApiRequest("/vehicles", {
		enabled: open && isBackendConnected,
	});

	const vehicles = useMemo<VehicleRecord[]>(() => {
		if (!open || !isBackendConnected || vehiclesRequest.status !== "success") {
			return [];
		}
		const raw = extractVehicleCollection(vehiclesRequest.data);
		return raw.map((item) => {
			const rec = item as Partial<VehicleRecord>;
			return {
				...rec,
				id: String(rec.id ?? rec.vehicleId ?? ""),
				make: String(rec.make ?? ""),
				model: String(rec.model ?? ""),
				sellingPriceInr: Number(rec.sellingPriceInr ?? 0),
				availability: rec.availability || "Available",
			} as VehicleRecord;
		});
	}, [open, isBackendConnected, vehiclesRequest.status, vehiclesRequest.data]);

	const filteredVehicles = useMemo(() => {
		const q = vehicleQuery.trim().toLowerCase();
		if (!q) return vehicles;
		return vehicles.filter((v) => {
			const title = formatVehicleTitle(v).toLowerCase();
			return (
				title.includes(q) ||
				v.make.toLowerCase().includes(q) ||
				v.model.toLowerCase().includes(q) ||
				String(v.variant ?? "").toLowerCase().includes(q) ||
				v.id.toLowerCase().includes(q)
			);
		});
	}, [vehicles, vehicleQuery]);

	const selectedVehicle = useMemo(
		() => vehicles.find((v) => v.id === selectedVehicleId) ?? null,
		[vehicles, selectedVehicleId],
	);

	const resetAndClose = useCallback(() => {
		setCustomerName("");
		setMobileNumber("");
		setVehicleQuery("");
		setSelectedVehicleId(null);
		setCustomerComment("");
		setFinanceRequired(null);
		setErrors({});
		onClose();
	}, [onClose]);

	useEffect(() => {
		if (!open) return undefined;
		previousFocusRef.current =
			document.activeElement instanceof HTMLElement
				? document.activeElement
				: null;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";

		const focusTimer = window.setTimeout(() => {
			nameInputRef.current?.focus();
		}, 0);

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
				resetAndClose();
				return;
			}
			if (event.key === "Tab" && dialogRef.current) {
				const focusables = getFocusableElements(dialogRef.current);
				if (focusables.length === 0) return;
				const first = focusables[0];
				const last = focusables[focusables.length - 1];
				if (event.shiftKey && document.activeElement === first) {
					event.preventDefault();
					last.focus();
				} else if (!event.shiftKey && document.activeElement === last) {
					event.preventDefault();
					first.focus();
				}
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => {
			window.clearTimeout(focusTimer);
			window.removeEventListener("keydown", handleKeyDown);
			document.body.style.overflow = prevOverflow;
			previousFocusRef.current?.focus();
		};
	}, [open, resetAndClose]);

	if (!open) return null;

	const validateName = (value: string): string | undefined => {
		if (value.trim().length < 2) {
			return "Customer name must be at least 2 characters.";
		}
		return undefined;
	};

	const validateMobile = (value: string): string | undefined => {
		if (!isIndianMobile(value.trim())) {
			return "Enter a valid 10-digit Indian mobile number.";
		}
		return undefined;
	};

	const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
		if (event.key === "Enter") {
			event.preventDefault();
		}
	};

	return (
		<div
			className={styles.backdrop}
			role="dialog"
			aria-modal="true"
			aria-labelledby={titleId}
			onClick={resetAndClose}
		>
			<div
				ref={dialogRef}
				className={styles.dialog}
				onClick={(e) => e.stopPropagation()}
			>
				<div className={styles.header}>
					<div>
						<h2 id={titleId} className={styles.title}>
							Add Buy Request
						</h2>
						<p className={styles.subtitle}>
							Manual Buy Request preview form (development preview only).
						</p>
					</div>
					<button
						type="button"
						className={styles.closeBtn}
						aria-label="Close Add Buy Request dialog"
						onClick={resetAndClose}
					>
						<X size={16} aria-hidden="true" />
					</button>
				</div>

				<form
					className={styles.body}
					noValidate
					onSubmit={(e) => e.preventDefault()}
				>
					<div className={styles.grid2}>
						<Input
							ref={nameInputRef}
							label="Customer Name *"
							placeholder="Enter customer full name"
							value={customerName}
							error={errors.customerName}
							onKeyDown={handleInputKeyDown}
							onChange={(e) => {
								const val = e.target.value;
								setCustomerName(val);
								if (errors.customerName) {
									setErrors((prev) => ({
										...prev,
										customerName: validateName(val),
									}));
								}
							}}
							onBlur={() =>
								setErrors((prev) => ({
									...prev,
									customerName: validateName(customerName),
								}))
							}
						/>

						<Input
							label="Mobile Number *"
							type="tel"
							inputMode="numeric"
							placeholder="10-digit mobile number"
							value={mobileNumber}
							error={errors.mobileNumber}
							onKeyDown={handleInputKeyDown}
							onChange={(e) => {
								const val = e.target.value;
								setMobileNumber(val);
								if (errors.mobileNumber) {
									setErrors((prev) => ({
										...prev,
										mobileNumber: validateMobile(val),
									}));
								}
							}}
							onBlur={() =>
								setErrors((prev) => ({
									...prev,
									mobileNumber: validateMobile(mobileNumber),
								}))
							}
						/>
					</div>

					<div className={styles.fieldGroup}>
						<span className={styles.fieldLabel}>Select Vehicle</span>
						<div className={styles.vehicleSearchBox}>
							<Input
								aria-label="Search vehicle inventory"
								placeholder="Search by vehicle name, brand, model, variant, or ID…"
								value={vehicleQuery}
								onKeyDown={handleInputKeyDown}
								onChange={(e) => setVehicleQuery(e.target.value)}
							/>

							{selectedVehicle && (
								<div className={styles.selectedBanner}>
									<span>
										Selected:{" "}
										<strong>{formatVehicleTitle(selectedVehicle)}</strong> (
										{selectedVehicle.id})
									</span>
									<Button
										type="button"
										variant="ghost"
										size="sm"
										onClick={() => setSelectedVehicleId(null)}
									>
										Clear
									</Button>
								</div>
							)}

							<div className={styles.vehicleList} role="listbox" aria-label="Vehicle results">
								{vehiclesRequest.isLoading ? (
									<p className={styles.vehicleEmpty}>
										Loading preview vehicle inventory…
									</p>
								) : vehiclesRequest.status === "error" ? (
									<p className={styles.vehicleEmpty}>
										Unable to load vehicle inventory.
									</p>
								) : filteredVehicles.length === 0 ? (
									<p className={styles.vehicleEmpty}>
										<Search
											size={14}
											aria-hidden="true"
											style={{ verticalAlign: "middle", marginRight: "0.35rem" }}
										/>
										No matching vehicles found.
									</p>
								) : (
									filteredVehicles.map((vehicle) => {
										const isSelected = vehicle.id === selectedVehicleId;
										const title = formatVehicleTitle(vehicle);
										return (
											<button
												key={vehicle.id}
												type="button"
												role="option"
												aria-selected={isSelected}
												className={`${styles.vehicleOption} ${
													isSelected ? styles.vehicleOptionSelected : ""
												}`}
												onClick={() => setSelectedVehicleId(vehicle.id)}
											>
												<div className={styles.vehicleOptionInfo}>
													<span className={styles.vehicleOptionTitle}>
														{title}
													</span>
													<span className={styles.vehicleOptionMeta}>
														{[
															vehicle.manufacturingYear || null,
															Number.isFinite(vehicle.sellingPriceInr)
																? formatInr(vehicle.sellingPriceInr)
																: null,
															vehicle.id,
														]
															.filter(Boolean)
															.join(" · ")}
													</span>
												</div>
												<Badge
													variant={getVehicleAvailabilityVariant(
														vehicle.availability,
													)}
												>
													{vehicle.availability}
												</Badge>
											</button>
										);
									})
								)}
							</div>
						</div>
					</div>

					<Textarea
						label="Customer Comment (optional)"
						rows={3}
						placeholder="Enter any customer questions or additional notes about this vehicle."
						value={customerComment}
						onChange={(e) => setCustomerComment(e.target.value)}
					/>

					<div className={styles.fieldGroup} role="radiogroup" aria-labelledby={financeGroupId}>
						<span id={financeGroupId} className={styles.fieldLabel}>
							Finance Required
						</span>
						<div className={styles.financeGroup}>
							<label className={styles.radioCard}>
								<input
									type="radio"
									name="financeRequired"
									value="yes"
									checked={financeRequired === "yes"}
									onChange={() => setFinanceRequired("yes")}
								/>
								<span>Yes</span>
							</label>
							<label className={styles.radioCard}>
								<input
									type="radio"
									name="financeRequired"
									value="no"
									checked={financeRequired === "no"}
									onChange={() => setFinanceRequired("no")}
								/>
								<span>No</span>
							</label>
						</div>
						<p className={styles.helperText}>
							Customer interest indicator only. Does not create a Finance Enquiry,
							indicate loan approval, or reserve the vehicle.
						</p>
					</div>

					<div className={styles.noticeBox} role="note">
						<Info size={16} className={styles.noticeIcon} aria-hidden="true" />
						<span>
							Customer consent requirements for manual requests are pending
							confirmation.
						</span>
					</div>
				</form>

				<div className={styles.footer}>
					<p id={disabledReasonId} className={styles.helperText}>
						Preview only. Requests cannot be saved yet.
					</p>
					<div className={styles.footerActions}>
						<Button type="button" variant="secondary" onClick={resetAndClose}>
							Cancel
						</Button>
						<Button
							type="button"
							variant="primary"
							disabled
							aria-describedby={disabledReasonId}
						>
							Add Request
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
}
