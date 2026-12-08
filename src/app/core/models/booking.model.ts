export interface BookingRequest {
  name: string; phone: string; checkIn: string; checkOut: string;
  guests: number; adults: number; kids: number; veg: number; nonVeg: number;
  stay: string; notes: string;
  bookingType?: 'regular' | 'event';
}
export interface AdminBooking extends BookingRequest {
  id: string; reference: string; createdAt: string;
  decision: 'pending' | 'confirmed' | 'not_confirmed'; decisionAt?: string;
  leadStatus?: 'Pending' | 'Contacted' | 'Approved' | 'Closed'; leadNotes?: string; leadUpdatedAt?: string;
  paidAmount?: number; paymentNote?: string; paymentAt?: string; updatedAt?: string;
  quote?: { total: number; advance: number; balance: number };
}
