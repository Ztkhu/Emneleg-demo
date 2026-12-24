export type ServiceCategory =
  | 'Ерөнхий үзлэг'
  | 'Шүдний эмчилгээ'
  | 'Дотрын эмч'
  | 'ЭХО / Оношилгоо'
  | 'Уламжлалт ба сэргээн засах';

export type AppointmentStatus =
  | 'Баталгаажсан'
  | 'Хүлээгдэж буй'
  | 'Ирсэн'
  | 'Цуцлагдсан';

export type PatientPage =
  | 'home'
  | 'services'
  | 'doctors'
  | 'schedule'
  | 'bookings'
  | 'address';

export interface MedicalService {
  id: string;
  category: ServiceCategory;
  name: string;
  description: string;
  durationMin: number;
  priceMnt: number;
  doctorIds: string[];
  isActive?: boolean;
}

export interface Doctor {
  id: string;
  name: string;
  title: string;
  specialty: ServiceCategory;
  secondarySpecialty?: ServiceCategory;
  experienceYears: number;
  workingDaysLabel: string;
  room: string;
  bio: string;
  imageUrl: string;
  workingWeekdays: number[]; // 0 = Sun, 1 = Mon ... 6 = Sat
}

export type AuthProvider = 'phone' | 'gmail';

export interface AuthUser {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  provider: AuthProvider;
  createdAt: string;
}

export interface Appointment {
  id: string;
  code: string;
  serviceId: string;
  doctorId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  patientName: string;
  patientPhone: string;
  notes: string;
  status: AppointmentStatus;
  source: 'Онлайн' | 'Утас / Хүлээн авах';
  createdAt: string;
  userId?: string;
  patientEmail?: string;
  promoCode?: string;
}

export interface BookingPrefill {
  serviceId?: string;
  doctorId?: string;
  date?: string;
  time?: string;
  times?: string[];
  patientName?: string;
  patientPhone?: string;
  notes?: string;
  source?: 'Онлайн' | 'Утас / Хүлээн авах';
  initialStep?: 1 | 2 | 3 | 4;
  confirmedAppointments?: Appointment[];
  promoCode?: string;
  promoTitle?: string;
}

export interface PendingBookingDraft {
  origin: 'schedule' | 'modal';
  serviceId: string;
  doctorId: string;
  date: string;
  times: string[];
  patientName: string;
  patientPhone: string;
  notes: string;
  source: 'Онлайн' | 'Утас / Хүлээн авах';
  promoCode?: string;
  promoTitle?: string;
}

export type PromotionType = 'Хөнгөлөлт' | 'Шинэ үйлчилгээ' | 'Чухал мэдээлэл';

export interface Promotion {
  id: string;
  title: string;
  type: PromotionType;
  message: string;
  promoCode?: string;
  expiresAt?: string; // YYYY-MM-DD
  isActive: boolean;
  createdAt: string;
}

export interface CustomerBookingNotification {
  id: string;
  kind?: 'confirmed' | 'cancelled';
  bookingCode: string;
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  userId?: string;
  serviceName: string;
  doctorName: string;
  date: string;
  time: string;
  message: string;
  createdAt: string;
}

export interface ClinicBusinessSettings {
  id?: string;
  openingTime: string; // HH:mm
  closingTime: string; // HH:mm
  lunchStart?: string; // HH:mm
  lunchEnd?: string; // HH:mm
  closedWeekdays: number[]; // 0 = Sun, 1 = Mon ... 6 = Sat
  slotIntervalMin: number; // 15 | 20 | 30 | 45 | 60
  updatedAt?: string;
}

export interface CustomerNoteRecord {
  phoneKey: string;
  note: string;
  updatedAt: string;
}


