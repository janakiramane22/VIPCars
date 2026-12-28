import {
	isValidEmail,
	isValidPhone,
	isValidPinCode,
	isValidUrl,
} from "../../utils/validation";
import type { OperatingHourItem } from "./types";

export interface BusinessProfileValues {
	dealershipName: string;
	phone: string;
	email: string;
	website: string;
	address: string;
	description: string;
}

export interface ContactInfoValues {
	primaryPhone: string;
	secondaryPhone: string;
	whatsappNumber: string;
	supportEmail: string;
	salesEmail: string;
}

export interface ShowroomInfoValues {
	showroomName: string;
	addressLine: string;
	area: string;
	city: string;
	state: string;
	postalCode: string;
	mapUrl: string;
}

export interface PasswordChangeValues {
	currentPassword: string;
	newPassword: string;
	confirmPassword: string;
}

export type ValidationResult<T> = {
	valid: boolean;
	errors: Partial<Record<keyof T, string>>;
};

export function validateBusinessProfile(
	values: BusinessProfileValues,
): ValidationResult<BusinessProfileValues> {
	const errors: Partial<Record<keyof BusinessProfileValues, string>> = {};
	const dealershipName = String(values.dealershipName ?? "").trim();
	const phone = String(values.phone ?? "").trim();
	const email = String(values.email ?? "").trim();
	const website = String(values.website ?? "").trim();
	const address = String(values.address ?? "").trim();
	const description = String(values.description ?? "").trim();

	if (dealershipName.length < 2) {
		errors.dealershipName = "Dealership name is required.";
	}
	if (!isValidPhone(phone)) {
		errors.phone = "Enter a valid primary phone number.";
	}
	if (email && !isValidEmail(email)) {
		errors.email = "Enter a valid email address or leave blank.";
	}
	if (website && !isValidUrl(website)) {
		errors.website =
			"Enter a valid URL starting with http:// or https://, or leave blank.";
	}
	if (address.length < 2) {
		errors.address = "Business address is required.";
	}
	if (description.length > 500) {
		errors.description = "Maximum 500 characters.";
	}

	return { valid: Object.keys(errors).length === 0, errors };
}

export function validateContactInfo(
	values: ContactInfoValues,
): ValidationResult<ContactInfoValues> {
	const errors: Partial<Record<keyof ContactInfoValues, string>> = {};
	const primaryPhone = String(values.primaryPhone ?? "").trim();
	const secondaryPhone = String(values.secondaryPhone ?? "").trim();
	const whatsappNumber = String(values.whatsappNumber ?? "").trim();
	const supportEmail = String(values.supportEmail ?? "").trim();
	const salesEmail = String(values.salesEmail ?? "").trim();

	if (!isValidPhone(primaryPhone)) {
		errors.primaryPhone = "Enter a valid primary phone number.";
	}
	if (secondaryPhone && !isValidPhone(secondaryPhone)) {
		errors.secondaryPhone = "Enter a valid phone number or leave blank.";
	}
	if (!isValidPhone(whatsappNumber)) {
		errors.whatsappNumber = "Enter a valid WhatsApp number.";
	}
	if (supportEmail && !isValidEmail(supportEmail)) {
		errors.supportEmail = "Enter a valid email address or leave blank.";
	}
	if (salesEmail && !isValidEmail(salesEmail)) {
		errors.salesEmail = "Enter a valid email address or leave blank.";
	}

	return { valid: Object.keys(errors).length === 0, errors };
}

export function validateShowroom(
	values: ShowroomInfoValues,
): ValidationResult<ShowroomInfoValues> {
	const errors: Partial<Record<keyof ShowroomInfoValues, string>> = {};
	const showroomName = String(values.showroomName ?? "").trim();
	const addressLine = String(values.addressLine ?? "").trim();
	const city = String(values.city ?? "").trim();
	const state = String(values.state ?? "").trim();
	const postalCode = String(values.postalCode ?? "").trim();
	const mapUrl = String(values.mapUrl ?? "").trim();

	if (showroomName.length < 2) errors.showroomName = "Showroom name is required.";
	if (addressLine.length < 2) errors.addressLine = "Street address is required.";
	if (city.length < 2) errors.city = "City is required.";
	if (state.length < 2) errors.state = "State is required.";
	if (!isValidPinCode(postalCode)) {
		errors.postalCode = "Postal code must be a valid 6-digit PIN code.";
	}
	if (mapUrl && !isValidUrl(mapUrl)) {
		errors.mapUrl =
			"Enter a valid URL starting with http:// or https://, or leave blank.";
	}

	return { valid: Object.keys(errors).length === 0, errors };
}

export interface OperatingHourError {
	openTime?: string;
	closeTime?: string;
}

export function validateOperatingHours(days: OperatingHourItem[]): {
	valid: boolean;
	dayErrors: OperatingHourError[];
} {
	const dayErrors = days.map((entry) => {
		const err: OperatingHourError = {};
		if (!entry.isClosed) {
			if (!entry.openTime) {
				err.openTime = "Opening time is required when open.";
			}
			if (!entry.closeTime) {
				err.closeTime = "Closing time is required when open.";
			}
			if (entry.openTime && entry.closeTime && entry.closeTime <= entry.openTime) {
				err.closeTime = "Closing time must be after opening time.";
			}
		}
		return err;
	});

	const valid = dayErrors.every((e) => Object.keys(e).length === 0);
	return { valid, dayErrors };
}

export function validatePasswordChange(
	values: PasswordChangeValues,
): ValidationResult<PasswordChangeValues> {
	const errors: Partial<Record<keyof PasswordChangeValues, string>> = {};
	if (!values.currentPassword) {
		errors.currentPassword = "Current password is required.";
	}
	if (!values.newPassword || values.newPassword.length < 10) {
		errors.newPassword = "New password must be at least 10 characters.";
	}
	if (!values.confirmPassword) {
		errors.confirmPassword = "Confirm your new password.";
	} else if (values.newPassword !== values.confirmPassword) {
		errors.confirmPassword = "New password and confirmation do not match.";
	}

	return { valid: Object.keys(errors).length === 0, errors };
}
