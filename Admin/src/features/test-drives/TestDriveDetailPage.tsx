import { useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Clock, ServerOff } from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import {
	Badge,
	Card,
	CardContent,
	CardHeader,
	PageHeader,
	StatePanel,
} from "../../components/ui";
import shared from "../../styles/AdminFeature.module.css";
import {
	formatIndianDate,
	formatPhoneDisplay,
} from "../enquiries/utils/formatters";
import { TestDriveSchedulingForm } from "./components/TestDriveSchedulingForm";
import type { TestDriveRecord } from "./types";
import { getTestDriveStatusBadgeVariant } from "./utils/formatters";

interface DetailFieldProps {
	label: string;
	value: string;
	mono?: boolean;
}

function DetailField({ label, value, mono = false }: DetailFieldProps) {
	return (
		<div className={shared.detailField}>
			<dt className={shared.detailLabel}>{label}</dt>
			<dd className={mono ? shared.detailValueMono : shared.detailValue}>
				{value}
			</dd>
		</div>
	);
}

export function TestDriveDetailPage() {
	const { id } = useParams<{ id: string }>();
	const { isBackendConnected, user } = useAuth();
	const hasTestDrivePermission = usePermission("testdrives.manage");
	const isManager = user?.role === "manager";
	const canManageSchedule = Boolean(user && hasTestDrivePermission);
	const canAssignStaff = user ? isManager : false;
	const [record] = useState<TestDriveRecord | null>(null);

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Test Drive Request Details"
				description={
					id
						? `Reviewing test drive request ${id}`
						: "Customer preferences, vehicle availability, and confirmed scheduling."
				}
				actions={
					<Link to="/test-drives" className={shared.secondaryLinkBtn}>
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Test Drives</span>
					</Link>
				}
			/>

			{!isBackendConnected || !record ? (
				<StatePanel
					icon={<ServerOff size={20} />}
					title="Cannot load test drive request without backend"
					description={`Request ID (${id ?? "unknown"}) cannot be fetched because no backend API or scheduling database is connected.`}
					action={
						<Link to="/test-drives" className={shared.primaryLinkBtn}>
							Return to Test Drive Requests
						</Link>
					}
				/>
			) : (
				<>
					<div className={shared.grid2}>
						<Card>
							<CardHeader title="Customer Information" />
							<CardContent>
								<dl className={shared.detailGrid2}>
									<DetailField label="Customer name" value={record.customerName} />
									<DetailField
										label="Contact number"
										value={formatPhoneDisplay(record.contactNumber)}
										mono
									/>
									<DetailField
										label="Email"
										value={record.email ?? "Not supplied"}
									/>
									<DetailField
										label="Preferred contact method"
										value={record.preferredContactMethod}
									/>
								</dl>
							</CardContent>
						</Card>

						<Card>
							<CardHeader
								title="Vehicle Information"
								description="Live availability must be verified against the inventory API."
							/>
							<CardContent>
								<dl className={shared.detailGrid2}>
									<DetailField label="Vehicle name" value={record.vehicleName} />
									<DetailField label="Vehicle ID" value={record.vehicleId} mono />
									<DetailField
										label="Model year"
										value={String(record.vehicleYear)}
									/>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Availability status</dt>
										<dd>
											<Badge
												variant={
													record.vehicleAvailabilityStatus === "Available"
														? "success"
														: record.vehicleAvailabilityStatus === "Sold"
															? "error"
															: "neutral"
												}
											>
												{record.vehicleAvailabilityStatus ?? "Unverified"}
											</Badge>
										</dd>
									</div>
								</dl>
							</CardContent>
						</Card>
					</div>

					<div className={shared.grid2}>
						<Card>
							<CardHeader
								title="Scheduling Information"
								description="Customer preferences are separate from confirmed dealership appointments."
							/>
							<CardContent>
								<dl className={shared.detailGrid2}>
									<DetailField
										label="Customer preferred date"
										value={formatIndianDate(record.preferredDate)}
									/>
									<DetailField
										label="Customer preferred time"
										value={record.preferredTime}
										mono
									/>
									<DetailField
										label="Confirmed appointment date"
										value={
											record.confirmedDate
												? formatIndianDate(record.confirmedDate)
												: "Not confirmed"
										}
									/>
									<DetailField
										label="Confirmed appointment time"
										value={record.confirmedTime ?? "Not confirmed"}
										mono={Boolean(record.confirmedTime)}
									/>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Scheduling status</dt>
										<dd>
											<Badge
												variant={getTestDriveStatusBadgeVariant(record.status)}
											>
												{record.status}
											</Badge>
										</dd>
									</div>
									{record.rescheduleReason && (
										<DetailField
											label="Reschedule reason"
											value={record.rescheduleReason}
										/>
									)}
								</dl>
							</CardContent>
						</Card>

						<Card>
							<CardHeader title="Assignment" />
							<CardContent>
								<dl className={shared.detailGrid2}>
									<DetailField
										label="Assigned staff"
										value={record.assignedStaffName ?? "Unassigned"}
									/>
									<DetailField
										label="Assigned manager"
										value={record.assignedManagerName ?? "Unassigned"}
									/>
									<DetailField
										label="Follow-up date"
										value={
											record.followUpDate
												? formatIndianDate(record.followUpDate)
												: "Not scheduled"
										}
									/>
								</dl>
							</CardContent>
						</Card>
					</div>

					<div className={shared.grid2}>
						<TestDriveSchedulingForm
							initialStatus={record.status}
							initialConfirmedDate={record.confirmedDate}
							initialConfirmedTime={record.confirmedTime}
							initialAssignedStaffId={record.assignedStaffId}
							initialFollowUpDate={record.followUpDate}
							initialRescheduleReason={record.rescheduleReason}
							initialCancellationReason={record.cancellationReason}
							initialInternalNotes={record.internalNotes}
							isBackendConnected={isBackendConnected}
							canManageSchedule={canManageSchedule}
							canAssignStaff={canAssignStaff}
						/>

						<Card>
							<CardHeader
								title="Activity Timeline"
								description="Scheduling updates, reschedules, and staff notes."
							/>
							<CardContent>
								{record.activityHistory.length === 0 ? (
									<StatePanel
										icon={<Clock size={20} />}
										title="No activity history yet"
										description="Appointment confirmations, reschedules, and internal notes will appear here once recorded by the backend."
									/>
								) : (
									<ol className={shared.timelineList}>
										{record.activityHistory.map((entry, idx) => (
											<li key={entry.id ?? idx} className={shared.timelineItem}>
												<p className={shared.timelineTitle}>
													{entry.actionSummary ?? entry.action}
												</p>
												<p className={shared.timelineMeta}>
													{formatIndianDate(entry.timestamp)} ·{" "}
													{entry.actorName || "Admin"}
												</p>
												{entry.note && (
													<p className={shared.timelineNote}>{entry.note}</p>
												)}
											</li>
										))}
									</ol>
								)}
							</CardContent>
						</Card>
					</div>
				</>
			)}
		</div>
	);
}
