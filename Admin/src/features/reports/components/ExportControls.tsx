import { useState } from "react";
import { Download, FileSpreadsheet, Info } from "lucide-react";
import { Button } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import styles from "../Reports.module.css";

export interface ExportControlsProps {
	canExport: boolean;
	isBackendConnected: boolean;
	hasReportData: boolean;
}

export function ExportControls({
	canExport,
	isBackendConnected,
	hasReportData,
}: ExportControlsProps) {
	const [exportNotice, setExportNotice] = useState<string | null>(null);

	const handleExportAttempt = (format: "CSV" | "PDF") => {
		if (!canExport) {
			setExportNotice(
				"Export blocked: your account does not have reports.export permission.",
			);
			return;
		}
		if (!isBackendConnected || !hasReportData) {
			setExportNotice(
				`${format} export is unavailable until verified backend reporting data is connected. No empty or placeholder file was generated.`,
			);
			return;
		}
		setExportNotice(
			`Backend ${format} export endpoint will be triggered with the active date range and category filters.`,
		);
	};

	return (
		<div className={styles.exportWrap}>
			<div className={styles.exportButtons}>
				<Button
					type="button"
					variant="secondary"
					size="sm"
					disabled={!canExport}
					title={
						canExport
							? "Export report as CSV"
							: "Requires reports.export permission"
					}
					leftIcon={<FileSpreadsheet size={16} aria-hidden="true" />}
					onClick={() => handleExportAttempt("CSV")}
				>
					Export CSV
				</Button>

				<Button
					type="button"
					variant="secondary"
					size="sm"
					disabled={!canExport}
					title={
						canExport
							? "Export report as PDF"
							: "Requires reports.export permission"
					}
					leftIcon={<Download size={16} aria-hidden="true" />}
					onClick={() => handleExportAttempt("PDF")}
				>
					Export PDF
				</Button>
			</div>

			{exportNotice && (
				<p role="status" className={styles.exportNotice}>
					<Info size={14} className={shared.boundaryIcon} aria-hidden="true" />
					<span>{exportNotice}</span>
				</p>
			)}
		</div>
	);
}
