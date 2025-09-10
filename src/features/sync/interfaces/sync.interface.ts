export interface MockClient {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface MockAppointment {
  id: string;
  client_id: string;
  time: string;
}

export interface CreateAppointmentRequest {
  client_id: string;
  time: string;
}

export interface CreateAppointmentResponse {
  id: string;
  client_id: string;
  time: string;
}

export interface SyncResult {
  clientsProcessed: number;
  clientsAdded: number;
  clientsSkipped: number;
  appointmentsProcessed: number;
  appointmentsAdded: number;
  appointmentsSkipped: number;
  errors: string[];
}