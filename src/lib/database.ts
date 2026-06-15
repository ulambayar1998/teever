import { supabase } from './supabase';
import type { Trip, PassengerRequest, Booking, PackageDelivery } from '../types';

// ── Type mappers (snake_case DB ↔ camelCase TS) ──────────────

export function toTrip(r: Record<string, unknown>): Trip {
  return {
    id:                   r.id as string,
    driverId:             r.driver_id as string,
    driverName:           r.driver_name as string,
    driverPhone:          r.driver_phone as string,
    driverAvatar:         (r.driver_avatar as string) || '',
    carModel:             r.car_model as string,
    carNumber:            r.car_number as string,
    carPhoto:             (r.car_photo as string) || '',
    departure:            r.departure as Trip['departure'],
    destination:          r.destination as Trip['destination'],
    departureTime:        r.departure_time as string,
    pricePerSeat:         r.price_per_seat as number,
    totalSeats:           r.total_seats as number,
    availableSeats:       r.available_seats as number,
    description:          (r.description as string) || '',
    insuranceIncluded:    (r.insurance_included as boolean) ?? false,
    insurancePackageName: (r.insurance_package_name as string) || '',
    stops:                (r.stops as string[]) || [],
    status:               r.status as Trip['status'],
    acceptsDeliveries:    (r.accepts_deliveries as boolean) ?? false,
    driverExperienceYears:(r.driver_experience_years as number) ?? 0,
    carManufacturedYear:  (r.car_manufactured_year as number) ?? undefined,
    carImportedYear:      (r.car_imported_year as number) ?? undefined,
    passengerIds:         (r.passenger_ids as string[]) || [],
  };
}

export function toRequest(r: Record<string, unknown>): PassengerRequest {
  return {
    id:              r.id as string,
    passengerName:   r.passenger_name as string,
    passengerPhone:  r.passenger_phone as string,
    passengerAvatar: (r.passenger_avatar as string) || '',
    departure:       r.departure as PassengerRequest['departure'],
    destination:     r.destination as PassengerRequest['destination'],
    preferredDate:   r.preferred_date as string,
    seatsNeeded:     r.seats_needed as number,
    maxPricePerSeat: (r.max_price_per_seat as number) ?? 0,
    description:     r.description as string,
    dropoffAddress:  (r.dropoff_address as string) || '',
    returnAddress:   (r.return_address as string) || '',
    createdAt:       r.created_at as string,
  };
}

export function toBooking(r: Record<string, unknown>): Booking {
  return {
    id:                       r.id as string,
    tripId:                   r.trip_id as string,
    passengerId:              (r.passenger_id as string) || '',
    passengerName:            r.passenger_name as string,
    passengerPhone:           r.passenger_phone as string,
    seatsBooked:              r.seats_booked as number,
    totalPrice:               r.total_price as number,
    status:                   r.status as Booking['status'],
    insuranceSelected:        (r.insurance_selected as boolean) ?? false,
    selectedSeatsList:        (r.selected_seats_list as number[]) || [],
    doorstepDeliverySelected: (r.doorstep_delivery_selected as boolean) ?? false,
    isCheckedIn:              (r.is_checked_in as boolean) ?? false,
    dropoffAddress:           (r.dropoff_address as string) || '',
    returnAddress:            (r.return_address as string) || '',
    bookingTime:              r.booking_time as string,
  };
}

export function toDelivery(r: Record<string, unknown>): PackageDelivery {
  return {
    id:               r.id as string,
    senderName:       r.sender_name as string,
    senderPhone:      r.sender_phone as string,
    senderAvatar:     (r.sender_avatar as string) || '',
    departure:        r.departure as PackageDelivery['departure'],
    destination:      r.destination as PackageDelivery['destination'],
    packageSize:      r.package_size as PackageDelivery['packageSize'],
    doorstepDelivery: (r.doorstep_delivery as boolean) ?? false,
    targetPrice:      r.target_price as number,
    description:      r.description as string,
    tripId:           (r.trip_id as string) || undefined,
    status:           r.status as PackageDelivery['status'],
    receiverName:     (r.receiver_name as string) || '',
    receiverPhone:    (r.receiver_phone as string) || '',
    returnAddress:    (r.return_address as string) || '',
    createdAt:        r.created_at as string,
  };
}

// ── Trips ─────────────────────────────────────────────────────

export async function fetchTrips(): Promise<Trip[]> {
  const { data, error } = await supabase.from('trips').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(toTrip);
}

export async function insertTrip(
  trip: Omit<Trip, 'id' | 'driverId' | 'availableSeats' | 'passengerIds' | 'status'>,
  driverId: string
): Promise<Trip> {
  const { data, error } = await supabase.from('trips').insert({
    driver_id:              driverId,
    driver_name:            trip.driverName,
    driver_phone:           trip.driverPhone,
    driver_avatar:          trip.driverAvatar,
    car_model:              trip.carModel,
    car_number:             trip.carNumber,
    car_photo:              trip.carPhoto,
    departure:              trip.departure,
    destination:            trip.destination,
    departure_time:         trip.departureTime,
    price_per_seat:         trip.pricePerSeat,
    total_seats:            trip.totalSeats,
    available_seats:        trip.totalSeats,
    description:            trip.description,
    insurance_included:     trip.insuranceIncluded,
    insurance_package_name: trip.insurancePackageName ?? '',
    stops:                  trip.stops,
    accepts_deliveries:     trip.acceptsDeliveries ?? false,
    driver_experience_years:trip.driverExperienceYears ?? 0,
    car_manufactured_year:  trip.carManufacturedYear ?? null,
    car_imported_year:      trip.carImportedYear ?? null,
    status:                 'ACTIVE',
    passenger_ids:          [],
  }).select().single();
  if (error) throw error;
  return toTrip(data as Record<string, unknown>);
}

