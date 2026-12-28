import { Link } from "react-router";
import { ArrowLeft, Lock } from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import { PageHeader, StatePanel } from "../../components/ui";
import shared from "../../styles/AdminFeature.module.css";
import { TestimonialForm } from "./components/TestimonialForm";

export function AddTestimonialPage() {
	const { isBackendConnected, user } = useAuth();
	const hasCreate = usePermission("testimonials.create");
	const hasPublish = usePermission("testimonials.publish");
	const canCreate = Boolean(user && hasCreate);
	const canPublish = user ? hasPublish : false;

	if (!canCreate) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Add Testimonial"
					description="Prepare a genuine customer testimonial."
				/>
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have testimonials.create permission."
				/>
			</div>
		);
	}

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Add Testimonial"
				description="Prepare a genuine customer testimonial as a Draft or submit for Manager review."
				actions={
					<Link to="/testimonials" className={shared.secondaryLinkBtn}>
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Testimonials</span>
					</Link>
				}
			/>
			<TestimonialForm
				mode="create"
				isBackendConnected={isBackendConnected}
				canPublish={canPublish}
			/>
		</div>
	);
}
