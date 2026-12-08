export interface AdminActivity { id: string; action: string; reference: string; actor: string; createdAt: string; }
export type LiveStatus = 'connecting' | 'live' | 'cached' | 'error';
