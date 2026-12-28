export interface MediaImage {
	id?: string;
	name?: string;
	url: string;
	isPrimary?: boolean;
}

export interface ExistingMediaItem {
	kind: "existing";
	id?: string;
	url: string;
	name: string;
	previewUrl: string;
}

export interface NewMediaItem {
	kind: "new";
	tempId: string;
	file: File;
	name: string;
	previewUrl: string;
}

export type VehicleMediaItem = ExistingMediaItem | NewMediaItem;
