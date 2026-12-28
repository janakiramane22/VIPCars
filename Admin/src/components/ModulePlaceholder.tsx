import { Link } from "react-router";
import { Construction } from "lucide-react";
import { PageHeader, StatePanel } from "./ui";
import shared from "../styles/AdminFeature.module.css";

export interface ModulePlaceholderProps {
	title: string;
	description?: string;
	routePath?: string;
}

export function ModulePlaceholder({
	title,
	description,
	routePath,
}: ModulePlaceholderProps) {
	return (
		<div className={shared.pageStack}>
			<PageHeader title={title} description={description} />
			<StatePanel
				icon={<Construction size={20} />}
				title={title}
				description={
					routePath
						? `Route ${routePath} is not available.`
						: "This view is not available."
				}
				action={
					<Link to="/" className={shared.primaryLinkBtn}>
						Return to Dashboard
					</Link>
				}
			/>
		</div>
	);
}
