import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { useAuth } from "../../../app/auth/useAuth";
import { Badge, Button, CollapsibleSection, Input } from "../../../components/ui";
import { apiClient } from "../../../services/apiClient";
import shared from "../../../styles/AdminFeature.module.css";
import styles from "../Settings.module.css";

interface CategoryMeta {
	label: string;
	mode: string;
	unit?: string;
}

const CATEGORY_LABELS: Record<string, CategoryMeta> = {
	brand: { label: "Brand", mode: "Auto from inventory" },
	model: { label: "Model", mode: "Auto from inventory" },
	price: { label: "Budget (Price Range)", mode: "Custom ranges", unit: "₹ Lakh" },
	year: { label: "Manufacturing Year", mode: "Auto from inventory" },
	fuel: { label: "Fuel Type", mode: "Auto from inventory" },
	transmission: { label: "Transmission", mode: "Auto from inventory" },
	bodyType: { label: "Body Type", mode: "Auto from inventory" },
	ownership: { label: "Ownership", mode: "Auto from inventory" },
	km: { label: "Kilometres Driven", mode: "Custom ranges", unit: "km" },
};

type RangeTabKey = "price" | "km";

interface RangeTabMeta {
	key: RangeTabKey;
	label: string;
	unit: string;
	placeholder: string;
}

const RANGE_TABS: RangeTabMeta[] = [
	{ key: "price", label: "Budget Ranges", unit: "₹ Lakh", placeholder: "e.g. ₹18 – ₹25 Lakh" },
	{ key: "km", label: "Kilometres Ranges", unit: "km", placeholder: "e.g. 35,000 – 50,000 km" },
];

interface CategorySettingItem {
	key: string;
	enabled: boolean;
	order: number;
}

interface RangeItem {
	id: string;
	label: string;
	labelTa?: string;
	min: number | null;
	max: number | null;
	enabled?: boolean;
	order?: number;
	source?: string;
}

interface VehicleFiltersConfig {
	categorySettings?: CategorySettingItem[];
	price?: RangeItem[];
	km?: RangeItem[];
}

const DEFAULT_CATEGORY_SETTINGS: CategorySettingItem[] = Object.keys(CATEGORY_LABELS).map(
	(key, idx) => ({
		key,
		enabled: true,
		order: idx + 1,
	}),
);

function normalizeText(raw: unknown): string {
	return String(raw ?? "").trim().replace(/\s+/g, " ");
}

function cloneSettings(list: CategorySettingItem[]): CategorySettingItem[] {
	return list.map((item) => ({ ...item }));
}

function cloneConfig(cfg: VehicleFiltersConfig | null | undefined): VehicleFiltersConfig {
	const copy = JSON.parse(JSON.stringify(cfg || {})) as VehicleFiltersConfig;
	if (!Array.isArray(copy.categorySettings) || copy.categorySettings.length === 0) {
		copy.categorySettings = cloneSettings(DEFAULT_CATEGORY_SETTINGS);
	}
	return copy;
}

function parseOptionalBound(raw: string): number | null {
	if (raw === "" || raw === null || raw === undefined) return null;
	const n = Number(raw);
	return Number.isFinite(n) ? n : Number.NaN;
}

function validateRangeCandidate(
	list: RangeItem[],
	candidate: { label: string; min: string; max: string },
): string | null {
	const label = normalizeText(candidate.label);
	if (!label) return "Range label is required.";
	const min = parseOptionalBound(candidate.min);
	const max = parseOptionalBound(candidate.max);
	if (min !== null && Number.isNaN(min)) return "Min and Max must be valid numbers.";
	if (max !== null && Number.isNaN(max)) return "Min and Max must be valid numbers.";
	if (min === null && max === null) return "Enter at least a minimum or maximum bound.";
	if (min !== null && min < 0) return "Minimum cannot be negative.";
	if (max !== null && max <= 0) return "Maximum must be greater than 0.";
	if (min !== null && max !== null && min >= max) return "Minimum must be less than maximum.";
	const start = min ?? 0;
	const end = max ?? Number.POSITIVE_INFINITY;
	for (const existing of list) {
		const exStart = existing.min ?? 0;
		const exEnd = existing.max ?? Number.POSITIVE_INFINITY;
		if (start < exEnd && exStart < end) return `Overlaps with existing range "${existing.label}".`;
	}
	return null;
}

