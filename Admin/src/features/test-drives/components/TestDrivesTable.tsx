import { Link } from "react-router";
import { CalendarClock, Eye } from "lucide-react";
import { Badge, Card, CardHeader } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import {
	formatIndianDate,
	formatPhoneDisplay,
} from "../../enquiries/utils/formatters";
import type { TestDriveRecord } from "../types";
import { getTestDriveStatusBadgeVariant } from "../utils/formatters";

export interface TestDrivesTableProps {
	records: TestDriveRecord[];
	isBackendConnected: boolean;
}

export function TestDrivesTable({
	records,
	isBackendConnected,
}: TestDrivesTableProps) {
	return (
		<Card>
			<CardHeader
				title="Test Drive Queue"
				description="Preferred date and time are customer requests only; appointments are confirmed only after authorised staff approval."
			/>

			<div className={shared.tableWrap}>
				<table className={`${shared.table} ${shared.tableMin1080}`}>
					<thead>
						<tr className={shared.tableHeadRow}>
							<th scope="col" className={shared.th}>Customer Name</th>
							<th scope="col" className={shared.th}>Contact Number</th>
							<th scope="col" className={shared.th}>Request ID</th>
							<th scope="col" className={shared.th}>Vehicle Name</th>
							<th scope="col" className={shared.th}>Vehicle ID</th>
							<th scope="col" className={shared.th}>Preferred Date</th>
							<th scope="col" className={shared.th}>Preferred Time</th>
							<th scope="col" className={shared.th}>Assigned Staff</th>
							<th scope="col" className={shared.th}>Status</th>
							<th scope="col" className={shared.thRight}>Actions</th>
						</tr>
					</thead>

					<tbody>
						{records.length === 0 ? (
							<tr>
								<td colSpan={10} className={shared.emptyCell}>
									<div className={shared.emptyBox}>
										<span aria-hidden="true" className={shared.emptyIcon}>
											<CalendarClock size={20} />
										</span>
										<p className={shared.emptyTitle}>
											{isBackendConnected
												? "No matching test drive requests"
												: "No test drive requests connected"}
										</p>
										<p className={shared.emptyDesc}>
											{isBackendConnected
												? "Try adjusting your search or filter criteria."
												: "Customer test drive requests will appear here once the scheduling API and database are connected."}
										</p>
									</div>
								</td>
							</tr>
						) : (
							records.map((item) => (
								<tr key={item.id} className={shared.tableRow}>
									<td className={`${shared.td} ${shared.tdPrimary}`}>
										{item.customerName}
									</td>
									<td className={`${shared.td} ${shared.tdMonoSecondary}`}>
										{formatPhoneDisplay(item.contactNumber)}
									</td>
									<td className={`${shared.td} ${shared.tdMono}`}>{item.id}</td>
									<td className={`${shared.td} ${shared.tdPrimary}`}>
										{item.vehicleName}
									</td>
									<td className={`${shared.td} ${shared.tdMonoSecondary}`}>
										{item.vehicleId}
									</td>
									<td className={`${shared.td} ${shared.tdSecondary}`}>
										{formatIndianDate(item.preferredDate)}
									</td>
									<td className={`${shared.td} ${shared.tdMonoSecondary}`}>
										{item.preferredTime}
									</td>
									<td className={`${shared.td} ${shared.tdSecondary}`}>
										{item.assignedStaffName ?? "Unassigned"}
									</td>
									<td className={shared.td}>
										<Badge variant={getTestDriveStatusBadgeVariant(item.status)}>
											{item.status}
										</Badge>
									</td>
									<td className={shared.tdRight}>
										<Link
											to={`/test-drives/${item.id}`}
											aria-label={`View test drive request ${item.id}`}
											className={shared.secondaryLinkBtnSm}
										>
											<Eye size={14} aria-hidden="true" />
											<span>View</span>
										</Link>
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>
		</Card>
	);
}
