import { Star, User } from "lucide-react";
import { Badge } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import styles from "../Testimonials.module.css";

export interface TestimonialPreviewCardProps {
	customerName: string;
	photoUrl: string | null;
	title?: string;
	content: string;
	rating?: number;
	vehicleReference?: string;
	language: "en" | "ta";
}

export function TestimonialPreviewCard({
	customerName,
	photoUrl,
	title,
	content,
	rating,
	vehicleReference,
	language,
}: TestimonialPreviewCardProps) {
	const displayName = customerName.trim() || "Customer Name";
	const displayContent =
		content.trim() || "Customer testimonial text will appear here.";

	return (
		<div className={styles.previewWrap}>
			<div className={styles.previewTopBar}>
				<Badge variant="accent">Preview — Not Published</Badge>
				<span className={shared.tdMonoSecondary}>
					{language === "ta" ? "Tamil (ta)" : "English (en)"}
				</span>
			</div>

			<article lang={language} className={styles.previewCard}>
				<div className={styles.previewHeader}>
					<div className={styles.previewAuthor}>
						{photoUrl ? (
							<img
								src={photoUrl}
								alt={displayName}
								className={styles.previewAvatar}
							/>
						) : (
							<span aria-hidden="true" className={styles.previewAvatarFallback}>
								<User size={20} />
							</span>
						)}
						<div>
							<p className={styles.previewName}>{displayName}</p>
							{vehicleReference && (
								<p className={styles.previewVehicle}>{vehicleReference}</p>
							)}
						</div>
					</div>

					{rating !== undefined && rating >= 1 && rating <= 5 && (
						<div
							aria-label={`Rated ${rating} out of 5`}
							className={styles.starsRow}
						>
							{Array.from({ length: 5 }).map((_, idx) => (
								<Star
									key={idx}
									size={16}
									aria-hidden="true"
									className={
										idx < rating ? styles.starFilled : styles.starEmpty
									}
								/>
							))}
						</div>
					)}
				</div>

				{title?.trim() && (
					<h3 className={styles.previewTitle}>{title.trim()}</h3>
				)}
				<blockquote className={styles.previewQuote}>{displayContent}</blockquote>
			</article>
		</div>
	);
}
