import { useMemo } from "react";
import { Link, useParams } from "react-router";
import { AlertCircle, ArrowLeft, Clock, Lock, ServerOff } from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import { PageHeader, StatePanel } from "../../components/ui";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import { TestimonialForm } from "./components/TestimonialForm";
import { normalizeTestimonialRecord } from "./utils/formatters";

export function EditTestimonialPage() {
	const { id } = useParams<{ id: string }>();
	const { isBackendConnected, user } = useAuth();
	const hasEdit = usePermission("testimonials.edit");
	const hasPublish = usePermission("testimonials.publish");
	const canEdit = Boolean(user && hasEdit);
	const canPublish = user ? hasPublish : false;

	const { status, data, error, refetch } = useApiRequest(
		`/api/admin/testimonials/${encodeURIComponent(id ?? "")}`,
		{ enabled: isBackendConnected && canEdit && Boolean(id) },
	);

	const testimonial = useMemo(
		() => (status === "success" ? normalizeTestimonialRecord(data) : null),
		[status, data],
	);

	if (!canEdit) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Edit Testimonial"
					description="Update customer testimonial content and status."
				/>
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have testimonials.edit permission."
				/>
			</div>
		);
	}

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Edit Testimonial"
				description={
					id
						? `Update testimonial ${id}`
						: "Update customer testimonial content and publication status."
				}
				actions={
					<Link to="/testimonials" className={shared.secondaryLinkBtn}>
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Testimonials</span>
					</Link>
				}
			/>

			{!isBackendConnected ? (
				<StatePanel
					icon={<ServerOff size={20} />}
					title="Cannot load testimonial without backend"
					description={`Testimonial ID (${id ?? "unknown"}) cannot be fetched because no backend API or database is connected.`}
					action={
						<Link to="/testimonials" className={shared.primaryLinkBtn}>
							Return to Testimonials
						</Link>
					}
				/>
			) : status === "loading" ? (
				<StatePanel
					icon={<Clock size={20} />}
					title="Loading testimonial…"
					description={`Fetching testimonial ${id ?? ""} from the backend.`}
				/>
			) : status === "error" || !testimonial ? (
				<StatePanel
					tone="error"
					icon={<AlertCircle size={20} />}
					title="Testimonial unavailable"
					description={
						error?.message ||
						`Testimonial ${id ?? "unknown"} could not be retrieved from the backend.`
					}
					action={
						<Link to="/testimonials" className={shared.primaryLinkBtn}>
							Return to Testimonials
						</Link>
					}
				/>
			) : (
				<TestimonialForm
					key={testimonial.id}
					mode="edit"
					initialValues={testimonial}
					isBackendConnected={isBackendConnected}
					canPublish={canPublish}
					onSaved={() => refetch()}
				/>
			)}
		</div>
	);
}
