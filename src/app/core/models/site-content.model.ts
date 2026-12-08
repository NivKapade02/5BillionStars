import type { SITE_DEFAULTS } from '../content/site-content.defaults';
export type SectionId = keyof typeof SITE_DEFAULTS;
export type ContentValue = string | number | boolean | null | ContentValue[] | { [key: string]: ContentValue };
export type SectionContent = { [key: string]: ContentValue };
export interface ContentDocument { content: SectionContent; revision: number; updatedAt?: unknown; actor?: string; }
