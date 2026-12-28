import { useState } from "react";
import { Calendar, CheckCircle2, Plus } from "lucide-react";
import { apiClient } from "../../services/apiClient";
import type { BadgeVariant, InternalNote } from "../../types/common";
import { formatIndianDate } from "../../features/enquiries/utils/formatters";
import { AddNoteModal } from "./AddNoteModal";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Card, CardContent, CardHeader } from "./Card";
import styles from "./InternalNotesSection.module.css";

export interface InternalNoteEntry extends InternalNote {
	followUpStatus?: string | null;
	addedBy?: string;
	nextAction?: string;
	previousFollowUpDates?: string[];
}

export interface InternalNotesSectionProps {
	requestLabel: string;
	notes?: InternalNoteEntry[];
	notesEndpoint: string;
	canManage?: boolean;
	onUpdated?: () => Promise<unknown> | void;
}

function getLocalToday(): string {
	const d = new Date();
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getFollowUpState(
	followUpDate?: string | null,
	followUpStatus?: string | null,
): string | null {
	if (!followUpDate) return null;
	if (followUpStatus === "Completed") return "Completed";
	const today = getLocalToday();
	if (followUpDate < today) return "Overdue";
	if (followUpDate === today) return "Due Today";
	return "Pending";
}

function getFollowUpVariant(state: string): BadgeVariant {
	if (state === "Overdue") return "error";
	if (state === "Due Today" || state === "Pending") return "accent";
	if (state === "Completed") return "success";
	return "neutral";
}

function formatDateTime(iso?: string): string {
	if (!iso) return "—";
	const dt = new Date(iso);
	if (Number.isNaN(dt.getTime())) return formatIndianDate(iso);
	return dt.toLocaleString("en-IN", {
		day: "2-digit",
		month: "short",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
}

export function InternalNotesSection({
	requestLabel,
	notes = [],
	notesEndpoint,
	canManage = true,
	onUpdated,
}: InternalNotesSectionProps) {
	const [addOpen, setAddOpen] = useState(false);
	const [showAll, setShowAll] = useState(false);
	const [rescheduleId, setRescheduleId] = useState<string | null>(null);
	const [rescheduleDate, setRescheduleDate] = useState("");
	const [busyId, setBusyId] = useState<string | null>(null);
	const [actionError, setActionError] = useState<string | null>(null);

	const visibleNotes = showAll ? notes : notes.slice(0, 3);

	const handleMarkComplete = async (noteId: string) => {
		if (!canManage || busyId) return;
		setBusyId(noteId);
		setActionError(null);
		try {
			await apiClient.patch(`${notesEndpoint}/${encodeURIComponent(noteId)}`, {
				followUpStatus: "Completed",
			});
			await onUpdated?.();
		} catch (err: unknown) {
			setActionError(
				err instanceof Error ? err.message : "Unable to mark follow-up complete.",
			);
		} finally {
			setBusyId(null);
		}
	};

	const handleSaveReschedule = async (noteId: string) => {
		if (!canManage || busyId || !rescheduleDate) return;
		setBusyId(noteId);
		setActionError(null);
		try {
			await apiClient.patch(`${notesEndpoint}/${encodeURIComponent(noteId)}`, {
				followUpDate: rescheduleDate,
				followUpStatus: "Pending",
			});
			setRescheduleId(null);
			setRescheduleDate("");
			await onUpdated?.();
		} catch (err: unknown) {
			setActionError(
				err instanceof Error ? err.message : "Unable to reschedule follow-up.",
			);
		} finally {
			setBusyId(null);
		}
	};

	return (
		<Card>
			<CardHeader
				title="Internal Notes & Follow-ups"
				description="Chronological internal discussions, observations, and scheduled follow-ups."
				action={
					canManage ? (
						<Button
							type="button"
							size="sm"
							variant="secondary"
							leftIcon={<Plus size={14} aria-hidden="true" />}
							onClick={() => setAddOpen(true)}
						>
							Add Note
						</Button>
					) : null
				}
			/>
			<CardContent>
				{actionError && (
					<p className={styles.errorText} role="alert">
						{actionError}
					</p>
				)}

				{notes.length === 0 ? (
					<p className={styles.emptyText}>
						No internal notes recorded yet. Add a note to track discussions or schedule a follow-up.
					</p>
				) : (
					<>
						<ul className={styles.list}>
							{visibleNotes.map((entry) => {
								const state = getFollowUpState(
									entry.followUpDate,
									entry.followUpStatus ?? entry.followUpState,
								);
								const isRescheduling = rescheduleId === entry.id;
								const isPending = Boolean(
									entry.followUpDate &&
										(entry.followUpStatus ?? entry.followUpState) === "Pending",
								);

								return (
									<li key={entry.id} className={styles.item}>
										<div className={styles.top}>
											<div className={styles.badges}>
												<Badge variant="neutral">
													{entry.activityType || "Note"}
												</Badge>
												{state && (
													<Badge variant={getFollowUpVariant(state)}>
														{state}
														{entry.followUpDate
															? ` · ${formatIndianDate(entry.followUpDate)}`
															: ""}
													</Badge>
												)}
											</div>
											<span className={styles.meta}>
												{entry.addedBy || entry.createdByName || "Admin"} ·{" "}
												{formatDateTime(entry.createdAt)}
											</span>
										</div>

										<p className={styles.note}>{entry.note}</p>

										{entry.nextAction && (
											<p className={styles.nextAction}>
												<strong>Next Action:</strong> {entry.nextAction}
											</p>
										)}

										{Array.isArray(entry.previousFollowUpDates) &&
											entry.previousFollowUpDates.length > 0 && (
												<p className={styles.prevDates}>
													Previously scheduled:{" "}
													{entry.previousFollowUpDates
														.map((d) => formatIndianDate(d))
														.join(", ")}
												</p>
											)}

										{canManage && isPending && !isRescheduling && (
											<div className={styles.actions}>
												<Button
													type="button"
													size="sm"
													variant="secondary"
													leftIcon={<CheckCircle2 size={14} aria-hidden="true" />}
													disabled={busyId === entry.id}
													onClick={() => handleMarkComplete(entry.id)}
												>
													Mark Complete
												</Button>
												<Button
													type="button"
													size="sm"
													variant="ghost"
													leftIcon={<Calendar size={14} aria-hidden="true" />}
													disabled={busyId === entry.id}
													onClick={() => {
														setRescheduleId(entry.id);
														setRescheduleDate(entry.followUpDate || "");
													}}
												>
													Reschedule
												</Button>
											</div>
										)}

										{isRescheduling && (
											<div className={styles.rescheduleRow}>
												<input
													type="date"
													className={styles.dateInput}
													aria-label="New follow-up date"
													value={rescheduleDate}
													onChange={(e) => setRescheduleDate(e.target.value)}
												/>
												<Button
													type="button"
													size="sm"
													disabled={!rescheduleDate || busyId === entry.id}
													onClick={() => handleSaveReschedule(entry.id)}
												>
													Save
												</Button>
												<Button
													type="button"
													size="sm"
													variant="ghost"
													onClick={() => {
														setRescheduleId(null);
														setRescheduleDate("");
													}}
												>
													Cancel
												</Button>
											</div>
										)}
									</li>
								);
							})}
						</ul>

						{notes.length > 3 && !showAll && (
							<div className={styles.footer}>
								<button
									type="button"
									className={styles.viewAllBtn}
									onClick={() => setShowAll(true)}
								>
									View All ({notes.length})
								</button>
							</div>
						)}
					</>
				)}
			</CardContent>

			<AddNoteModal
				open={addOpen}
				requestLabel={requestLabel}
				notesEndpoint={notesEndpoint}
				canManage={canManage}
				onClose={() => setAddOpen(false)}
				onSaved={onUpdated}
			/>
		</Card>
	);
}
