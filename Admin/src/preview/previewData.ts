import type { User } from "../types/auth";
import type { BuyEnquiryRecord } from "../types/buyEnquiry";
import type { CustomerProfileSummary } from "../types/customer";
import type { FinanceEnquiryRecord } from "../types/financeEnquiry";
import { MANAGER_DEFAULT_PERMISSIONS } from "../types/permissions";
import type { SellRequestRecord } from "../types/sellRequest";
import type { DealershipSettings } from "../types/settings";
import type { TestimonialRecord } from "../types/testimonial";
import type { VehicleRecord } from "../types/vehicle";
import { FALLBACK_FORM_OPTIONS, type FallbackFormOptionsMap } from "../services/useFormOptions";

export const DEMO_MANAGER_USER: User = {
	id: "USR-PREVIEW-001",
	name: "Arjun Karthik (Demo Manager)",
	email: "demo@vipcars.test",
	role: "manager",
	permissions: { ...MANAGER_DEFAULT_PERMISSIONS },
};

export interface PreviewFilterRange {
	id: string;
	label: string;
	min: number | null;
	max: number | null;
	enabled: boolean;
	order: number;
}

export interface PreviewVehicleFiltersConfig {
	categorySettings: Array<{ key: string; enabled: boolean; order: number }>;
	categories: {
		price: PreviewFilterRange[];
		km: PreviewFilterRange[];
	};
	updatedAt: string;
}

export interface PreviewStore {
	vehicles: VehicleRecord[];
	customers: CustomerProfileSummary[];
	buyEnquiries: BuyEnquiryRecord[];
	sellRequests: SellRequestRecord[];
	financeEnquiries: FinanceEnquiryRecord[];
	testimonials: TestimonialRecord[];
	settings: DealershipSettings;
	vehicleFilters: PreviewVehicleFiltersConfig;
	formOptions: FallbackFormOptionsMap;
	nextSeq: number;
}

