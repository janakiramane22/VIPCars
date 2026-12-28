import type { ChangeEvent } from "react";
import { Link } from "react-router";
import { ExternalLink, MessageCircle, Phone } from "lucide-react";
import {
	Badge,
	Card,
	CardContent,
	CardHeader,
	Input,
	Select,
} from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import type { PrivateSellerDetails } from "../../../types/vehicle";
import { isValidEmail, isValidPhone } from "../../../utils/validation";
import {
	formatIndianDate,
	formatPhoneDisplay,
} from "../../enquiries/utils/formatters";
import {
	formatTelHref,
	formatWhatsAppHref,
	getSellRequestStatusBadgeVariant,
	getSellRequestTypeBadgeVariant,
	type NormalizedSellRequest,
} from "../../sell-exchange/utils/formatters";

export const ACQUISITION_TYPE_OPTIONS = [
	{ label: "Purchase", value: "Purchase" },
	{ label: "Exchange", value: "Exchange" },
	{ label: "Other", value: "Other" },
];

export interface PrivateSellerFormState {
	name: string;
	phone: string;
	whatsapp: string;
	email: string;
	address: string;
	acquisitionType: string;
	purchasePriceInr: string;
}

export type PrivateSellerFormErrors = Partial<Record<keyof PrivateSellerFormState, string>>;

export const INITIAL_PRIVATE_SELLER: PrivateSellerFormState = {
	name: "",
	phone: "",
	whatsapp: "",
	email: "",
	address: "",
	acquisitionType: "Purchase",
	purchasePriceInr: "",
};

export function validatePrivateSeller(values: PrivateSellerFormState): {
	valid: boolean;
	errors: PrivateSellerFormErrors;
} {
	const errors: PrivateSellerFormErrors = {};
	const phone = String(values.phone ?? "").trim();
	const whatsapp = String(values.whatsapp ?? "").trim();
	const email = String(values.email ?? "").trim();
	const amountRaw = String(values.purchasePriceInr ?? "").trim();

	if (phone && !isValidPhone(phone)) {
		errors.phone = "Enter a valid 10–15 digit mobile number.";
	}
	if (whatsapp && !isValidPhone(whatsapp)) {
		errors.whatsapp = "Enter a valid 10–15 digit WhatsApp number.";
	}
	if (email && !isValidEmail(email)) {
		errors.email = "Enter a valid email address.";
	}
	if (amountRaw) {
		const num = Number(amountRaw);
		if (Number.isNaN(num) || num <= 0) {
			errors.purchasePriceInr = "Purchase amount must be greater than zero.";
		}
	}

	return {
		valid: Object.keys(errors).length === 0,
		errors,
	};
}

export function buildPrivateSellerPayload(
	values?: PrivateSellerFormState | null,
): (PrivateSellerDetails & {
	name: string;
	phone: string;
	whatsapp: string;
	email: string;
	address: string;
	acquisitionType: string;
}) | undefined {
	if (!values) return undefined;
	const name = String(values.name ?? "").trim();
	const phone = String(values.phone ?? "").trim();
	const whatsapp = String(values.whatsapp ?? "").trim();
	const email = String(values.email ?? "").trim();
	const address = String(values.address ?? "").trim();
	const amountRaw = String(values.purchasePriceInr ?? "").trim();
	const purchasePriceInr = amountRaw ? Number(amountRaw) : null;

	const hasAnyData =
		Boolean(name) ||
		Boolean(phone) ||
		Boolean(whatsapp) ||
		Boolean(email) ||
		Boolean(address) ||
		purchasePriceInr !== null;

	if (!hasAnyData) return undefined;

	return {
		name,
		phone,
		whatsapp,
		email,
		address,
		acquisitionType: values.acquisitionType || "Purchase",
		purchasePriceInr,
	};
}

