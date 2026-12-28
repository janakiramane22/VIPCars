import { BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader } from "../../../components/ui";
import styles from "../Reports.module.css";
import type { ReportChartPoint } from "../types";

export interface ReportChartCardProps {
	title: string;
	description: string;
	data: ReportChartPoint[];
	valueFormatter?: (value: number) => string;
}

export function ReportChartCard({
	title,
	description,
	data,
	valueFormatter = (v) => v.toLocaleString("en-IN"),
}: ReportChartCardProps) {
	const maxValue = data.reduce((max, item) => Math.max(max, item.value), 0);

	return (
		<Card>
			<CardHeader title={title} description={description} />
			<CardContent>
				{data.length === 0 ? (
					<div className={styles.chartEmpty}>
						<BarChart3
							size={20}
							className={styles.chartEmptyIcon}
							aria-hidden="true"
						/>
						<p className={styles.chartEmptyTitle}>
							No verified data for visualisation
						</p>
						<p className={styles.chartEmptyDesc}>
							Charts appear only when verified backend reporting data is available for the selected period.
						</p>
					</div>
				) : (
					<figure className={styles.chartFigure}>
						<figcaption className="sr-only">{title}</figcaption>
						<ul className={styles.chartList}>
							{data.map((point) => {
								const pct =
									maxValue > 0 ? Math.round((point.value / maxValue) * 100) : 0;
								return (
									<li key={point.label} className={styles.chartItem}>
										<div className={styles.chartRowTop}>
											<span className={styles.chartLabel}>{point.label}</span>
											<span className={styles.chartValue}>
												{valueFormatter(point.value)}
											</span>
										</div>
										<div className={styles.chartTrack}>
											<div
												className={styles.chartFill}
												style={{ width: `${pct}%` }}
											/>
										</div>
									</li>
								);
							})}
						</ul>
					</figure>
				)}
			</CardContent>
		</Card>
	);
}
