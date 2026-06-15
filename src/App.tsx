import { useState, useEffect, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { Trip, PassengerRequest, Booking, PackageDelivery } from './types';
import { INITIAL_TRIPS, INITIAL_REQUESTS, INITIAL_BOOKINGS, INITIAL_DELIVERIES } from './data/mockData';
import PassengerDashboard from './components/PassengerDashboard';
import DriverDashboard from './components/DriverDashboard';
import TripDetailsModal from './components/TripDetailsModal';
import { ShieldCheck, Car, Wifi, WifiOff } from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import {
  fetchTrips, insertTrip, updateTripStatus, decrementTripSeats, cancelBooking,
  fetchPassengerRequests, insertPassengerRequest,
  fetchBookings, insertBooking, checkInBooking,
  fetchDeliveries, insertDelivery, updateDeliveryStatus, assignDelivery,
  fetchDriverProfile,
  toTrip, toRequest, toDelivery, toBooking,
} from './lib/database';

// ── localStorage helpers (fallback when Supabase not configured) ──
const LS = {
  get: <T,>(key: string, fallback: T): T => {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
  },
  set: <T,>(key: string, val: T) => localStorage.setItem(key, JSON.stringify(val)),
};

export default function App() {
  const [activeRole, setActiveRole] = useState<'PASSENGER' | 'DRIVER'>('PASSENGER');

  // ── Core data ──
  const [trips, setTrips] = useState<Trip[]>([]);
  const [passengerRequests, setPassengerRequests] = useState<PassengerRequest[]>([]);
  const [userBookings, setUserBookings] = useState<Booking[]>([]);
  const [packageDeliveries, setPackageDeliveries] = useState<PackageDelivery[]>([]);
  const [loading, setLoading] = useState(true);

  // ── Auth ──
  const [driverUser, setDriverUser] = useState<User | null>(null);
  const [driverProfile, setDriverProfile] = useState<Record<string, unknown> | null>(null);

  // ── Realtime ──
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [liveToast, setLiveToast] = useState<{ msg: string; icon: string } | null>(null);

  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);

  const showToast = useCallback((msg: string, icon: string) => {
    setLiveToast({ msg, icon });
    setTimeout(() => setLiveToast(null), 3500);
  }, []);

  // ── Initial data load ──────────────────────────────────────
  useEffect(() => {
    async function init() {
      setLoading(true);
      const timeout = <T,>(p: Promise<T>, ms = 5000): Promise<T> =>
        Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

      if (isSupabaseConfigured) {
        try {
          const [t, r, b, d] = await timeout(Promise.all([
            fetchTrips(),
            fetchPassengerRequests(),
            fetchBookings(),
            fetchDeliveries(),
          ]));
          setTrips(t);
          setPassengerRequests(r);
          setUserBookings(b);
          setPackageDeliveries(d);
        } catch (err) {
          console.error('Supabase load error, falling back to localStorage', err);
          loadFromLocalStorage();
        }
      } else {
        loadFromLocalStorage();
      }
      setLoading(false);
    }

    function loadFromLocalStorage() {
      setTrips(LS.get('oronnutag_trips', INITIAL_TRIPS));
      setPassengerRequests(LS.get('oronnutag_requests', INITIAL_REQUESTS));
      setUserBookings(LS.get('oronnutag_bookings', INITIAL_BOOKINGS));
      setPackageDeliveries(LS.get('oronnutag_deliveries', INITIAL_DELIVERIES));
    }

    init();
  }, []);

  // ── Auth state listener ────────────────────────────────────
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user ?? null;
      setDriverUser(user);
      if (user) fetchDriverProfile(user.id).then(setDriverProfile);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      setDriverUser(user);
      if (user) fetchDriverProfile(user.id).then(setDriverProfile);
      else setDriverProfile(null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // ── Realtime subscriptions ─────────────────────────────────
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const channel = supabase
      .channel('app-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'trips' }, (payload) => {
        const trip = toTrip(payload.new as Record<string, unknown>);
        setTrips(prev => prev.some(t => t.id === trip.id) ? prev : [trip, ...prev]);
        showToast(`Шинэ аялал: ${trip.departure} → ${trip.destination}`, '🚗');
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'trips' }, (payload) => {
        const trip = toTrip(payload.new as Record<string, unknown>);
        setTrips(prev => prev.map(t => t.id === trip.id ? trip : t));
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'passenger_requests' }, (payload) => {
        const req = toRequest(payload.new as Record<string, unknown>);
        setPassengerRequests(prev => prev.some(r => r.id === req.id) ? prev : [req, ...prev]);
        showToast(`Шинэ зорчигч зар: ${req.departure} → ${req.destination}`, '🙋');
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'package_deliveries' }, (payload) => {
        const del = toDelivery(payload.new as Record<string, unknown>);
        setPackageDeliveries(prev => prev.some(d => d.id === del.id) ? prev : [del, ...prev]);
        showToast(`Шинэ дайвар: ${del.departure} → ${del.destination}`, '📦');
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'package_deliveries' }, (payload) => {
        const del = toDelivery(payload.new as Record<string, unknown>);
        setPackageDeliveries(prev => prev.map(d => d.id === del.id ? del : d));
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bookings' }, (payload) => {
        const booking = toBooking(payload.new as Record<string, unknown>);
        setUserBookings(prev => prev.some(b => b.id === booking.id) ? prev : [booking, ...prev]);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'bookings' }, (payload) => {
        const booking = toBooking(payload.new as Record<string, unknown>);
        setUserBookings(prev => prev.map(b => b.id === booking.id ? booking : b));
      })
      .subscribe((status) => {
        setRealtimeConnected(status === 'SUBSCRIBED');
      });

    return () => { supabase.removeChannel(channel); };
  }, [showToast]);

  // ── Passenger actions ──────────────────────────────────────
  const handleAddRequest = async (
    newReqData: Omit<PassengerRequest, 'id' | 'passengerAvatar' | 'passengerName' | 'createdAt'>
  ) => {
    const payload: Omit<PassengerRequest, 'id' | 'createdAt'> = {
      ...newReqData,
      passengerName:   'Зорчигч',
      passengerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    };

    if (isSupabaseConfigured) {
      try {
        const saved = await insertPassengerRequest(payload);
        setPassengerRequests(prev => [saved, ...prev]);
        return;
      } catch (err) { console.error(err); }
    }

    const newReq: PassengerRequest = { ...payload, id: `req-${Date.now()}`, createdAt: new Date().toISOString() };
    const updated = [newReq, ...passengerRequests];
    setPassengerRequests(updated);
    LS.set('oronnutag_requests', updated);
  };

  const handleAddDelivery = async (
    newDelData: Omit<PackageDelivery, 'id' | 'senderAvatar' | 'senderName' | 'createdAt' | 'status'>
  ) => {
    const payload = {
      ...newDelData,
      senderName:   'Илгээгч',
      senderAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
    };

    if (isSupabaseConfigured) {
      try {
        const saved = await insertDelivery(payload);
        setPackageDeliveries(prev => [saved, ...prev]);
        return;
      } catch (err) { console.error(err); }
    }

    const newDel: PackageDelivery = { ...payload, id: `del-${Date.now()}`, createdAt: new Date().toISOString(), status: 'ACTIVE' };
    const updated = [newDel, ...packageDeliveries];
    setPackageDeliveries(updated);
    LS.set('oronnutag_deliveries', updated);
  };

  const handleBookTrip = async (bookingData: Omit<Booking, 'id' | 'bookingTime'>): Promise<boolean> => {
    if (isSupabaseConfigured) {
      let saved: Booking | null = null;
      try {
        saved = await insertBooking(bookingData);
        await decrementTripSeats(bookingData.tripId, bookingData.seatsBooked);
        setUserBookings(prev => [saved!, ...prev]);
        setTrips(prev => prev.map(t =>
          t.id === bookingData.tripId
            ? { ...t, availableSeats: Math.max(0, t.availableSeats - bookingData.seatsBooked) }
            : t
        ));
        return true;
      } catch (err: unknown) {
        if (saved) cancelBooking(saved.id).catch(() => {});
        const msg = err instanceof Error ? err.message : '';
        if (msg === 'SEATS_UNAVAILABLE') return false;
        console.error(err);
        return false;
      }
    }

    const newBooking: Booking = { ...bookingData, id: `booking-${Date.now()}`, bookingTime: new Date().toISOString() };
    const updatedBookings = [newBooking, ...userBookings];
    setUserBookings(updatedBookings);
    LS.set('oronnutag_bookings', updatedBookings);

    const updatedTrips = trips.map(t =>
      t.id === bookingData.tripId
        ? { ...t, availableSeats: Math.max(0, t.availableSeats - bookingData.seatsBooked), passengerIds: [...t.passengerIds, newBooking.id] }
        : t
    );
    setTrips(updatedTrips);
    LS.set('oronnutag_trips', updatedTrips);
    return true;
  };

  const handleCheckInBooking = async (bookingId: string) => {
    if (isSupabaseConfigured) {
      try { await checkInBooking(bookingId); } catch (err) { console.error(err); }
    }
    const updated = userBookings.map(b => b.id === bookingId ? { ...b, isCheckedIn: true } : b);
    setUserBookings(updated);
    LS.set('oronnutag_bookings', updated);
  };

  // ── Driver actions ─────────────────────────────────────────
  const handleWithdrawnDelivery = async (deliveryId: string, status: 'DELIVERED' | 'ASSIGNED') => {
    if (isSupabaseConfigured) {
      try { await updateDeliveryStatus(deliveryId, status); } catch (err) { console.error(err); }
    }
    const updated = packageDeliveries.map(d => d.id === deliveryId ? { ...d, status } : d);
    setPackageDeliveries(updated);
    LS.set('oronnutag_deliveries', updated);
  };

  const handleAssignDelivery = async (deliveryId: string, tripId: string) => {
    if (isSupabaseConfigured) {
      try { await assignDelivery(deliveryId, tripId); } catch (err) { console.error(err); }
    }
    const updated = packageDeliveries.map(d =>
      d.id === deliveryId ? { ...d, status: 'ASSIGNED' as const, tripId } : d
    );
    setPackageDeliveries(updated);
    LS.set('oronnutag_deliveries', updated);
  };

  const handleAddTrip = async (
    newTripData: Omit<Trip, 'id' | 'driverId' | 'driverName' | 'driverPhone' | 'driverAvatar' | 'availableSeats' | 'passengerIds' | 'status'>
  ) => {
    const driverName   = (driverProfile?.name   as string) || 'Жолооч';
    const driverPhone  = (driverProfile?.phone  as string) || '99000000';
    const driverAvatar = (driverProfile?.avatar_url as string) || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200';

    if (isSupabaseConfigured && driverUser) {
      try {
        const saved = await insertTrip(
          { ...newTripData, driverName, driverPhone, driverAvatar },
          driverUser.id
        );
        setTrips(prev => [saved, ...prev]);
        return;
      } catch (err) { console.error(err); }
    }

    const newTrip: Trip = {
      ...newTripData,
      id:             `trip-${Date.now()}`,
      driverId:       driverUser?.id ?? 'current-user-driver',
      driverName,
      driverPhone,
      driverAvatar,
      availableSeats: newTripData.totalSeats,
      passengerIds:   [],
      status:         'ACTIVE',
    };
    const updated = [newTrip, ...trips];
    setTrips(updated);
    LS.set('oronnutag_trips', updated);
  };

  const handleModifyTripStatus = async (tripId: string, status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED') => {
    if (isSupabaseConfigured) {
      try { await updateTripStatus(tripId, status); } catch (err) { console.error(err); }
    }
    const updated = trips.map(t => t.id === tripId ? { ...t, status } : t);
    setTrips(updated);
    LS.set('oronnutag_trips', updated);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white mx-auto animate-pulse">
            <Car className="w-6 h-6" />
          </div>
          <p className="text-sm text-gray-500 font-semibold">Ачааллаж байна...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-zinc-900/40 text-gray-800 dark:text-zinc-100 flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md z-40 border-b border-gray-150 dark:border-zinc-800/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <Car className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-md sm:text-lg font-black tracking-tight text-gray-900 dark:text-gray-100 uppercase flex items-center gap-1.5 leading-none">
                ОРОН НУТГИЙН ТЭЭВЭР <span className="bg-emerald-500 text-white text-[9px] px-1.5 py-0.5 rounded-sm normal-case font-bold font-mono">CAB</span>
              </h1>
              <p className="text-[10px] text-gray-400 mt-1 font-semibold">21 аймаг руу хамтын албан ёсны даатгалтай аялах унаа</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Driver name badge when logged in */}
            {driverUser && driverProfile && (
              <div className="hidden sm:flex items-center gap-2 text-xs">
                <span className="font-semibold text-gray-500">Жолооч:</span>
                <span className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 rounded-lg font-bold">
                  🚗 {driverProfile.name as string}
                </span>
              </div>
            )}

            {/* Live indicator */}
            {isSupabaseConfigured && (
              <div className={`hidden sm:flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-lg ${realtimeConnected ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-400'}`}>
                {realtimeConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                {realtimeConnected ? 'Live' : 'Холбоогүй'}
              </div>
            )}

            {/* Role toggle */}
            <div className="bg-gray-100 dark:bg-zinc-850 p-1 rounded-xl flex items-center gap-0.5 border border-gray-200 dark:border-zinc-800">
              <button
                onClick={() => setActiveRole('PASSENGER')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeRole === 'PASSENGER'
                    ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                🙋‍♂️ Зорчигч
              </button>
              <button
                onClick={() => setActiveRole('DRIVER')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeRole === 'DRIVER'
                    ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                🚗 Жолооч
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs text-slate-500 p-3 bg-white dark:bg-zinc-950 border border-gray-150 dark:border-zinc-850 rounded-xl">
          <div className="flex items-start sm:items-center gap-2">
            <ShieldCheck className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5 sm:mt-0" />
            <span className="font-semibold">
              Та одоо{' '}
              <strong className={activeRole === 'PASSENGER' ? 'text-emerald-600' : 'text-indigo-600'}>
                {activeRole === 'PASSENGER' ? 'Зорчигчийн Кабин' : 'Жолоочийн Кабин'}
              </strong>{' '}
              дээр ажиллаж байна.
            </span>
          </div>
          <span className="text-[10px] text-gray-450 dark:text-gray-400 font-mono shrink-0 whitespace-nowrap">
            {new Date().toLocaleDateString('mn-MN', { year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'long' })}
          </span>
        </div>

        {activeRole === 'PASSENGER' ? (
          <PassengerDashboard
            trips={trips}
            passengerRequests={passengerRequests}
            userBookings={userBookings}
            packageDeliveries={packageDeliveries}
            onOpenTrip={setSelectedTrip}
            onAddRequest={handleAddRequest}
            onAddDelivery={handleAddDelivery}
            onAddTrip={handleAddTrip}
            onCheckInBooking={handleCheckInBooking}
          />
        ) : (
          <DriverDashboard
            trips={trips}
            passengerRequests={passengerRequests}
            userBookings={userBookings}
            packageDeliveries={packageDeliveries}
            driverUser={driverUser}
            driverProfile={driverProfile}
            onAddTrip={handleAddTrip}
            onModifyTripStatus={handleModifyTripStatus}
            onAssignDelivery={handleAssignDelivery}
            onWithdrawDelivery={handleWithdrawnDelivery}
          />
        )}
      </main>

      <footer className="bg-white dark:bg-zinc-950 border-t border-gray-200 dark:border-zinc-900 py-6 text-center text-xs text-gray-400 mt-12 space-y-2">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Хот хоорондын хамтын тээвэр (Carpool Mongolia). Бүх эрх хуулиар хамгаалагдсан.</p>
          <div className="flex gap-4 text-gray-500">
            <span className="hover:underline cursor-pointer">Аяллын даатгал</span>
            <span>•</span>
            <span className="hover:underline cursor-pointer">Үйлчилгээний нөхцөл</span>
            <span>•</span>
            <span className="hover:underline cursor-pointer">Тээвэрлэгчийн дүрэм</span>
          </div>
        </div>
      </footer>

      {selectedTrip && (
        <TripDetailsModal
          trip={selectedTrip}
          onClose={() => setSelectedTrip(null)}
          onBook={handleBookTrip}
          userBookings={userBookings}
        />
      )}

      {/* Live toast notification */}
      {liveToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
          <div className="bg-gray-900 text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 whitespace-nowrap border border-white/10">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-lg leading-none">{liveToast.icon}</span>
            {liveToast.msg}
          </div>
        </div>
      )}
    </div>
  );
}
