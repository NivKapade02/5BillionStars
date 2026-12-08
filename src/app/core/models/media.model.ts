export interface MediaItem { fileId: string; name: string; url: string; thumbnailUrl: string; kind: 'image' | 'video'; size?: number; }
export interface MediaPage { items: MediaItem[]; page: number; hasMore: boolean; }
