export interface User {
  phoneNumber: string;
  isLoggedIn: boolean;
  name: string;
  age: string;
  gender: string;
  aiTreatmentStatus: 'locked' | 'pending' | 'verified' | 'rejected';
  aiTreatmentTxnId?: string;
  aiTreatmentScreenshot?: string;
}

export interface Patient {
  phoneNumber: string;
  name: string;
  age: string;
  gender: string;
  registeredAt: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  mobileNumber: string;
  date: string;
  time: string;
  reason: string;
  bookedAt: string;
  paymentStatus: 'Pending' | 'Verified' | 'Rejected';
  paymentAmount: number;
  transactionId: string;
  paymentScreenshot?: string;
}

export interface AITreatmentRequest {
  id: string;
  patientName: string;
  mobileNumber: string;
  amount: number;
  transactionId: string;
  paymentScreenshot: string;
  status: 'Pending' | 'Verified' | 'Rejected';
  requestedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  isEmergency?: boolean;
}

export interface ClinicDetails {
  name: string;
  address: string;
  phone: string;
  mapEmbedUrl: string;
  directionsUrl: string;
}