export async function updateTripStatus(tripId: string, status: Trip['status']): Promise<void> {
  const { error } = await supabase.from('trips').update({ status }).eq('id', tripId);
  if (error) throw error;
}

export async function decrementTripSeats(tripId: string, seats: number): Promise<void> {
  const { data, error } = await supabase.rpc('decrement_trip_seats', {
    trip_id: tripId,
    seats_count: seats,
  });
  if (error) throw error;
  if (!data) throw new Error('SEATS_UNAVAILABLE');
}

export async function cancelBooking(bookingId: string): Promise<void> {
  const { error } = await supabase.from('bookings')
    .update({ status: 'CANCELLED' })
    .eq('id', bookingId);
  if (error) throw error;
}

// ── Passenger Requests ────────────────────────────────────────

export async function fetchPassengerRequests(): Promise<PassengerRequest[]> {
  const { data, error } = await supabase.from('passenger_requests').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(toRequest);
}

export async function insertPassengerRequest(
  req: Omit<PassengerRequest, 'id' | 'createdAt'>
): Promise<PassengerRequest> {
  const { data, error } = await supabase.from('passenger_requests').insert({
    passenger_name:    req.passengerName,
    passenger_phone:   req.passengerPhone,
    passenger_avatar:  req.passengerAvatar,
    departure:         req.departure,
    destination:       req.destination,
    preferred_date:    req.preferredDate,
    seats_needed:      req.seatsNeeded,
    max_price_per_seat:req.maxPricePerSeat ?? null,
    description:       req.description,
    dropoff_address:   req.dropoffAddress ?? '',
    return_address:    req.returnAddress ?? '',
  }).select().single();
  if (error) throw error;
  return toRequest(data as Record<string, unknown>);
}

// ── Bookings ──────────────────────────────────────────────────

export async function fetchBookings(): Promise<Booking[]> {
  const { data, error } = await supabase.from('bookings').select('*').order('booking_time', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(toBooking);
}

export async function insertBooking(booking: Omit<Booking, 'id' | 'bookingTime'>): Promise<Booking> {
  const { data, error } = await supabase.from('bookings').insert({
    trip_id:                    booking.tripId,
    passenger_id:               booking.passengerId,
    passenger_name:             booking.passengerName,
    passenger_phone:            booking.passengerPhone,
    seats_booked:               booking.seatsBooked,
    total_price:                booking.totalPrice,
    status:                     booking.status,
    insurance_selected:         booking.insuranceSelected,
    selected_seats_list:        booking.selectedSeatsList ?? [],
    doorstep_delivery_selected: booking.doorstepDeliverySelected ?? false,
    dropoff_address:            booking.dropoffAddress ?? '',
    return_address:             booking.returnAddress ?? '',
    is_checked_in:              false,
  }).select().single();
  if (error) throw error;
  return toBooking(data as Record<string, unknown>);
}

export async function checkInBooking(bookingId: string): Promise<void> {
  const { error } = await supabase.from('bookings').update({ is_checked_in: true }).eq('id', bookingId);
  if (error) throw error;
}

// ── Package Deliveries ────────────────────────────────────────

export async function fetchDeliveries(): Promise<PackageDelivery[]> {
  const { data, error } = await supabase.from('package_deliveries').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(toDelivery);
}

export async function insertDelivery(
  del: Omit<PackageDelivery, 'id' | 'createdAt' | 'status'>
): Promise<PackageDelivery> {
  const { data, error } = await supabase.from('package_deliveries').insert({
    sender_name:       del.senderName,
    sender_phone:      del.senderPhone,
    sender_avatar:     del.senderAvatar,
    departure:         del.departure,
    destination:       del.destination,
    package_size:      del.packageSize,
    doorstep_delivery: del.doorstepDelivery,
    target_price:      del.targetPrice,
    description:       del.description,
    receiver_name:     del.receiverName ?? '',
    receiver_phone:    del.receiverPhone ?? '',
    return_address:    del.returnAddress ?? '',
    status:            'ACTIVE',
  }).select().single();
  if (error) throw error;
  return toDelivery(data as Record<string, unknown>);
}

export async function updateDeliveryStatus(
  deliveryId: string,
  status: PackageDelivery['status']
): Promise<void> {
  const { error } = await supabase.from('package_deliveries').update({ status }).eq('id', deliveryId);
  if (error) throw error;
}

export async function assignDelivery(deliveryId: string, tripId: string): Promise<void> {
  const { error } = await supabase.from('package_deliveries')
    .update({ status: 'ASSIGNED', trip_id: tripId })
    .eq('id', deliveryId);
  if (error) throw error;
}

// ── Driver profile ────────────────────────────────────────────

export async function upsertDriverProfile(profile: {
  id: string;
  name: string;
  phone: string;
  avatarUrl: string;
  carModel: string;
  carNumber: string;
  carPhotoUrl: string;
  experienceYears?: number;
  carManufacturedYear?: number;
  carImportedYear?: number;
}): Promise<void> {
  const { error } = await supabase.from('drivers').upsert({
    id:                   profile.id,
    name:                 profile.name,
    phone:                profile.phone,
    avatar_url:           profile.avatarUrl,
    car_model:            profile.carModel,
    car_number:           profile.carNumber,
    car_photo_url:        profile.carPhotoUrl,
    experience_years:     profile.experienceYears ?? null,
    car_manufactured_year:profile.carManufacturedYear ?? null,
    car_imported_year:    profile.carImportedYear ?? null,
  });
  if (error) throw error;
}

export async function fetchDriverProfile(userId: string) {
  const { data, error } = await supabase.from('drivers').select('*').eq('id', userId).single();
  if (error) return null;
  return data;
}
