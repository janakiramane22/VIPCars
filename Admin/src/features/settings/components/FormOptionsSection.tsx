import { useEffect, useMemo, useState } from "react";
import {
	AlertCircle,
	ArrowDown,
	ArrowUp,
	Check,
	Lock,
	Pencil,
	Plus,
	RotateCcw,
	Save,
	X,
} from "lucide-react";
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	CollapsibleSection,
	ConfirmDialog,
	Input,
	StatePanel,
} from "../../../components/ui";
import { apiClient } from "../../../services/apiClient";
import shared from "../../../styles/AdminFeature.module.css";
import styles from "../Settings.module.css";

type OptionKind = "string" | "integer" | "decimal";

interface FormOptionCategoryMeta {
	key: string;
	label: string;
	kind: OptionKind;
	unit?: string;
	placeholderValue?: string;
	placeholderEn: string;
	placeholderTa: string;
}

interface FormOptionGroupMeta {
	id: string;
	title: string;
	description: string;
	internalOnly: boolean;
	categories: FormOptionCategoryMeta[];
}

interface FormOptionItem {
	value: string | number;
	label: string;
	labelTa?: string;
	enabled?: boolean;
	order?: number;
}

type FormOptionsConfig = Record<string, FormOptionItem[]>;

interface EditingRowState {
	category: string;
	value: string | number;
	label: string;
	labelTa: string;
	error: string | null;
}

interface AddDraftState {
	value: string;
	label: string;
	labelTa: string;
	error: string | null;
}

interface DisableTargetState {
	category: string;
	value: string | number;
	label: string;
}

const FORM_OPTION_GROUPS: FormOptionGroupMeta[] = [
	{
		id: "vehicle-details",
		title: "A. Vehicle Details",
		description:
			"Manage fuel types, transmissions, and body types used across vehicle listings.",
		internalOnly: false,
		categories: [
			{
				key: "fuelTypes",
				label: "Fuel Types",
				kind: "string",
				placeholderEn: "e.g. Plug-in Hybrid",
				placeholderTa: "e.g. பிளக்-இன் ஹைப்ரிட்",
			},
			{
				key: "transmissions",
				label: "Transmission Types",
				kind: "string",
				placeholderEn: "e.g. iMT",
				placeholderTa: "e.g. iMT",
			},
			{
				key: "bodyTypes",
				label: "Body Types",
				kind: "string",
				placeholderEn: "e.g. Coupe",
				placeholderTa: "e.g. Coupe",
			},
		],
	},
	{
		id: "sell-requests",
		title: "B. Sell Requests",
		description:
			"Manage vehicle categories and condition options shown on the Sell Your Car flow.",
		internalOnly: false,
		categories: [
			{
				key: "vehicleCategories",
				label: "Vehicle Categories",
				kind: "string",
				placeholderEn: "e.g. Vintage Car",
				placeholderTa: "e.g. பழமையான கார்",
			},
			{
				key: "vehicleConditions",
				label: "Vehicle Conditions",
				kind: "string",
				placeholderEn: "e.g. Mint — showroom condition",
				placeholderTa: "e.g. மிகச் சிறந்தது",
			},
		],
	},
	{
		id: "finance-options",
		title: "C. Finance Options",
		description:
			"Manage finance tenures (months), illustrative interest rates (% p.a.), employment types, and income ranges. EMI calculation logic remains unchanged.",
		internalOnly: false,
		categories: [
			{
				key: "financeTenures",
				label: "Finance Tenures",
				kind: "integer",
				unit: "months",
				placeholderValue: "e.g. 72",
				placeholderEn: "e.g. 72 months (6 years)",
				placeholderTa: "e.g. 72 மாதங்கள் (6 ஆண்டுகள்)",
			},
			{
				key: "financeRates",
				label: "Finance Interest Rates",
				kind: "decimal",
				unit: "% p.a.",
				placeholderValue: "e.g. 10.5",
				placeholderEn: "e.g. 10.5% p.a. (Illustrative)",
				placeholderTa: "e.g. 10.5% ஆண்டுக்கு (உத்தேசம்)",
			},
			{
				key: "employmentTypes",
				label: "Employment Types",
				kind: "string",
				placeholderEn: "e.g. Retired / Pensioner",
				placeholderTa: "e.g. ஓய்வூதியதாரர்",
			},
			{
				key: "incomeRanges",
				label: "Income Ranges",
				kind: "string",
				placeholderEn: "e.g. Below ₹25,000",
				placeholderTa: "e.g. ₹25,000-க்கு கீழ்",
			},
		],
	},
	{
		id: "internal-admin",
		title: "D. Internal Admin",
		description:
			"Manage internal follow-up activity types used by dealership staff inside Admin.",
		internalOnly: true,
		categories: [
			{
				key: "internalNoteActivityTypes",
				label: "Internal Note Activity Types",
				kind: "string",
				placeholderEn: "e.g. Document Verification",
				placeholderTa: "e.g. ஆவண சரிபார்ப்பு",
			},
		],
	},
];

