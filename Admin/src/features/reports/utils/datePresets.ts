export function computePresetDates(preset: string): {
	startDate: string;
	endDate: string;
} {
	const now = new Date();
	const toIso = (d: Date): string => {
		const y = d.getFullYear();
		const m = String(d.getMonth() + 1).padStart(2, "0");
		const day = String(d.getDate()).padStart(2, "0");
		return `${y}-${m}-${day}`;
	};
	const endDate = toIso(now);
	const start = new Date(now);
	if (preset === "last-7-days") {
		start.setDate(start.getDate() - 6);
	} else if (preset === "last-30-days") {
		start.setDate(start.getDate() - 29);
	} else {
		start.setDate(1);
	}
	return {
		startDate: toIso(start),
		endDate,
	};
}