function makeVehiclePreviewSvg(label: string, bgHex: string, accentHex: string): string {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
  <rect width="800" height="500" fill="${bgHex}"/>
  <rect x="40" y="40" width="720" height="420" rx="18" fill="none" stroke="${accentHex}" stroke-opacity="0.35" stroke-width="3"/>
  <path d="M170 300 L225 225 Q245 205 280 205 L480 205 Q520 205 550 230 L615 275 Q640 285 640 315 L640 335 L160 335 L160 310 Z" fill="${accentHex}" fill-opacity="0.22" stroke="${accentHex}" stroke-width="4"/>
  <circle cx="255" cy="340" r="38" fill="${bgHex}" stroke="${accentHex}" stroke-width="6"/>
  <circle cx="545" cy="340" r="38" fill="${bgHex}" stroke="${accentHex}" stroke-width="6"/>
  <text x="400" y="130" text-anchor="middle" font-family="system-ui, sans-serif" font-size="28" font-weight="700" fill="#ffffff">${label}</text>
  <text x="400" y="420" text-anchor="middle" font-family="monospace" font-size="18" fill="#cbd5e1">LOCAL PREVIEW ASSET</text>
</svg>`;
	return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function createInitialPreviewStore(): PreviewStore {
	const vehicles: VehicleRecord[] = [
		{
			id: "VIP-CRETA-WHT-001",
			vehicleId: "VIP-CRETA-WHT-001",
			make: "Hyundai",
			model: "Creta",
			variant: "SX (O) Turbo",
			manufacturingYear: 2022,
			fuelType: "Petrol",
			transmission: "Automatic",
			kilometresDriven: 24500,
			ownersCount: 1,
			colour: "Polar White",
			bodyType: "Compact SUV",
			registrationLocation: "TN-38 (Coimbatore)",
			sellingPriceInr: 1585000,
			availability: "Available",
			isMechanicVerified: true,
			description: "Single-owner showroom-serviced Creta SX (O) with full service history and panoramic sunroof.",
			additionalNotes: "Front tyres replaced at 22,000 km.",
			images: [
				{
					id: "img-creta-1",
					name: "front-view.svg",
					url: makeVehiclePreviewSvg("2022 Hyundai Creta SX(O)", "#1e293b", "#f59e0b"),
				},
			],
			privateSeller: {
				sellerName: "Ramesh Krishnan",
				sellerPhone: "9842200101",
				sellerEmail: "ramesh.demo@example.test",
				purchasePriceInr: 1440000,
				notes: "Demo private seller record (not visible publicly).",
			},
			createdAt: "2026-11-10T09:30:00.000Z",
			updatedAt: "2026-12-20T11:15:00.000Z",
		},
		{
			id: "VIP-CITY-SLV-002",
			vehicleId: "VIP-CITY-SLV-002",
			make: "Honda",
			model: "City",
			variant: "ZX CVT",
			manufacturingYear: 2021,
			fuelType: "Petrol",
			transmission: "CVT",
			kilometresDriven: 31200,
			ownersCount: 1,
			colour: "Lunar Silver",
			bodyType: "Sedan",
			registrationLocation: "TN-37 (Coimbatore South)",
			sellingPriceInr: 1140000,
			availability: "Available",
			isMechanicVerified: true,
			description: "Well-maintained Honda City ZX CVT with lane-watch camera and leather upholstery.",
			additionalNotes: "Zero-dep insurance valid till August 2027.",
			images: [
				{
					id: "img-city-1",
					name: "city-front.svg",
					url: makeVehiclePreviewSvg("2021 Honda City ZX CVT", "#0f172a", "#38bdf8"),
				},
			],
			privateSeller: {
				sellerName: "Meenakshi Sundaram",
				sellerPhone: "9842200102",
				sellerEmail: "",
				purchasePriceInr: 1025000,
				notes: "Demo seller record.",
			},
			createdAt: "2026-11-18T14:00:00.000Z",
			updatedAt: "2026-12-19T16:40:00.000Z",
		},
		{
			id: "VIP-INNOVA-GRY-003",
			vehicleId: "VIP-INNOVA-GRY-003",
			make: "Toyota",
			model: "Innova Crysta",
			variant: "2.4 ZX 7 STR",
			manufacturingYear: 2020,
			fuelType: "Diesel",
			transmission: "Automatic",
			kilometresDriven: 54000,
			ownersCount: 1,
			colour: "Avant-Garde Bronze",
			bodyType: "MPV",
			registrationLocation: "TN-66 (Coimbatore Central)",
			sellingPriceInr: 1990000,
			availability: "Reserved",
			isMechanicVerified: true,
			description: "7-seater Innova Crysta ZX Diesel Automatic with captain seats.",
			additionalNotes: "Token advance received; awaiting bank disbursement.",
			images: [
				{
					id: "img-innova-1",
					name: "innova-front.svg",
					url: makeVehiclePreviewSvg("2020 Toyota Innova Crysta", "#1c1917", "#fbbf24"),
				},
			],
			privateSeller: {
				sellerName: "Senthil Nathan",
				sellerPhone: "9842200103",
				sellerEmail: "",
				purchasePriceInr: 1810000,
				notes: "Demo seller record.",
			},
			createdAt: "2026-11-25T10:15:00.000Z",
			updatedAt: "2026-12-22T09:00:00.000Z",
		},
		{
			id: "VIP-SWIFT-RED-004",
			vehicleId: "VIP-SWIFT-RED-004",
			make: "Maruti Suzuki",
			model: "Swift",
			variant: "ZXI+ AMT",
			manufacturingYear: 2023,
			fuelType: "Petrol",
			transmission: "AMT",
			kilometresDriven: 14200,
			ownersCount: 1,
			colour: "Solid Fire Red",
			bodyType: "Hatchback",
			registrationLocation: "TN-38 (Coimbatore)",
			sellingPriceInr: 765000,
			availability: "Available",
			isMechanicVerified: false,
			description: "Low-mileage Swift ZXI+ AMT with Apple CarPlay and rear camera.",
			additionalNotes: "Scheduled for mechanic verification.",
			images: [
				{
					id: "img-swift-1",
					name: "swift-front.svg",
					url: makeVehiclePreviewSvg("2023 Maruti Swift ZXI+", "#271418", "#f87171"),
				},
			],
			privateSeller: null,
			createdAt: "2026-12-05T11:20:00.000Z",
			updatedAt: "2026-12-21T15:10:00.000Z",
		},
		{
			id: "VIP-XUV700-BLU-005",
			vehicleId: "VIP-XUV700-BLU-005",
			make: "Mahindra",
			model: "XUV700",
			variant: "AX7 Diesel AT",
			manufacturingYear: 2022,
			fuelType: "Diesel",
			transmission: "Automatic",
			kilometresDriven: 38900,
			ownersCount: 1,
			colour: "Midnight Black",
			bodyType: "SUV",
			registrationLocation: "TN-39 (Tiruppur)",
			sellingPriceInr: 2150000,
			availability: "Sold",
			isMechanicVerified: true,
			description: "ADAS-equipped XUV700 AX7 Diesel Automatic in pristine condition.",
			additionalNotes: "Delivered to customer on 18 Dec 2026.",
			images: [
				{
					id: "img-xuv-1",
					name: "xuv-front.svg",
					url: makeVehiclePreviewSvg("2022 Mahindra XUV700 AX7", "#111827", "#60a5fa"),
				},
			],
			privateSeller: null,
			createdAt: "2026-10-12T08:45:00.000Z",
			updatedAt: "2026-12-18T17:30:00.000Z",
		},
	];

	const customers: CustomerProfileSummary[] = [
		{
			customerId: "CUST-0001",
			primaryName: "Praveen Kumar",
			normalizedMobile: "9894011223",
			observedNames: ["Praveen Kumar", "Praveen K"],
			hasNameMismatch: true,
			isRepeatCustomer: true,
			totalEnquiries: 3,
			lastEnquiryAt: "2026-12-24T10:30:00.000Z",
			createdAt: "2026-11-02T09:00:00.000Z",
		},
		{
			customerId: "CUST-0002",
			primaryName: "Divya Bharathi",
			normalizedMobile: "9789022334",
			observedNames: ["Divya Bharathi"],
			hasNameMismatch: false,
			isRepeatCustomer: false,
			totalEnquiries: 1,
			lastEnquiryAt: "2026-12-23T15:45:00.000Z",
			createdAt: "2026-12-23T15:45:00.000Z",
		},
		{
			customerId: "CUST-0003",
			primaryName: "vigneshwaran S",
			normalizedMobile: "9944033445",
			observedNames: ["Vigneshwaran S"],
			hasNameMismatch: false,
			isRepeatCustomer: true,
			totalEnquiries: 2,
			lastEnquiryAt: "2026-12-21T12:15:00.000Z",
			createdAt: "2026-12-01T11:00:00.000Z",
		},
	];

	const buyEnquiries: BuyEnquiryRecord[] = [
		{
			id: "BUY-2026-001",
			customerId: "CUST-0001",
			customerName: "Praveen Kumar",
			mobileNumber: "9894011223",
			normalizedMobile: "9894011223",
			vehicleId: "VIP-CRETA-WHT-001",
			vehicleLabel: "Hyundai Creta SX (O) Turbo",
			vehicleYear: 2022,
			vehicleVariant: "SX (O) Turbo",
			vehicleAvailability: "Available",
			vehiclePriceSnapshot: 1585000,
			vehicleImageUrl: vehicles[0].images?.[0]?.url,
			status: "Pending",
			financeRequired: true,
			source: "WEBSITE",
			consentAccepted: true,
			consentVersion: "1.0",
			submittedAt: "2026-12-24T10:30:00.000Z",
			updatedAt: "2026-12-24T10:30:00.000Z",
			internalNotes: [
				{
					id: "NOTE-BUY-1",
					note: "Customer requested test drive slot for Saturday morning.",
					activityType: "Call",
					followUpDate: "2026-12-27",
					followUpState: "Pending",
					createdByName: "Arjun Karthik",
					createdAt: "2026-12-24T11:00:00.000Z",
				},
			],
		},
		{
			id: "BUY-2026-002",
			customerId: "CUST-0002",
			customerName: "Divya Bharathi",
			mobileNumber: "9789022334",
			normalizedMobile: "9789022334",
			vehicleId: "VIP-CITY-SLV-002",
			vehicleLabel: "Honda City ZX CVT",
			vehicleYear: 2021,
			vehicleVariant: "ZX CVT",
			vehicleAvailability: "Available",
			vehiclePriceSnapshot: 1140000,
			vehicleImageUrl: vehicles[1].images?.[0]?.url,
			status: "Contacted",
			financeRequired: false,
			source: "WEBSITE",
			consentAccepted: true,
			consentVersion: "1.0",
			submittedAt: "2026-12-23T15:45:00.000Z",
			updatedAt: "2026-12-24T09:20:00.000Z",
			internalNotes: [],
		},
		{
			id: "BUY-2026-003",
			customerId: "CUST-0003",
			customerName: "Vigneshwaran S",
			mobileNumber: "9944033445",
			normalizedMobile: "9944033445",
			vehicleId: "VIP-SWIFT-RED-004",
			vehicleLabel: "Maruti Suzuki Swift ZXI+ AMT",
			vehicleYear: 2023,
			vehicleVariant: "ZXI+ AMT",
			vehicleAvailability: "Available",
			vehiclePriceSnapshot: 765000,
			vehicleImageUrl: vehicles[3].images?.[0]?.url,
			status: "Interested",
			source: "WEBSITE",
			consentAccepted: true,
			consentVersion: "1.0",
			submittedAt: "2026-12-21T12:15:00.000Z",
			updatedAt: "2026-12-22T14:00:00.000Z",
			internalNotes: [],
		},
	];

	const sellRequests: SellRequestRecord[] = [
		{
			id: "SELL-2026-001",
			type: "Sell",
			status: "Pending",
			submittedAt: "2026-12-24T08:30:00.000Z",
			updatedAt: "2026-12-24T08:30:00.000Z",
			customerId: "CUST-0001",
			customer: {
				name: "Praveen K",
				phone: "9894011223",
				contactMethod: "WhatsApp",
				city: "Coimbatore",
				notes: "Looking for quick inspection this week.",
			},
			vehicle: {
				category: "Passenger Car (Hatchback / Sedan / SUV)",
				year: "2020",
				brand: "Tata",
				model: "Nexon",
				variant: "XZ+ Diesel",
				km: 42000,
				fuel: "Diesel",
				transmission: "Manual",
				condition: "Good",
				expectedPrice: "8.25",
				photoCount: 0,
			},
			conditionDisclosure: "Minor scratch on rear bumper; all services done at authorised Tata centre.",
			consent: {
				accepted: true,
				consentType: "sell_request",
				consentVersion: "1.0",
				consentText: "I confirm the submitted vehicle details are accurate and allow VIP CARS to contact me.",
				timestamp: "2026-12-24T08:30:00.000Z",
			},
			photoUploadStatus: "none",
			photos: [],
			internalNotes: [
				{
					id: "NOTE-SELL-1",
					note: "Call customer to confirm showroom inspection appointment.",
					activityType: "Inspection",
					followUpDate: "2026-12-25",
					followUpState: "Pending",
					createdByName: "Arjun Karthik",
					createdAt: "2026-12-24T09:00:00.000Z",
				},
			],
		},
		{
			id: "SELL-2026-002",
			type: "Sell",
			status: "Verified",
			submittedAt: "2026-12-20T11:00:00.000Z",
			updatedAt: "2026-12-22T16:15:00.000Z",
			customerId: "CUST-0003",
			customer: {
				name: "Vigneshwaran S",
				phone: "9944033445",
				contactMethod: "Phone",
				city: "Pollachi",
				notes: "RC and insurance ready.",
			},
			vehicle: {
				category: "Passenger Car (Hatchback / Sedan / SUV)",
				year: "2021",
				brand: "Kia",
				model: "Seltos",
				variant: "HTX Petrol",
				km: 29500,
				fuel: "Petrol",
				transmission: "Manual",
				condition: "Excellent",
				expectedPrice: "11.50",
				photoCount: 0,
			},
			conditionDisclosure: "No accident history; single owner.",
			consent: {
				accepted: true,
				consentType: "sell_request",
				consentVersion: "1.0",
				consentText: "I confirm the submitted vehicle details are accurate and allow VIP CARS to contact me.",
				timestamp: "2026-12-20T11:00:00.000Z",
			},
			photoUploadStatus: "none",
			photos: [],
			internalNotes: [],
		},
		{
			id: "SELL-2026-003",
			type: "Sell",
			status: "Rejected",
			rejectionReason: "Out-of-state commercial registration not eligible for showroom inventory.",
			submittedAt: "2026-12-15T13:10:00.000Z",
			updatedAt: "2026-12-16T10:00:00.000Z",
			customerId: "CUST-0002",
			customer: {
				name: "Divya Bharathi",
				phone: "9789022334",
				contactMethod: "Phone",
				city: "Coimbatore",
				notes: "",
			},
			vehicle: {
				category: "Passenger Car (Hatchback / Sedan / SUV)",
				year: "2014",
				brand: "Chevrolet",
				model: "Beat",
				variant: "LT",
				km: 98000,
				fuel: "Diesel",
				transmission: "Manual",
				condition: "Fair",
				expectedPrice: "2.40",
				photoCount: 0,
			},
			conditionDisclosure: "Clutch overhaul pending.",
			consent: {
				accepted: true,
				consentType: "sell_request",
				consentVersion: "1.0",
				consentText: "I confirm the submitted vehicle details are accurate.",
				timestamp: "2026-12-15T13:10:00.000Z",
			},
			photoUploadStatus: "none",
			photos: [],
			internalNotes: [],
		},
	];

	const financeEnquiries: FinanceEnquiryRecord[] = [
		{
			id: "FIN-2026-001",
			customerId: "CUST-0001",
			customerName: "Praveen Kumar",
			phone: "9894011223",
			normalizedMobile: "9894011223",
			selectedCarId: "VIP-CRETA-WHT-001",
			carLabel: "2022 Hyundai Creta (₹15.85 lakh)",
			vehiclePrice: "15.85",
			downPayment: "3.85",
			tenureMonths: "48",
			interestRate: "11.5",
			estimatedEmi: 31297,
			employmentType: "Salaried",
			incomeRange: "₹50,000 – ₹1,00,000",
			message: "Prefer HDFC or Axis Bank loan options.",
			eligibilityStatus: "Pending Review",
			contactStatus: "Not Contacted",
			internalNotes: [
				{
					id: "NOTE-FIN-1",
					note: "Collect last 3 months payslip and Form 16.",
					activityType: "Document Check",
					followUpDate: "2026-12-28",
					followUpState: "Pending",
					createdByName: "Arjun Karthik",
					createdAt: "2026-12-24T12:00:00.000Z",
				},
			],
			submittedAt: "2026-12-24T10:45:00.000Z",
			updatedAt: "2026-12-24T12:00:00.000Z",
		},
		{
			id: "FIN-2026-002",
			customerId: "CUST-0003",
			customerName: "Vigneshwaran S",
			phone: "9944033445",
			normalizedMobile: "9944033445",
			selectedCarId: "VIP-CITY-SLV-002",
			carLabel: "2021 Honda City (₹11.40 lakh)",
			vehiclePrice: "11.40",
			downPayment: "2.40",
			tenureMonths: "36",
			interestRate: "9.5",
			estimatedEmi: 28830,
			employmentType: "Self-Employed / Business",
			incomeRange: "Above ₹1,00,000",
			message: "ITR for 2 years available.",
			eligibilityStatus: "Eligible",
			contactStatus: "Contacted",
			internalNotes: [],
			submittedAt: "2026-12-20T14:30:00.000Z",
			updatedAt: "2026-12-21T11:00:00.000Z",
		},
	];

	const testimonials: TestimonialRecord[] = [
		{
			id: "TEST-001",
			customerName: "Karthikeyan R",
			vehicleModel: "Hyundai Creta SX",
			vehiclePurchased: "2022 Hyundai Creta",
			title: "Transparent paperwork and smooth delivery",
			content: "Bought my Creta from VIP CARS Gandhipuram. All RC transfer and insurance steps were handled clearly.",
			language: "en",
			status: "Published",
			customerConsentConfirmed: true,
			photoUrl: null,
			createdAt: "2026-11-12T10:00:00.000Z",
			updatedAt: "2026-11-15T12:00:00.000Z",
		},
		{
			id: "TEST-002",
			customerName: "அருண் பிரசாத்",
			vehicleModel: "Honda City ZX",
			vehiclePurchased: "2021 Honda City",
			title: "நம்பகமான சேவை மற்றும் சிறந்த கார் தரம்",
			content: "வாகனத்தின் முழு வரலாறும் வெளிப்படையாக விளக்கப்பட்டது. மிகவும் திருப்திகரமான அனுபவம்.",
			language: "ta",
			status: "Draft",
			customerConsentConfirmed: false,
			photoUrl: null,
			createdAt: "2026-12-18T16:00:00.000Z",
			updatedAt: "2026-12-18T16:00:00.000Z",
		},
	];

	const settings: DealershipSettings = {
		businessProfile: {
			dealershipName: "VIP CARS",
			showroomName: "VIP CARS Gandhipuram",
			businessDescription:
				"VIP CARS is a pre-owned car dealership in Gandhipuram, Coimbatore, owning and selling its own inspected vehicles—backed by verified documents and clear guidance.",
			logoUrl: null,
		},
		contactInfo: {
			primaryPhone: "+91 98422 00000",
			secondaryPhones: ["+91 422 249 0000"],
			whatsappNumber: "+91 98422 00000",
			email: "hello@vipcars.example.test",
			instagramUrl: "",
			youtubeUrl: "",
		},
		showroomInfo: {
			addressLine: "468 Ponnaiyan Street, Cross Cut Road, Ram Nagar, Gandhipuram",
			city: "Coimbatore",
			state: "Tamil Nadu",
			country: "India",
			pinCode: "641009",
			landmark: "Near Cross Cut Road Signal",
			googleMapsUrl: "https://maps.google.com/?q=Gandhipuram+Coimbatore",
		},
		operatingHours: {
			days: [
				{ day: "Monday", isClosed: false, openTime: "09:30", closeTime: "19:30" },
				{ day: "Tuesday", isClosed: false, openTime: "09:30", closeTime: "19:30" },
				{ day: "Wednesday", isClosed: false, openTime: "09:30", closeTime: "19:30" },
				{ day: "Thursday", isClosed: false, openTime: "09:30", closeTime: "19:30" },
				{ day: "Friday", isClosed: false, openTime: "09:30", closeTime: "19:30" },
				{ day: "Saturday", isClosed: false, openTime: "09:30", closeTime: "19:30" },
				{ day: "Sunday", isClosed: true, openTime: "", closeTime: "" },
			],
		},
		notifications: {
			rules: [
				{ key: "newBuyEnquiry", label: "New Buy Enquiry Alert", enabled: true, channel: "In-App" },
				{ key: "newSellRequest", label: "New Sell Request Alert", enabled: true, channel: "In-App" },
				{ key: "newFinanceEnquiry", label: "New Finance Enquiry Alert", enabled: true, channel: "In-App" },
			],
		},
		regionalPreferences: {
			language: "en",
			currency: "INR",
			timezone: "Asia/Kolkata",
		},
	};

	const vehicleFilters: PreviewVehicleFiltersConfig = {
		categorySettings: [
			{ key: "brand", enabled: true, order: 1 },
			{ key: "model", enabled: true, order: 2 },
			{ key: "price", enabled: true, order: 3 },
			{ key: "year", enabled: true, order: 4 },
			{ key: "fuel", enabled: true, order: 5 },
			{ key: "transmission", enabled: true, order: 6 },
			{ key: "bodyType", enabled: true, order: 7 },
			{ key: "ownership", enabled: true, order: 8 },
			{ key: "km", enabled: true, order: 9 },
		],
		categories: {
			price: [
				{ id: "p-1", label: "Under ₹10 Lakh", min: null, max: 10, enabled: true, order: 1 },
				{ id: "p-2", label: "₹10 – ₹18 Lakh", min: 10, max: 18, enabled: true, order: 2 },
				{ id: "p-3", label: "Above ₹18 Lakh", min: 18, max: null, enabled: true, order: 3 },
			],
			km: [
				{ id: "k-1", label: "Under 25,000 km", min: null, max: 25000, enabled: true, order: 1 },
				{ id: "k-2", label: "25,000 – 50,000 km", min: 25000, max: 50000, enabled: true, order: 2 },
				{ id: "k-3", label: "Above 50,000 km", min: 50000, max: null, enabled: true, order: 3 },
			],
		},
		updatedAt: "2026-12-20T10:00:00.000Z",
	};

	const formOptions = JSON.parse(JSON.stringify(FALLBACK_FORM_OPTIONS)) as FallbackFormOptionsMap;

	return {
		vehicles,
		customers,
		buyEnquiries,
		sellRequests,
		financeEnquiries,
		testimonials,
		settings,
		vehicleFilters,
		formOptions,
		nextSeq: 100,
	};
}