function normalizeText(raw: unknown): string {
	return String(raw ?? "")
		.trim()
		.replace(/\s+/g, " ");
}

function makeSlug(raw: unknown): string {
	return normalizeText(raw)
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

function cloneFormOptions(cfg: FormOptionsConfig | null | undefined): FormOptionsConfig {
	return JSON.parse(JSON.stringify(cfg || {})) as FormOptionsConfig;
}

function formatCanonicalDisplay(
	categoryMeta: FormOptionCategoryMeta,
	value: string | number,
): string {
	if (categoryMeta.kind === "integer") {
		return `${value} months`;
	}
	if (categoryMeta.kind === "decimal") {
		return `${Number(value).toFixed(1)}% p.a.`;
	}
	return String(value);
}

export interface FormOptionsSectionProps {
	canManage: boolean;
	isBackendConnected: boolean;
}

export function FormOptionsSection({
	canManage,
	isBackendConnected,
}: FormOptionsSectionProps) {
	const [savedConfig, setSavedConfig] = useState<FormOptionsConfig | null>(null);
	const [draftConfig, setDraftConfig] = useState<FormOptionsConfig | null>(null);
	const [isLoading, setIsLoading] = useState(isBackendConnected);
	const [isSaving, setIsSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);

	const [activeCategoryByGroup, setActiveCategoryByGroup] = useState<Record<string, string>>({
		"vehicle-details": "fuelTypes",
		"sell-requests": "vehicleCategories",
		"finance-options": "financeTenures",
		"internal-admin": "internalNoteActivityTypes",
	});

	const [editingRow, setEditingRow] = useState<EditingRowState | null>(null);
	const [addDrafts, setAddDrafts] = useState<Record<string, AddDraftState>>({});
	const [disableTarget, setDisableTarget] = useState<DisableTargetState | null>(null);

	useEffect(() => {
		if (!isBackendConnected) return;
		const controller = new AbortController();
		apiClient
			.get<FormOptionsConfig>("/api/admin/settings/form-options", {
				signal: controller.signal,
			})
			.then((data) => {
				const cloned = cloneFormOptions(data);
				setSavedConfig(cloned);
				setDraftConfig(cloneFormOptions(cloned));
				setError(null);
				setIsLoading(false);
			})
			.catch((err: unknown) => {
				if (err instanceof Error && err.name === "AbortError") return;
				setError(
					err instanceof Error
						? err.message
						: "Unable to load form options configuration.",
				);
				setIsLoading(false);
			});
		return () => controller.abort();
	}, [isBackendConnected]);

	const isDirty = useMemo(() => {
		if (!savedConfig || !draftConfig) return false;
		return JSON.stringify(savedConfig) !== JSON.stringify(draftConfig);
	}, [savedConfig, draftConfig]);

	function getCategoryItems(categoryKey: string): FormOptionItem[] {
		const list = Array.isArray(draftConfig?.[categoryKey])
			? draftConfig[categoryKey]
			: [];
		return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
	}

	function moveOption(
		categoryKey: string,
		value: string | number,
		direction: number,
	) {
		if (!canManage || !draftConfig) return;
		const items = getCategoryItems(categoryKey);
		const index = items.findIndex((item) => item.value === value);
		const nextIndex = index + direction;
		if (index < 0 || nextIndex < 0 || nextIndex >= items.length) return;

		const reordered = [...items];
		const [moved] = reordered.splice(index, 1);
		reordered.splice(nextIndex, 0, moved);
		const normalized = reordered.map((item, idx) => ({
			...item,
			order: idx + 1,
		}));

		setDraftConfig((prev) => ({
			...(prev || {}),
			[categoryKey]: normalized,
		}));
		setNotice(null);
	}

	function setOptionEnabled(
		categoryKey: string,
		value: string | number,
		enabled: boolean,
	) {
		if (!canManage || !draftConfig) return;
		setDraftConfig((prev) => ({
			...(prev || {}),
			[categoryKey]: (prev?.[categoryKey] || []).map((item) =>
				item.value === value ? { ...item, enabled } : item,
			),
		}));
		setNotice(null);
	}

	function startEditing(categoryKey: string, item: FormOptionItem) {
		setEditingRow({
			category: categoryKey,
			value: item.value,
			label: item.label,
			labelTa: item.labelTa ?? item.label,
			error: null,
		});
	}

	function saveRowEdit() {
		if (!editingRow || !canManage) return;
		const nextLabel = normalizeText(editingRow.label);
		if (!nextLabel) {
			setEditingRow((prev) =>
				prev ? { ...prev, error: "Label is required." } : null,
			);
			return;
		}

		// Canonical value is never modified when editing labels.
		setDraftConfig((prev) => ({
			...(prev || {}),
			[editingRow.category]: (prev?.[editingRow.category] || []).map((item) =>
				item.value === editingRow.value
					? { ...item, label: nextLabel, labelTa: item.labelTa || nextLabel }
					: item,
			),
		}));
		setEditingRow(null);
		setNotice(null);
	}

	function getAddDraft(categoryKey: string): AddDraftState {
		return (
			addDrafts[categoryKey] || {
				value: "",
				label: "",
				labelTa: "",
				error: null,
			}
		);
	}

	function updateAddDraft(categoryKey: string, patch: Partial<AddDraftState>) {
		setAddDrafts((prev) => ({
			...prev,
			[categoryKey]: {
				...getAddDraft(categoryKey),
				...patch,
				error: patch.error !== undefined ? patch.error : null,
			},
		}));
	}

	function handleAddOption(categoryMeta: FormOptionCategoryMeta) {
		if (!canManage || !draftConfig) return;
		const categoryKey = categoryMeta.key;
		const draft = getAddDraft(categoryKey);
		const label = normalizeText(draft.label);

		if (!label) {
			updateAddDraft(categoryKey, { error: "Label is required." });
			return;
		}

		const existingItems = getCategoryItems(categoryKey);
		let canonicalValue: string | number;

		if (categoryMeta.kind === "integer") {
			const parsed = Number(draft.value);
			if (
				draft.value === "" ||
				!Number.isInteger(parsed) ||
				parsed < 1 ||
				parsed > 120
			) {
				updateAddDraft(categoryKey, {
					error: "Enter a whole number of months between 1 and 120.",
				});
				return;
			}
			canonicalValue = parsed;
			if (existingItems.some((item) => Number(item.value) === canonicalValue)) {
				updateAddDraft(categoryKey, {
					error: `Tenure ${canonicalValue} months already exists.`,
				});
				return;
			}
		} else if (categoryMeta.kind === "decimal") {
			const parsed = Number(draft.value);
			if (
				draft.value === "" ||
				!Number.isFinite(parsed) ||
				parsed <= 0 ||
				parsed > 50
			) {
				updateAddDraft(categoryKey, {
					error: "Enter a valid percentage rate greater than 0 and up to 50.",
				});
				return;
			}
			canonicalValue = Number(parsed.toFixed(2));
			if (existingItems.some((item) => Number(item.value) === canonicalValue)) {
				updateAddDraft(categoryKey, {
					error: `Interest rate ${canonicalValue}% already exists.`,
				});
				return;
			}
		} else {
			canonicalValue = makeSlug(label);
			if (!canonicalValue) {
				updateAddDraft(categoryKey, {
					error: "English label must contain letters or numbers.",
				});
				return;
			}
			if (
				categoryKey === "vehicleCategories" &&
				(canonicalValue.includes("exchange") ||
					label.toLowerCase().includes("exchange"))
			) {
				updateAddDraft(categoryKey, {
					error: "Exchange is not an eligible vehicle category.",
				});
				return;
			}
			if (
				existingItems.some(
					(item) =>
						String(item.value).toLowerCase() === String(canonicalValue).toLowerCase(),
				)
			) {
				updateAddDraft(categoryKey, {
					error: `An option with canonical value "${canonicalValue}" already exists.`,
				});
				return;
			}
		}

		const nextItem: FormOptionItem = {
			value: canonicalValue,
			label,
			labelTa: label,
			enabled: true,
			order: existingItems.length + 1,
		};

		setDraftConfig((prev) => ({
			...(prev || {}),
			[categoryKey]: [...(prev?.[categoryKey] || []), nextItem],
		}));
		setAddDrafts((prev) => ({
			...prev,
			[categoryKey]: { value: "", label: "", labelTa: "", error: null },
		}));
		setNotice(null);
	}

	async function handleSaveAll() {
		if (!canManage || !draftConfig) return;
		setIsSaving(true);
		setError(null);
		setNotice(null);
		try {
			const updated = await apiClient.put<FormOptionsConfig>(
				"/api/admin/settings/form-options",
				draftConfig,
			);
			const cloned = cloneFormOptions(updated);
			setSavedConfig(cloned);
			setDraftConfig(cloneFormOptions(cloned));
			setEditingRow(null);
			setNotice(
				"Form options configuration saved. Public Website API reflects enabled public options.",
			);
		} catch (err) {
			setError(
				err instanceof Error
					? err.message
					: "Unable to save form options configuration.",
			);
		} finally {
			setIsSaving(false);
		}
	}

	function handleReset() {
		if (!savedConfig) return;
		setDraftConfig(cloneFormOptions(savedConfig));
		setEditingRow(null);
		setAddDrafts({});
		setError(null);
		setNotice(null);
	}

	if (!isBackendConnected) {
		return (
			<CollapsibleSection
				title="Form Options Configuration"
				description="Manage centrally stored dropdown options for Vehicle Details, Sell Requests, Finance Options, and Internal Admin."
				defaultExpanded
			>
				<StatePanel
					icon={<AlertCircle size={20} />}
					title="Backend not connected"
					description="Connect the backend API to load and manage central form options."
				/>
			</CollapsibleSection>
		);
	}

	if (isLoading) {
		return (
			<CollapsibleSection
				title="Form Options Configuration"
				description="Manage centrally stored dropdown options for Vehicle Details, Sell Requests, Finance Options, and Internal Admin."
				defaultExpanded
			>
				<p className={styles.sysNote}>Loading form options configuration…</p>
			</CollapsibleSection>
		);
	}

	if (!draftConfig) {
		return (
			<CollapsibleSection
				title="Form Options Configuration"
				description="Manage centrally stored dropdown options for Vehicle Details, Sell Requests, Finance Options, and Internal Admin."
				defaultExpanded
			>
				<StatePanel
					tone="error"
					icon={<AlertCircle size={20} />}
					title="Form options unavailable"
					description={
						error || "Unable to load form options from the backend."
					}
				/>
			</CollapsibleSection>
		);
	}

	return (
		<CollapsibleSection
			title="Form Options Configuration"
			description="Manage centrally stored dropdown options for Vehicle Details, Sell Requests, Finance Options, and Internal Admin."
			defaultExpanded
			headerContent={
				isDirty ? <Badge variant="accent">Unsaved changes</Badge> : null
			}
		>
		<div className={styles.sysStack}>
			{error && (
				<div className={styles.filterNoticeError} role="alert">
					{error}
				</div>
			)}
			{notice && (
				<div className={styles.filterNoticeSuccess} role="status">
					{notice}
				</div>
			)}

			{!canManage && (
				<div className={shared.boundaryNotice}>
					<Lock size={16} className={shared.boundaryIcon} aria-hidden="true" />
					<p>
						Read-only view. Managing central form options requires
						settings.manage permission.
					</p>
				</div>
			)}

			{FORM_OPTION_GROUPS.map((group) => {
				const activeCatKey =
					activeCategoryByGroup[group.id] || group.categories[0].key;
				const activeCatMeta =
					group.categories.find((c) => c.key === activeCatKey) ||
					group.categories[0];
				const items = getCategoryItems(activeCatMeta.key);
				const addDraft = getAddDraft(activeCatMeta.key);
				const previewSlug =
					activeCatMeta.kind === "string"
						? makeSlug(addDraft.label)
						: addDraft.value;

				return (
					<Card key={group.id}>
						<CardHeader
							title={group.title}
							description={group.description}
							action={
								group.internalOnly ? (
									<Badge variant="accent">
										Internal Only (Not Public API)
									</Badge>
								) : null
							}
						/>
						<CardContent>
							<div className={shared.pageStack}>
								{group.internalOnly && (
									<div className={shared.boundaryNotice}>
										<Lock
											size={16}
											className={shared.boundaryIcon}
											aria-hidden="true"
										/>
										<p>
											Internal Admin options are used only inside the Admin
											Panel and are never exposed through the Public Website
											API.
										</p>
									</div>
								)}

								{group.categories.length > 1 && (
									<div
										className={styles.filterTabs}
										role="tablist"
										aria-label={`${group.title} categories`}
									>
										{group.categories.map((cat) => {
											const isActive = cat.key === activeCatMeta.key;
											const count = getCategoryItems(cat.key).length;
											return (
												<button
													key={cat.key}
													type="button"
													role="tab"
													aria-selected={isActive}
													onClick={() =>
														setActiveCategoryByGroup((prev) => ({
															...prev,
															[group.id]: cat.key,
														}))
													}
													className={`${styles.filterTabBtn} ${
														isActive ? styles.filterTabBtnActive : ""
													}`}
												>
													<span>{cat.label}</span>
													<span className={styles.filterTabCount}>{count}</span>
												</button>
											);
										})}
									</div>
								)}

								{items.length === 0 ? (
									<p className={styles.sysNote}>
										No options configured for {activeCatMeta.label}.
									</p>
								) : (
									<div className={styles.filterList}>
										{items.map((item, idx) => {
											const isEditing =
												editingRow &&
												editingRow.category === activeCatMeta.key &&
												editingRow.value === item.value;
											const isEnabled = item.enabled !== false;

											return (
												<div key={String(item.value)} className={styles.filterRow}>
													<div className={styles.filterRowOrder}>
														<span className={styles.filterOrderNum}>
															#{idx + 1}
														</span>
														<button
															type="button"
															className={styles.iconBtn}
															disabled={!canManage || idx === 0 || isSaving}
															onClick={() =>
																moveOption(activeCatMeta.key, item.value, -1)
															}
															aria-label={`Move ${item.label} up`}
														>
															<ArrowUp size={14} />
														</button>
														<button
															type="button"
															className={styles.iconBtn}
															disabled={
																!canManage ||
																idx === items.length - 1 ||
																isSaving
															}
															onClick={() =>
																moveOption(activeCatMeta.key, item.value, 1)
															}
															aria-label={`Move ${item.label} down`}
														>
															<ArrowDown size={14} />
														</button>
													</div>

													<div className={styles.filterRowMain}>
														{isEditing ? (
															<div className={shared.pageStack}>
																{editingRow.error && (
																	<div
																		className={styles.filterNoticeError}
																		role="alert"
																	>
																		{editingRow.error}
																	</div>
																)}
																<div className={styles.filterEditGrid}>
																	<Input
																		label="Label"
																		value={editingRow.label}
																		disabled={isSaving}
																		onChange={(e) =>
																			setEditingRow((prev) =>
																				prev
																					? {
																							...prev,
																							label: e.target.value,
																							error: null,
																						}
																					: null,
																			)
																		}
																	/>
																</div>
																<p className={styles.filterRowRange}>
																	Canonical value (immutable):{" "}
																	{formatCanonicalDisplay(
																		activeCatMeta,
																		item.value,
																	)}
																</p>
															</div>
														) : (
															<>
																<div className={styles.filterRowTitleLine}>
																	<span className={styles.filterRowLabel}>
																		{item.label}
																	</span>
																	<Badge
																		variant={isEnabled ? "success" : "neutral"}
																	>
																		{isEnabled ? "Enabled" : "Disabled"}
																	</Badge>
																</div>
																<p className={styles.filterRowRange}>
																	Canonical value:{" "}
																	{formatCanonicalDisplay(
																		activeCatMeta,
																		item.value,
																	)}
																</p>
															</>
														)}
													</div>

													<div className={styles.filterRowActions}>
														{isEditing ? (
															<>
																<Button
																	type="button"
																	size="sm"
																	variant="primary"
																	disabled={isSaving}
																	onClick={saveRowEdit}
																>
																	<Check size={14} aria-hidden="true" />
																	Apply
																</Button>
																<Button
																	type="button"
																	size="sm"
																	variant="secondary"
																	disabled={isSaving}
																	onClick={() => setEditingRow(null)}
																>
																	<X size={14} aria-hidden="true" />
																	Cancel
																</Button>
															</>
														) : (
															<>
																<Button
																	type="button"
																	size="sm"
																	variant="secondary"
																	disabled={!canManage || isSaving}
																	onClick={() =>
																		startEditing(activeCatMeta.key, item)
																	}
																>
																	<Pencil size={14} aria-hidden="true" />
																	Edit
																</Button>
																<Button
																	type="button"
																	size="sm"
																	variant="secondary"
																	disabled={!canManage || isSaving}
																	onClick={() => {
																		if (isEnabled) {
																			setDisableTarget({
																				category: activeCatMeta.key,
																				value: item.value,
																				label: item.label,
																			});
																		} else {
																			setOptionEnabled(
																				activeCatMeta.key,
																				item.value,
																				true,
																			);
																		}
																	}}
																>
																	{isEnabled ? "Disable" : "Enable"}
																</Button>
															</>
														)}
													</div>
												</div>
											);
										})}
									</div>
								)}

								{canManage && (
									<div className={styles.filterAddBox}>
										<h4 className={styles.filterAddTitle}>
											Add {activeCatMeta.label} Option
										</h4>
										{addDraft.error && (
											<div className={styles.filterNoticeError} role="alert">
												{addDraft.error}
											</div>
										)}
										<div className={shared.formGrid2}>
											{activeCatMeta.kind !== "string" && (
												<Input
													label={`Numeric Value (${activeCatMeta.unit})`}
													type="number"
													step={activeCatMeta.kind === "decimal" ? "0.1" : "1"}
													placeholder={activeCatMeta.placeholderValue}
													value={addDraft.value}
													disabled={isSaving}
													onChange={(e) =>
														updateAddDraft(activeCatMeta.key, {
															value: e.target.value,
														})
													}
												/>
											)}
											<Input
												label="Label"
												placeholder={activeCatMeta.placeholderEn}
												value={addDraft.label}
												disabled={isSaving}
												onChange={(e) =>
													updateAddDraft(activeCatMeta.key, {
														label: e.target.value,
													})
												}
											/>
										</div>
										{previewSlug && (
											<p className={styles.filterRowRange}>
												Canonical value to store:{" "}
												{activeCatMeta.kind === "string"
													? previewSlug
													: `${previewSlug} ${activeCatMeta.unit}`}
											</p>
										)}
										<div className={styles.filterAddBtnRow}>
											<Button
												type="button"
												size="sm"
												variant="secondary"
												disabled={isSaving}
												onClick={() => handleAddOption(activeCatMeta)}
											>
												<Plus size={14} aria-hidden="true" />
												Add Option
											</Button>
										</div>
									</div>
								)}
							</div>
						</CardContent>
					</Card>
				);
			})}

			<Card>
				<CardContent>
					<div className={styles.filterSaveBar}>
						<span className={styles.sysNote}>
							{isDirty
								? "You have unsaved form options changes."
								: "Form options configuration is up to date."}
						</span>
						<div className={styles.filterSaveActions}>
							<Button
								type="button"
								variant="secondary"
								size="sm"
								disabled={!canManage || !isDirty || isSaving}
								onClick={handleReset}
							>
								<RotateCcw size={14} aria-hidden="true" />
								Reset
							</Button>
							<Button
								type="button"
								size="sm"
								disabled={!canManage || !isDirty || isSaving}
								onClick={handleSaveAll}
							>
								<Save size={14} aria-hidden="true" />
								{isSaving ? "Saving…" : "Save Configuration"}
							</Button>
						</div>
					</div>
				</CardContent>
			</Card>

			<ConfirmDialog
				open={Boolean(disableTarget)}
				title={`Disable "${disableTarget?.label || ""}"?`}
				description="Disabling this option hides it from new public forms. Existing historical records using this value will remain intact."
				confirmLabel="Disable Option"
				tone="danger"
				onCancel={() => setDisableTarget(null)}
				onConfirm={() => {
					if (disableTarget) {
						setOptionEnabled(
							disableTarget.category,
							disableTarget.value,
							false,
						);
						setDisableTarget(null);
					}
				}}
			/>
		</div>
		</CollapsibleSection>
	);
}