export function WebsiteVehicleFiltersCard() {
	const { user, hasPermission, isBackendConnected } = useAuth();
	const canManageFilters = user?.role === "manager" && hasPermission("settings.manage");

	const [activeRangeTab, setActiveRangeTab] = useState<RangeTabKey>("price");
	const [savedConfig, setSavedConfig] = useState<VehicleFiltersConfig | null>(null);
	const [draftConfig, setDraftConfig] = useState<VehicleFiltersConfig | null>(null);
	const [isLoading, setIsLoading] = useState(isBackendConnected);
	const [isSaving, setIsSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);

	const [newLabel, setNewLabel] = useState("");
	const [newMin, setNewMin] = useState("");
	const [newMax, setNewMax] = useState("");
	const [addError, setAddError] = useState<string | null>(null);

	useEffect(() => {
		if (!isBackendConnected) return;
		const controller = new AbortController();
		apiClient
			.get<VehicleFiltersConfig>("/api/admin/settings/vehicle-filters", {
				signal: controller.signal,
			})
			.then((data) => {
				const normalized = cloneConfig(data);
				setSavedConfig(normalized);
				setDraftConfig(cloneConfig(normalized));
				setError(null);
				setIsLoading(false);
			})
			.catch((err: unknown) => {
				if (err instanceof Error && err.name === "AbortError") return;
				setError(
					err instanceof Error ? err.message : "Unable to load website vehicle filters.",
				);
				setIsLoading(false);
			});
		return () => controller.abort();
	}, [isBackendConnected]);

	const isDirty = useMemo(
		() => JSON.stringify(savedConfig) !== JSON.stringify(draftConfig),
		[savedConfig, draftConfig],
	);

	const categorySettings = useMemo(() => {
		const list = draftConfig?.categorySettings || DEFAULT_CATEGORY_SETTINGS;
		return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
	}, [draftConfig]);

	const rangeItems = useMemo(
		() => [...(draftConfig?.[activeRangeTab] || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
		[draftConfig, activeRangeTab],
	);

	const activeTabMeta = RANGE_TABS.find((t) => t.key === activeRangeTab) || RANGE_TABS[0];

	function toggleCategoryEnabled(key: string) {
		setDraftConfig((prev) => ({
			...(prev || {}),
			categorySettings: (prev?.categorySettings || DEFAULT_CATEGORY_SETTINGS).map((c) =>
				c.key === key ? { ...c, enabled: !c.enabled } : c,
			),
		}));
		setNotice(null);
	}

	function moveCategory(key: string, direction: number) {
		setDraftConfig((prev) => {
			const sorted = [...(prev?.categorySettings || DEFAULT_CATEGORY_SETTINGS)].sort(
				(a, b) => a.order - b.order,
			);
			const idx = sorted.findIndex((c) => c.key === key);
			const swapIdx = idx + direction;
			if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return prev;
			[sorted[idx], sorted[swapIdx]] = [sorted[swapIdx], sorted[idx]];
			return { ...(prev || {}), categorySettings: sorted.map((c, i) => ({ ...c, order: i + 1 })) };
		});
		setNotice(null);
	}

	function toggleRangeEnabled(id: string) {
		setDraftConfig((prev) => ({
			...(prev || {}),
			[activeRangeTab]: (prev?.[activeRangeTab] || []).map((item) =>
				item.id === id ? { ...item, enabled: item.enabled === false } : item,
			),
		}));
		setNotice(null);
	}

	function deleteRange(id: string) {
		setDraftConfig((prev) => ({
			...(prev || {}),
			[activeRangeTab]: (prev?.[activeRangeTab] || []).filter((item) => item.id !== id),
		}));
		setNotice(null);
	}

	function handleAddRange() {
		const err = validateRangeCandidate(rangeItems, { label: newLabel, min: newMin, max: newMax });
		if (err) { setAddError(err); return; }
		setAddError(null);
		const label = normalizeText(newLabel);
		const newItem: RangeItem = {
			id: `${activeRangeTab}-${Date.now()}`,
			label,
			labelTa: label,
			min: parseOptionalBound(newMin),
			max: parseOptionalBound(newMax),
			enabled: true,
			order: rangeItems.length + 1,
			source: "manual",
		};
		setDraftConfig((prev) => ({
			...(prev || {}),
			[activeRangeTab]: [...(prev?.[activeRangeTab] || []), newItem],
		}));
		setNewLabel("");
		setNewMin("");
		setNewMax("");
		setNotice(null);
	}

	async function handleSaveAll() {
		if (!canManageFilters || !draftConfig) return;
		setIsSaving(true);
		setError(null);
		setNotice(null);
		try {
			const updated = await apiClient.put<VehicleFiltersConfig>(
				"/api/admin/settings/vehicle-filters",
				draftConfig,
			);
			const normalized = cloneConfig(updated);
			setSavedConfig(normalized);
			setDraftConfig(cloneConfig(normalized));
			setNotice("Filter settings saved. Public website filters will reflect this configuration.");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to save filter configuration.");
		} finally {
			setIsSaving(false);
		}
	}

	return (
		<CollapsibleSection
			title="Website Vehicle Filters"
			description="Control filter category visibility, display order, and custom budget ranges. Brand, Model, Year, Fuel, Transmission, Body Type, and Ownership options are automatically generated from live available inventory."
			defaultExpanded
			headerContent={
				isDirty ? <Badge variant="accent">Unsaved changes</Badge> : null
			}
		>
			{!isBackendConnected && <p className={styles.sysNote}>Connect the backend API to manage website filter settings.</p>}
				{isLoading && <p className={styles.sysNote}>Loading filter configuration…</p>}
				{error && <div className={styles.filterNoticeError} role="alert">{error}</div>}
				{notice && <div className={styles.filterNoticeSuccess} role="status">{notice}</div>}

				{draftConfig && (
					<div className={shared.pageStack}>
						<div>
							<h3 className={styles.filterAddTitle}>Filter Categories & Display Order</h3>
							<div className={shared.tableWrap}>
								<table className={shared.table}>
									<thead>
										<tr className={shared.tableHeadRow}>
											<th className={shared.th}>Order</th>
											<th className={shared.th}>Category</th>
											<th className={shared.th}>Options Source</th>
											<th className={shared.th}>Status</th>
											<th className={shared.thRight}>Actions</th>
										</tr>
									</thead>
									<tbody>
										{categorySettings.map((cat, idx) => {
											const meta = CATEGORY_LABELS[cat.key] || { label: cat.key, mode: "Auto from inventory" };
											return (
												<tr key={cat.key} className={shared.tableRow}>
													<td className={shared.td}>{idx + 1}</td>
													<td className={`${shared.td} ${shared.tdPrimary}`}>{meta.label}</td>
													<td className={shared.td}><Badge variant="neutral">{meta.mode}</Badge></td>
													<td className={shared.td}>
														<Badge variant={cat.enabled !== false ? "success" : "neutral"}>
															{cat.enabled !== false ? "Enabled" : "Disabled"}
														</Badge>
													</td>
													<td className={shared.tdRight}>
														<div className={styles.filterSaveActions}>
															<Button type="button" size="sm" variant="secondary" disabled={!canManageFilters || idx === 0} onClick={() => moveCategory(cat.key, -1)} aria-label={`Move ${meta.label} up`}>
																<ArrowUp size={14} />
															</Button>
															<Button type="button" size="sm" variant="secondary" disabled={!canManageFilters || idx === categorySettings.length - 1} onClick={() => moveCategory(cat.key, 1)} aria-label={`Move ${meta.label} down`}>
																<ArrowDown size={14} />
															</Button>
															<Button type="button" size="sm" variant="secondary" disabled={!canManageFilters} onClick={() => toggleCategoryEnabled(cat.key)}>
																{cat.enabled !== false ? "Disable" : "Enable"}
															</Button>
														</div>
													</td>
												</tr>
											);
										})}
									</tbody>
								</table>
							</div>
						</div>

						<div>
							<h3 className={styles.filterAddTitle}>Custom Budget & Kilometres Ranges</h3>
							<div className={styles.filterSaveActions}>
								{RANGE_TABS.map((tab) => (
									<Button key={tab.key} type="button" size="sm" variant={activeRangeTab === tab.key ? "primary" : "secondary"} onClick={() => { setActiveRangeTab(tab.key); setAddError(null); }}>
										{tab.label}
									</Button>
								))}
							</div>

							<div className={shared.tableWrap} style={{ marginTop: "12px" }}>
								<table className={shared.table}>
									<thead>
										<tr className={shared.tableHeadRow}>
											<th className={shared.th}>Label</th>
											<th className={shared.th}>Min ({activeTabMeta.unit})</th>
											<th className={shared.th}>Max ({activeTabMeta.unit})</th>
											<th className={shared.th}>Status</th>
											<th className={shared.thRight}>Actions</th>
										</tr>
									</thead>
									<tbody>
										{rangeItems.map((item) => (
											<tr key={item.id} className={shared.tableRow}>
												<td className={`${shared.td} ${shared.tdPrimary}`}>{item.label}</td>
												<td className={shared.td}>{item.min ?? "—"}</td>
												<td className={shared.td}>{item.max ?? "No limit"}</td>
												<td className={shared.td}>
													<Badge variant={item.enabled !== false ? "success" : "neutral"}>
														{item.enabled !== false ? "Enabled" : "Disabled"}
													</Badge>
												</td>
												<td className={shared.tdRight}>
													<div className={styles.filterSaveActions}>
														<Button type="button" size="sm" variant="secondary" disabled={!canManageFilters} onClick={() => toggleRangeEnabled(item.id)}>
															{item.enabled !== false ? "Disable" : "Enable"}
														</Button>
														<Button type="button" size="sm" variant="secondary" disabled={!canManageFilters} onClick={() => deleteRange(item.id)} aria-label={`Delete ${item.label}`}>
															<Trash2 size={14} />
														</Button>
													</div>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>

							{canManageFilters && (
								<div className={styles.filterAddBox}>
									<h4 className={styles.filterAddTitle}>Add {activeTabMeta.label} Option</h4>
									{addError && <div className={styles.filterNoticeError} role="alert">{addError}</div>}
									<div className={shared.formGrid2}>
										<Input label="Range Label" placeholder={activeTabMeta.placeholder} value={newLabel} disabled={isSaving} onChange={(e) => setNewLabel(e.target.value)} />
										<Input label={`Min (${activeTabMeta.unit})`} type="number" placeholder="e.g. 0" value={newMin} disabled={isSaving} onChange={(e) => setNewMin(e.target.value)} />
										<Input label={`Max (${activeTabMeta.unit}, blank = no limit)`} type="number" placeholder="e.g. 25" value={newMax} disabled={isSaving} onChange={(e) => setNewMax(e.target.value)} />
									</div>
									<div className={styles.filterAddBtnRow}>
										<Button type="button" size="sm" variant="secondary" disabled={isSaving} onClick={handleAddRange}>
											<Plus size={14} aria-hidden="true" />
											Add Range
										</Button>
									</div>
								</div>
							)}
						</div>

						<div className={styles.filterSaveBar}>
							<span className={styles.sysNote}>
								{isDirty ? "You have unsaved filter configuration changes." : "Configuration is up to date."}
							</span>
							<div className={styles.filterSaveActions}>
								<Button type="button" variant="secondary" size="sm" disabled={!canManageFilters || !isDirty || isSaving} onClick={() => setDraftConfig(cloneConfig(savedConfig))}>
									<RotateCcw size={14} aria-hidden="true" />
									Reset
								</Button>
								<Button type="button" size="sm" disabled={!canManageFilters || !isDirty || isSaving} onClick={handleSaveAll}>
									<Save size={14} aria-hidden="true" />
									{isSaving ? "Saving…" : "Save Configuration"}
								</Button>
							</div>
						</div>
					</div>
				)}
		</CollapsibleSection>
	);
}
