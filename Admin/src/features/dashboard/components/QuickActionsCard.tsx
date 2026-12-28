import type { LucideIcon } from "lucide-react";
import { Link } from "react-router";
import {
	ArrowRight,
	CarFront,
	Landmark,
	PlusCircle,
	RefreshCw,
} from "lucide-react";
import { useAuth } from "../../../app/auth/useAuth";
import { Card, CardContent, CardHeader } from "../../../components/ui";
import type { PermissionKey } from "../../../types/permissions";
import styles from "./QuickActionsCard.module.css";

interface QuickActionItem {
	label: string;
	description: string;
	to: string;
	icon: LucideIcon;
	permission?: PermissionKey;
}

const QUICK_ACTIONS: QuickActionItem[] = [
	{
		label: "Add New Vehicle",
		description: "Register a new car with specs and photos.",
		to: "/vehicles/new",
		icon: PlusCircle,
		permission: "vehicles.create",
	},
	{
		label: "View Inventory",
		description: "Browse, filter, and update showroom stock.",
		to: "/vehicles",
		icon: CarFront,
		permission: "vehicles.read",
	},
	{
		label: "Review Sell Requests",
		description: "Evaluate incoming customer sell requests.",
		to: "/sell-requests",
		icon: RefreshCw,
		permission: "exchange.view",
	},
	{
		label: "View Finance Enquiries",
		description: "Review General & Vehicle-Specific finance applications.",
		to: "/finance-enquiries",
		icon: Landmark,
		permission: "enquiries.view",
	},
];

export function QuickActionsCard() {
	const { hasPermission } = useAuth();
	const visibleActions = QUICK_ACTIONS.filter(
		(action) => !action.permission || hasPermission(action.permission),
	);
	if (visibleActions.length === 0) return null;

	return (
		<Card>
			<CardHeader
				title="Quick Actions"
				description="Frequently used dealership workflows."
			/>
			<CardContent>
				<ul className={styles.grid}>
					{visibleActions.map((action) => {
						const Icon = action.icon;
						return (
							<li key={action.to}>
								<Link to={action.to} className={styles.cardLink}>
									<div className={styles.top}>
										<span aria-hidden="true" className={styles.iconBox}>
											<Icon size={16} />
										</span>
										<ArrowRight
											size={15}
											aria-hidden="true"
											className={styles.arrow}
										/>
									</div>
									<div className={styles.body}>
										<p className={styles.title}>{action.label}</p>
										<p className={styles.desc}>{action.description}</p>
									</div>
								</Link>
							</li>
						);
					})}
				</ul>
			</CardContent>
		</Card>
	);
}
