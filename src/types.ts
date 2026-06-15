export type AimagType =
  | 'Улаанбаатар'
  | 'Архангай'
  | 'Баян-Өлгий'
  | 'Баянхонгор'
  | 'Булган'
  | 'Говь-Алтай'
  | 'Говьсүмбэр'
  | 'Дархан-Уул'
  | 'Дорнод'
  | 'Дорноговь'
  | 'Дундговь'
  | 'Завхан'
  | 'Орхон'
  | 'Өвөрхангай'
  | 'Өмнөговь'
  | 'Сухбаатар'
  | 'Сэлэнгэ'
  | 'Төв'
  | 'Увс'
  | 'Ховд'
  | 'Хөвсгөл'
  | 'Хэнтий';

export interface DriverProfile {
  id: string;
  name: string;
  phone: string;
  avatarUrl: string;
  carModel: string; // e.g. Prius 30, Alphard
  carNumber: string; // e.g. 0123 УАА
  carPhotoUrl: string;
  driverLicenseVerified: boolean;
  insuranceVerified: boolean;
  rating: number;
  tripsCount: number;
  experienceYears?: number;
  carManufacturedYear?: number;
  carImportedYear?: number;
}

export interface Trip {
  id: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  driverAvatar: string;
  carModel: string;
  carNumber: string;
  carPhoto: string;
  departure: AimagType;
  destination: AimagType;
  departureTime: string; // ISODate or string representation
  pricePerSeat: number; // MNT (₮)
  totalSeats: number;
  availableSeats: number;
  description: string;
  insuranceIncluded: boolean;
  insurancePackageName?: string;
  stops: string[];
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  passengerIds: string[]; // Booked passenger ids
  acceptsDeliveries?: boolean; // Whether driver accepts package deliveries
  driverExperienceYears?: number; // Driving experience
  carManufacturedYear?: number;
  carImportedYear?: number;
}

export interface PassengerRequest {
  id: string;
  passengerName: string;
  passengerPhone: string;
  passengerAvatar: string;
  departure: AimagType;
  destination: AimagType;
  preferredDate: string;
  seatsNeeded: number;
  maxPricePerSeat?: number;
  description: string;
  createdAt: string;
  matchedTripId?: string;
  dropoffAddress?: string; // Буух нарийвчилсан хаяг / Очих цэг
  returnAddress?: string; // Буцах / Буух эзний хаяг тайлбар
}

export interface Booking {
  id: string;
  tripId: string;
  passengerId: string;
  passengerName: string;
  passengerPhone: string;
  seatsBooked: number;
  totalPrice: number;
  bookingTime: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  insuranceSelected: boolean;
  selectedSeatsList?: number[]; // Exact seat numbers booked
  doorstepDeliverySelected?: boolean; // Whether requested doorstep provincial delivery
  isCheckedIn?: boolean; // Checked in state for active boarding
  dropoffAddress?: string; // Буух эзний нарийвчилсан хаяг
  returnAddress?: string; // Буцах эргэх хаяг (Гэртээ буух эсвэл буцах хаяг)
}

export interface PackageDelivery {
  id: string;
  senderName: string;
  senderPhone: string;
  senderAvatar: string;
  departure: AimagType;
  destination: AimagType;
  packageSize: 'SMALL' | 'MEDIUM' | 'LARGE'; // 'Жижиг', 'Дунд', 'Том'
  doorstepDelivery: boolean; // Аймагтаа очоод гэртээ хүргүүлэх үйлчилгээ авах уу
  targetPrice: number;
  description: string;
  createdAt: string;
  tripId?: string; // Driver who matched
  status: 'ACTIVE' | 'ASSIGNED' | 'DELIVERED';
  receiverName?: string; // Хүлээн авагчийн нэр (буух эзэн)
  receiverPhone?: string; // Хүлээн авагчийн утас
  returnAddress?: string; // Буцаах хаяг (хэрэв хүргэгдээгүй бол)
}

