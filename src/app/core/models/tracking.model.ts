export type TrackingKind = 'page_view' | 'booking_open' | 'booking_submitted' | 'whatsapp_click' | 'phone_click' | 'heartbeat';
export interface UsageEvent {
  id: string; visitorId: string; sessionId: string; kind: TrackingKind; path: string;
  reference: string; device: string; browser: string; os: string; timezone: string;
  language: string; source: string; returning: boolean; elapsedSeconds: number; createdAt: string;
}