function DetailField({
	label,
	value,
	mono = false,
}: {
	label: string;
	value: string;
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

export interface SellerReferenceCardProps {
	sellRequest?: NormalizedSellRequest | null;
	values?: PrivateSellerFormState;
	errors?: PrivateSellerFormErrors;
	onChange?: (field: keyof PrivateSellerFormState, value: string) => void;
	disabled?: boolean;
}

export function SellerReferenceCard({
	sellRequest = null,
	values = INITIAL_PRIVATE_SELLER,
	errors = {},
	onChange,
	disabled = false,
}: SellerReferenceCardProps) {
	if (sellRequest) {
		const telHref = formatTelHref(sellRequest.customer.phone);
		const waHref = sellRequest.customer.whatsappNumber
			? formatWhatsAppHref(sellRequest.customer.whatsappNumber)
			: null;

		return (
			<Card>
				<CardHeader
					title="Seller / Customer Reference"
					description="Read-only customer and request details from the verified submission. Never exposed on the public website."
					action={
						<div className={shared.filterActions}>
							<Badge variant="neutral">Read-only</Badge>
							<Link
								to={`/sell-requests/${encodeURIComponent(sellRequest.id)}`}
								className={shared.secondaryLinkBtnSm}
							>
								<ExternalLink size={14} aria-hidden="true" />
								<span>View Original Request</span>
							</Link>
							{telHref && (
								<a href={telHref} className={shared.secondaryLinkBtnSm}>
									<Phone size={14} aria-hidden="true" />
									<span>Contact Customer</span>
								</a>
							)}
							{waHref && (
								<a
									href={waHref}
									target="_blank"
									rel="noopener noreferrer"
									className={shared.secondaryLinkBtnSm}
								>
									<MessageCircle size={14} aria-hidden="true" />
									<span>WhatsApp Customer</span>
								</a>
							)}
						</div>
					}
				/>
				<CardContent>
					<dl className={shared.detailGrid4}>
						<DetailField
							label="Customer name"
							value={sellRequest.customer.name || "Not supplied"}
						/>
						<DetailField
							label="Mobile number"
							value={
								sellRequest.customer.phone
									? formatPhoneDisplay(sellRequest.customer.phone)
									: "Not supplied"
							}
							mono={Boolean(sellRequest.customer.phone)}
						/>
						<DetailField
							label="WhatsApp number"
							value={
								sellRequest.customer.whatsappNumber
									? formatPhoneDisplay(sellRequest.customer.whatsappNumber)
									: "Not supplied"
							}
							mono={Boolean(sellRequest.customer.whatsappNumber)}
						/>
						<DetailField
							label="Email address"
							value={sellRequest.customer.email || "Not supplied"}
						/>
						<div className={shared.detailField}>
							<dt className={shared.detailLabel}>Request type</dt>
							<dd>
								<Badge
									variant={getSellRequestTypeBadgeVariant(
										sellRequest.requestType,
									)}
								>
									{sellRequest.requestType}
								</Badge>
							</dd>
						</div>
						<DetailField
							label="Request ID"
							value={sellRequest.id}
							mono
						/>
						<div className={shared.detailField}>
							<dt className={shared.detailLabel}>Request status</dt>
							<dd>
								<Badge
									variant={getSellRequestStatusBadgeVariant(
										sellRequest.status,
									)}
								>
									{sellRequest.status}
								</Badge>
							</dd>
						</div>
						<DetailField
							label="Verification date"
							value={
								sellRequest.verifiedAt
									? formatIndianDate(sellRequest.verifiedAt)
									: "Not recorded"
							}
						/>
						<DetailField
							label="Customer expected price"
							value={
								sellRequest.vehicle.expectedPrice !== undefined &&
								sellRequest.vehicle.expectedPrice !== null &&
								sellRequest.vehicle.expectedPrice !== ""
									? String(sellRequest.vehicle.expectedPrice)
									: "Not supplied"
							}
						/>
					</dl>
				</CardContent>
			</Card>
		);
	}

	const handleField =
		(field: keyof PrivateSellerFormState) =>
		(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
			onChange?.(field, event.target.value);
		};

	return (
		<Card>
			<CardHeader
				title="Seller / Acquisition Reference (Private)"
				description="Admin-only / Private — Optional seller and acquisition details. Never exposed on the public website."
				action={<Badge variant="neutral">Admin-only / Private</Badge>}
			/>
			<CardContent>
				<div className={shared.formFieldsStack}>
					<div className={shared.formGrid3}>
						<Input
							label="Seller / Customer name (optional)"
							placeholder="e.g. Arun Kumar"
							disabled={disabled}
							value={values.name}
							onChange={handleField("name")}
							error={errors.name}
						/>
						<Input
							label="Mobile number (optional)"
							type="tel"
							placeholder="e.g. 9876543210"
							disabled={disabled}
							value={values.phone}
							onChange={handleField("phone")}
							error={errors.phone}
						/>
						<Input
							label="WhatsApp number (optional)"
							type="tel"
							placeholder="Optional WhatsApp number"
							disabled={disabled}
							value={values.whatsapp}
							onChange={handleField("whatsapp")}
							error={errors.whatsapp}
						/>
						<Input
							label="Email address (optional)"
							type="email"
							placeholder="seller@example.com"
							disabled={disabled}
							value={values.email}
							onChange={handleField("email")}
							error={errors.email}
						/>
						<Input
							label="Address (optional)"
							placeholder="City or street address"
							disabled={disabled}
							value={values.address}
							onChange={handleField("address")}
							error={errors.address}
						/>
					</div>

					<div className={shared.formGrid2}>
						<Select
							label="Acquisition type"
							options={ACQUISITION_TYPE_OPTIONS}
							disabled={disabled}
							value={values.acquisitionType}
							onChange={handleField("acquisitionType")}
						/>
						<Input
							label="Purchase amount (INR, optional · Private)"
							type="number"
							inputMode="numeric"
							min={1}
							placeholder="Private dealership acquisition cost"
							hint="Stored privately for Admin reference only."
							disabled={disabled}
							value={values.purchasePriceInr}
							onChange={handleField("purchasePriceInr")}
							error={errors.purchasePriceInr}
						/>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
