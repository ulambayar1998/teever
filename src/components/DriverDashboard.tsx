import React, { useState, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { Trip, PassengerRequest, Booking, AimagType, PackageDelivery } from '../types';
import { AIMAGS } from '../data/mockData';
import { PlusCircle, Search, MapPin, Calendar, Clock, Sparkles, User as UserIcon, BadgeCheck, FileText, CheckCircle2, Check, ShieldCheck, AlertTriangle, Upload, Eye, EyeOff, ShieldAlert, Package, Truck, LogIn, LogOut, UserPlus } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { upsertDriverProfile } from '../lib/database';

interface DriverDashboardProps {
  trips: Trip[];
  passengerRequests: PassengerRequest[];
  userBookings: Booking[];
  packageDeliveries: PackageDelivery[];
  driverUser: User | null;
  driverProfile: Record<string, unknown> | null;
  onAddTrip: (trip: Omit<Trip, 'id' | 'driverId' | 'driverName' | 'driverPhone' | 'driverAvatar' | 'availableSeats' | 'passengerIds' | 'status'>) => void;
  onModifyTripStatus: (tripId: string, status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED') => void;
  onAssignDelivery: (deliveryId: string, tripId: string) => void;
  onWithdrawDelivery: (deliveryId: string, status: 'DELIVERED' | 'ASSIGNED') => void;
}

export default function DriverDashboard({
  trips,
  passengerRequests,
  userBookings,
  packageDeliveries,
  driverUser,
  driverProfile,
  onAddTrip,
  onModifyTripStatus,
  onAssignDelivery,
}: DriverDashboardProps) {
  // Tabs: 'MY_TRIPS' | 'POST_TRIP' | 'MATCHES' | 'DELIVERY_REQUESTS' | 'VERIFICATION'
  const [activeDriverTab, setActiveDriverTab] = useState<'MY_TRIPS' | 'POST_TRIP' | 'MATCHES' | 'DELIVERY_REQUESTS' | 'VERIFICATION'>('MY_TRIPS');

  // New trip posting state
  const [depAimag, setDepAimag] = useState<AimagType>('Улаанбаатар');
  const [destAimag, setDestAimag] = useState<AimagType>('Орхон');
  const [tripDate, setTripDate] = useState('2026-06-12');
  const [tripTime, setTripTime] = useState('08:00');
  const [tripPrice, setTripPrice] = useState(30000);
  const [totalSeats, setTotalSeats] = useState(4);
  const [stops, setStops] = useState<string[]>(['Дархан-Уул']);
  const [stopsInput, setStopsInput] = useState('Дархан-Уул');
  const [carModel, setCarModel] = useState('Toyota Prius 30 (Цагаан)');
  const [carPlate, setCarPlate] = useState('1122 УАА');
  const [insuranceInclude, setInsuranceInclude] = useState(true);
  const [description, setDescription] = useState('Ачаа багатай, шуурхай явна. Урд суудалд хүн авахгүй.');
  const [acceptsDeliveries, setAcceptsDeliveries] = useState(true);
  const [experienceYears, setExperienceYears] = useState(8);
  const [carManufacturedYear, setCarManufacturedYear] = useState<number>(2014);
  const [carImportedYear, setCarImportedYear] = useState<number>(2020);

  // File uploading preview states (FileReader Base64 representation)
  const [driverSelfieFile, setDriverSelfieFile] = useState<string>('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200');
  const [driverCarFile, setDriverCarFile] = useState<string>('https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=400');

  // Selection states for passenger checkup
  const [selectedTripIdForInspection, setSelectedTripIdForInspection] = useState<string | null>(null);

  // Verification document states
  const [driverLicenseNumber, setDriverLicenseNumber] = useState('Ж-89020489');
  const [identityVerified, setIdentityVerified] = useState(true);

  const driverTrips = driverUser
    ? trips.filter(t => t.driverId === driverUser.id)
    : trips.filter(t => t.driverId === 'drv-bat' || t.driverId === 'current-user-driver');

  const handleSelfieUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          setDriverSelfieFile(uploadEvent.target.result as string);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleCarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          setDriverCarFile(uploadEvent.target.result as string);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handlePostTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!carModel.trim() || !carPlate.trim() || !description.trim()) {
      alert('Тээврийн хэрэгсэл болон аяллын тайлбараа гүйцэд бичнэ үү!');
      return;
    }

    onAddTrip({
      departure: depAimag,
      destination: destAimag,
      departureTime: `${tripDate}T${tripTime}`,
      pricePerSeat: tripPrice,
      totalSeats,
      description,
      insuranceIncluded: insuranceInclude,
      insurancePackageName: insuranceInclude ? 'Аялагч түншүүдийн хосолсон зам тээврийн даатгал' : undefined,
      stops: stops,
      carModel,
      carNumber: carPlate,
      carPhoto: driverCarFile,
      acceptsDeliveries: acceptsDeliveries,
      driverExperienceYears: experienceYears,
      carManufacturedYear,
      carImportedYear,
    });

    alert('Таны орон нутаг явах аяллын зар амжилттай оруулагдлаа! Зорчигчид одоо таны суудлыг захиалах боломжтой.');
    setActiveDriverTab('MY_TRIPS');
  };

  const handleAddStop = () => {
    if (stopsInput.trim()) {
      setStops([...stops, stopsInput.trim()]);
      setStopsInput('');
    }
  };

  const clearStops = () => {
    setStops([]);
  };

  // ── Auth form state ──────────────────────────────────────
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCarModel, setRegCarModel] = useState('');
  const [regCarNumber, setRegCarNumber] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) { setAuthError('Supabase тохиргоогүй байна (.env файл шалгана уу)'); return; }
    setAuthLoading(true); setAuthError('');
    const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });
    if (error) setAuthError(error.message);
    setAuthLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) { setAuthError('Supabase тохиргоогүй байна (.env файл шалгана уу)'); return; }
    if (!regName || !regPhone || !regCarModel || !regCarNumber) { setAuthError('Бүх талбарыг бөглөнө үү'); return; }
    setAuthLoading(true); setAuthError('');
    const { data, error } = await supabase.auth.signUp({ email: authEmail, password: authPassword });
    if (error) { setAuthError(error.message); setAuthLoading(false); return; }
    if (data.user) {
      await upsertDriverProfile({
        id: data.user.id,
        name: regName, phone: regPhone,
        avatarUrl: driverSelfieFile,
        carModel: regCarModel, carNumber: regCarNumber,
        carPhotoUrl: driverCarFile,
      });
    }
    setAuthLoading(false);
  };

  // Show auth gate when Supabase is configured and no logged-in driver
  if (isSupabaseConfigured && !driverUser) {
    return (
      <div className="max-w-md mx-auto mt-8 space-y-6">
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-3xl p-8 text-white text-center space-y-2">
          <div className="w-12 h-12 bg-indigo-500/20 rounded-2xl flex items-center justify-center mx-auto">
            <UserIcon className="w-7 h-7 text-indigo-300" />
          </div>
          <h2 className="text-xl font-extrabold">Жолоочийн нэвтрэлт</h2>
          <p className="text-xs text-indigo-200">Зар оруулах, захиалга харахын тулд нэвтэрнэ үү</p>
        </div>

        <div className="bg-white dark:bg-zinc-950 rounded-2xl border border-gray-200 dark:border-zinc-800 p-6 space-y-5 shadow-sm">
          {/* Tab */}
          <div className="flex bg-gray-100 dark:bg-zinc-900 rounded-xl p-1 gap-1">
            <button onClick={() => { setAuthMode('LOGIN'); setAuthError(''); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${authMode === 'LOGIN' ? 'bg-white dark:bg-zinc-800 text-indigo-600 shadow-xs' : 'text-gray-500'}`}>
              Нэвтрэх
            </button>
            <button onClick={() => { setAuthMode('REGISTER'); setAuthError(''); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${authMode === 'REGISTER' ? 'bg-white dark:bg-zinc-800 text-indigo-600 shadow-xs' : 'text-gray-500'}`}>
              Бүртгүүлэх
            </button>
          </div>

          {authError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl">{authError}</div>
          )}

          <form onSubmit={authMode === 'LOGIN' ? handleLogin : handleRegister} className="space-y-4">
            {authMode === 'REGISTER' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Нэр</label>
                    <input value={regName} onChange={e => setRegName(e.target.value)} required
                      placeholder="Бат-Эрдэнэ" className="w-full border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs bg-gray-50 dark:bg-zinc-900" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Утас</label>
                    <input value={regPhone} onChange={e => setRegPhone(e.target.value)} required
                      placeholder="9911xxxx" className="w-full border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs bg-gray-50 dark:bg-zinc-900 font-mono" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Машины марк</label>
                    <input value={regCarModel} onChange={e => setRegCarModel(e.target.value)} required
                      placeholder="Toyota Prius 30" className="w-full border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs bg-gray-50 dark:bg-zinc-900" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Улсын дугаар</label>
                    <input value={regCarNumber} onChange={e => setRegCarNumber(e.target.value.toUpperCase())} required
                      placeholder="1234 УБА" className="w-full border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs bg-gray-50 dark:bg-zinc-900 font-mono uppercase" />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-[11px] font-bold text-gray-500 mb-1">И-мэйл</label>
              <input type="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} required
                placeholder="driver@example.com" className="w-full border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs bg-gray-50 dark:bg-zinc-900" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 mb-1">Нууц үг</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} value={authPassword} onChange={e => setAuthPassword(e.target.value)} required
                  placeholder="••••••••" className="w-full border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs bg-gray-50 dark:bg-zinc-900 pr-9" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={authLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-sm py-3 rounded-xl flex items-center justify-center gap-2 transition-all">
              {authLoading ? '...' : authMode === 'LOGIN' ? <><LogIn className="w-4 h-4" /> Нэвтрэх</> : <><UserPlus className="w-4 h-4" /> Бүртгүүлэх</>}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="driver-dashboard">
      {/* Informative Header card */}
      <div className="relative bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-lg overflow-hidden flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative space-y-2">
          <span className="bg-indigo-500/30 text-indigo-300 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider backdrop-blur-md">
            Жолоочийн Үйлчилгээний Кабин
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight">
            Орон нутгийн хамтын аялал зарах
          </h2>
          <p className="text-xs text-gray-300 max-w-md">
            Тав тухтай тээврийн хэрэгслээрээ хот хооронд зорчигч авч зардлаа хуваалцаарай. Даатгалд хамрагдсанаар та найдвартай аялах болно.
          </p>
        </div>

        {/* Verification Status badge */}
        <div className="bg-slate-800/80 border border-indigo-500/30 rounded-xl p-3 flex items-center gap-3 self-stretch sm:self-auto justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 font-bold border border-emerald-500/30">
              <Check className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 block">Албажсан Жолооч</span>
              <span className="text-xs font-bold text-gray-100">Баталгаажсан (Official)</span>
            </div>
          </div>
          <div className="flex flex-col gap-1.5 ml-4">
            <button
              onClick={() => setActiveDriverTab('VERIFICATION')}
              className="text-[10px] text-indigo-400 font-bold underline hover:text-indigo-300"
            >
              Бүртгэл засах
            </button>
            {driverUser && (
              <button
                onClick={() => supabase.auth.signOut()}
                className="text-[10px] text-red-400 font-bold underline hover:text-red-300 flex items-center gap-1"
              >
                <LogOut className="w-3 h-3" /> Гарах
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-150 dark:border-zinc-805 overflow-x-auto whitespace-nowrap">
        <button
          onClick={() => setActiveDriverTab('MY_TRIPS')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeDriverTab === 'MY_TRIPS'
              ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          📂 Миний аялалууд ({driverTrips.length})
        </button>
        <button
          onClick={() => setActiveDriverTab('POST_TRIP')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeDriverTab === 'POST_TRIP'
              ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          ➕ Шинэ аялал зарах
        </button>
        <button
          onClick={() => setActiveDriverTab('MATCHES')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeDriverTab === 'MATCHES'
              ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          ⚡️ Тохирох зорчигч хайх ({passengerRequests.length})
        </button>
        <button
          onClick={() => setActiveDriverTab('DELIVERY_REQUESTS')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeDriverTab === 'DELIVERY_REQUESTS'
              ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          📦 Дайврууд хүлээн авах ({packageDeliveries.filter(d => d.status === 'ACTIVE').length})
        </button>
        <button
          onClick={() => setActiveDriverTab('VERIFICATION')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeDriverTab === 'VERIFICATION'
              ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          💳 Бичиг баримт / Зураг баталгаажуулалт
        </button>
      </div>

      {/* Tab: My Trips with passenger inspection section (Зорчигчийн хэсэг шалгах) */}
      {activeDriverTab === 'MY_TRIPS' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            {driverTrips.length === 0 ? (
              <div className="bg-slate-50 dark:bg-zinc-900/40 rounded-2xl p-10 text-center text-gray-500 border border-dashed border-gray-300 dark:border-zinc-800">
                Та одоогоор аялал зарлаагүй байна. Шинэ аялал үүсгэж орон нутаг руу зардлаа хуваалцаарай.
                <button
                  onClick={() => setActiveDriverTab('POST_TRIP')}
                  className="mt-4 block mx-auto text-xs bg-indigo-500 text-white font-bold px-4 py-2 rounded-lg"
                >
                  Шинэ аялал зарлах
                </button>
              </div>
            ) : (
              driverTrips.map((trip) => {
                const bookers = userBookings.filter(b => b.tripId === trip.id);
                const isSelectedForInspect = selectedTripIdForInspection === trip.id;
                
                return (
                  <div
                    key={trip.id}
                    className="bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-2xl p-5 shadow-xs space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-3.5 border-gray-100 dark:border-zinc-900">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${
                            trip.status === 'ACTIVE' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-150 text-gray-650'
                          }`}>
                            {trip.status === 'ACTIVE' ? 'Идэвхтэй унаа' : 'Дууссан'}
                          </span>
                          {trip.insuranceIncluded && (
                            <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                              🛡️ Даатгалтай аялал
                            </span>
                          )}
                        </div>

                        <h4 className="text-base font-bold text-gray-900 dark:text-white mt-1.5">
                          {trip.departure} ➔ {trip.destination}
                        </h4>
                        <span className="text-xs text-gray-400 block font-mono mt-0.5">
                          🕒 Хөдлөх: {new Date(trip.departureTime).toLocaleDateString('mn-MN')} - {new Date(trip.departureTime).toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-xs text-gray-400 block">Суудал бүрийн үнэ:</span>
                        <span className="text-md font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                          {trip.pricePerSeat.toLocaleString()}₮
                        </span>
                        <p className="text-[10pt] text-emerald-600 font-bold mt-1">
                          Сул суудал: {trip.availableSeats} / {trip.totalSeats}
                        </p>
                      </div>
                    </div>

                    {/* Dashboard brief stats */}
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
                      <div>
                        <span>Ашиглаж буй тээврийн хэрэгсэл: <strong>{trip.carModel} ({trip.carNumber})</strong></span>
                        {trip.carManufacturedYear && trip.carImportedYear && (
                          <span className="block text-[11px] text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">
                            ⚙ Үйлдвэрлэсэн: {trip.carManufacturedYear} он | Орж ирсэн: {trip.carImportedYear} он
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelectedTripIdForInspection(isSelectedForInspect ? null : trip.id)}
                          className="bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400 font-bold px-3 py-1.5 rounded-lg border border-indigo-100 dark:border-indigo-900/40 inline-flex items-center gap-1 hover:bg-indigo-100 transition-all cursor-pointer"
                        >
                          {isSelectedForInspect ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" /> Хаах
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" /> Зорчигчдыг шалгах ({bookers.length})
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => onModifyTripStatus(trip.id, 'COMPLETED')}
                          className="bg-gray-100 hover:bg-gray-200 dark:bg-zinc-850 text-gray-700 dark:text-zinc-300 font-bold px-3 py-1.5 rounded-lg text-xs"
                        >
                          Аялал дуусгах
                        </button>
                      </div>
                    </div>

                    {/* Booked Passengers Inspection Panel (Зөрчигчийн хэсэг шалгах) */}
                    {isSelectedForInspect && (
                      <div className="bg-slate-50 dark:bg-zinc-900/50 p-4 rounded-xl border border-dashed border-slate-200 dark:border-zinc-800 space-y-3 animate-scale" id={`inspection-panel-${trip.id}`}>
                        <h5 className="text-xs font-bold text-gray-700 dark:text-zinc-300 uppercase tracking-wider border-b border-gray-200 pb-1.5">
                          📋 Зорчигчдын бүртгэл ба Төлбөр шалгах
                        </h5>

                        {bookers.length === 0 ? (
                          <div className="text-xs text-gray-400 p-2 text-center italic">
                            Энэ аялалд одоогоор зорчигч захиалга хийгээгүй байна.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {bookers.map((booker, index) => (
                              <div
                                key={booker.id}
                                className="bg-white dark:bg-zinc-950 p-3 rounded-lg border border-gray-150 dark:border-zinc-800 flex flex-wrap justify-between items-center gap-3"
                              >
                                <div>
                                  <span className="text-xs font-bold text-gray-900 dark:text-white block">
                                    {index + 1}. {booker.passengerName}
                                  </span>
                                  <span className="text-[10px] text-gray-400 font-mono">
                                    Дугаар: {booker.passengerPhone}
                                  </span>
                                </div>
                                <div className="text-center">
                                  <span className="text-[10px] text-gray-500 block">Захиалсан суудал</span>
                                  <span className="bg-slate-100 dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 px-2.5 py-0.5 rounded font-bold font-mono text-xs">
                                    {booker.seatsBooked} суудал
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className="text-[10px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded font-bold border border-emerald-150 inline-block">
                                    ✓ Төлсөн: {booker.totalPrice.toLocaleString()}₮
                                  </span>
                                  {booker.insuranceSelected && (
                                    <span className="block text-[9px] text-emerald-500 font-semibold mt-0.5">
                                      🛡️ Даатгалд хамрагдсан
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        
                        <div className="text-[11px] text-indigo-500 flex items-start gap-1">
                          <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                          <span>
                            Зорчигчид төлбөрөө урьдчилан баталгаажуулсан бөгөөд аялал дуусмагц таны данс руу хамтын зардлын шилжүүлэг автоматаар орох болно.
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tab: Post a Trip Ad */}
      {activeDriverTab === 'POST_TRIP' && (
        <form onSubmit={handlePostTrip} className="bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 p-6 rounded-2xl shadow-xs space-y-6 animate-scale">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold text-gray-900 dark:text-white">Шинэ аялал зарлаж, орон нутгийн суудал борлуулах</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1">Хаанаас гарах:</label>
              <select
                value={depAimag}
                onChange={(e) => setDepAimag(e.target.value as AimagType)}
                className="w-full text-xs font-semibold bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-xl p-3 outline-hidden"
              >
                {AIMAGS.map((aimag) => (
                  <option key={aimag.name} value={aimag.name}>
                    {aimag.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1">Хаашаа очих аймаг (21 аймаг):</label>
              <select
                value={destAimag}
                onChange={(e) => setDestAimag(e.target.value as AimagType)}
                className="w-full text-xs font-semibold bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-xl p-3 outline-hidden"
              >
                {AIMAGS.filter(a => a.name !== 'Улаанбаатар').map((aimag) => (
                  <option key={aimag.name} value={aimag.name}>
                    {aimag.name} аймаг
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1">Явах өдөр:</label>
                <input
                  type="date"
                  required
                  value={tripDate}
                  onChange={(e) => setTripDate(e.target.value)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-xl p-2.5 outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1">Цаг:</label>
                <input
                  type="time"
                  required
                  value={tripTime}
                  onChange={(e) => setTripTime(e.target.value)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-xl p-2.5 outline-hidden"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1">Машины марк / Загвар:</label>
              <input
                type="text"
                placeholder="Prius Alpha, Alphard, Lexus 570"
                required
                value={carModel}
                onChange={(e) => setCarModel(e.target.value)}
                className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-xl p-3 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1">Улсын дугаар:</label>
              <input
                type="text"
                placeholder="4567 УББ"
                required
                value={carPlate}
                onChange={(e) => setCarPlate(e.target.value)}
                className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-xl p-3 outline-hidden"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1">Нийт суудлын тоо:</label>
                <select
                  value={totalSeats}
                  onChange={(e) => setTotalSeats(Number(e.target.value))}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-xl p-3 outline-hidden"
                >
                  {[3, 4, 5, 6, 7, 8, 9, 11, 14].map((num) => (
                    <option key={num} value={num}>
                      {num} суудал
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1">Суудлын үнэ (₮):</label>
                <input
                  type="number"
                  required
                  value={tripPrice}
                  onChange={(e) => setTripPrice(Number(e.target.value))}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-xl p-2.5 outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Stops sub-component */}
          <div className="p-4 bg-slate-50 dark:bg-zinc-900/50 rounded-xl space-y-3">
            <label className="block text-xs font-bold text-gray-700 dark:text-zinc-300">Дайран өнгөрөх сумууд, хотууд:</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={stopsInput}
                onChange={(e) => setStopsInput(e.target.value)}
                placeholder="Жишээ: Дархан, Булган сум"
                className="flex-1 text-xs bg-white dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-lg p-2"
              />
              <button
                type="button"
                onClick={handleAddStop}
                className="bg-indigo-500 hover:bg-indigo-600 text-white text-xs px-4 py-2 rounded-lg font-bold"
              >
                Нэмэх
              </button>
              <button
                type="button"
                onClick={clearStops}
                className="bg-red-50 text-red-600 text-xs px-3 py-2 rounded-lg font-bold"
              >
                Цэвэрлэх
              </button>
            </div>
            {stops.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {stops.map((stop, i) => (
                  <span key={i} className="text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 px-2 py-1 rounded">
                    {stop}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1">Зорчигчдод өгөх тэмдэглэл / Анхааруулга:</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-xl p-3 outline-hidden"
              placeholder="Унааны талаар нэмэлт мэдээлэл бичнэ үү..."
            />
          </div>

          {/* Driver identity components required directly during posting */}
          <div className="p-5 bg-indigo-50/20 dark:bg-zinc-900/40 border border-indigo-100 dark:border-zinc-800 rounded-xl space-y-4">
            <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
              <UserIcon className="w-4 h-4 text-indigo-500" /> Жолоочийн албажуулалт ба Зураг оруулах (МАНДАТ)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-zinc-950 p-3 rounded-lg border border-gray-100 dark:border-zinc-900">
                <label className="block text-[11px] font-bold text-gray-600 dark:text-zinc-400 mb-1.5">1. Жолоочийн цээж зураг (Заавал):</label>
                <div className="flex items-center gap-3">
                  <img src={driverSelfieFile} className="w-11 h-11 rounded-full object-cover border-2 border-indigo-500" referrerPolicy="no-referrer" />
                  <div>
                    <label className="cursor-pointer bg-indigo-50 hover:bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300 text-xs font-bold px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5">
                      <Upload className="w-3 h-3" /> Зураг ачаалах
                      <input type="file" accept="image/*" onChange={handleSelfieUpload} className="hidden" />
                    </label>
                    <p className="text-[9px] text-gray-400 mt-0.5">Таны царай тод харагдах зураг</p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-zinc-950 p-3 rounded-lg border border-gray-150 dark:border-zinc-900">
                <label className="block text-[11px] font-bold text-gray-600 dark:text-zinc-400 mb-1.5">2. Автомашины бодит зураг & Он (Заавал):</label>
                <div className="flex items-center gap-3 mb-2">
                  <img src={driverCarFile} className="w-16 h-10 rounded object-cover border border-amber-500" referrerPolicy="no-referrer" />
                  <div>
                    <label className="cursor-pointer bg-indigo-50 hover:bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300 text-xs font-bold px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5">
                      <Upload className="w-3 h-3" /> Машины зураг ачаалах
                      <input type="file" accept="image/*" onChange={handleCarUpload} className="hidden" />
                    </label>
                    <p className="text-[9px] text-gray-400 mt-0.5">Улсын дугаар тод харагдах зураг</p>
                  </div>
                </div>

                {/* Year Selections */}
                <div className="grid grid-cols-2 gap-2 mt-2 pt-1.5 border-t border-gray-100 dark:border-zinc-900">
                  <div>
                    <label className="block text-[9px] font-bold text-gray-500 uppercase">Үйлдвэрлэсэн он:</label>
                    <select
                      value={carManufacturedYear}
                      onChange={(e) => setCarManufacturedYear(Number(e.target.value))}
                      className="w-full text-xs bg-gray-55 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-250 dark:border-zinc-800 rounded-lg p-1.5 mt-0.5"
                    >
                      {Array.from({ length: 37 }, (_, i) => 2026 - i).map((yr) => (
                        <option key={yr} value={yr}>{yr} он</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-gray-500 uppercase">Орж ирсэн он:</label>
                    <select
                      value={carImportedYear}
                      onChange={(e) => setCarImportedYear(Number(e.target.value))}
                      className="w-full text-xs bg-gray-55 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-250 dark:border-zinc-800 rounded-lg p-1.5 mt-0.5"
                    >
                      {Array.from({ length: 27 }, (_, i) => 2026 - i).map((yr) => (
                        <option key={yr} value={yr}>{yr} он</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1">Жолооны туршлага (Жил):</label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max="50"
                    required
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    className="w-full text-xs bg-white dark:bg-zinc-950 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-805 rounded-xl p-3 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                  <span className="absolute right-3 top-3 text-xs text-gray-400 font-bold">жил</span>
                </div>
              </div>

              <div className="flex flex-col justify-center">
                <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1.5">Дайвар ачаа / Илгээмж авах эсэх:</label>
                <div className="flex items-center gap-2 p-1 bg-white dark:bg-zinc-950 rounded-lg border border-gray-150 dark:border-zinc-900">
                  <input
                    type="checkbox"
                    id="accepts-deliveries-chk"
                    checked={acceptsDeliveries}
                    onChange={(e) => setAcceptsDeliveries(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
                  />
                  <label htmlFor="accepts-deliveries-chk" className="text-xs text-gray-700 dark:text-zinc-300 font-bold cursor-pointer flex items-center gap-1">
                    📦 Орон нутгийн дайвар тээш / илгээмж авч явна
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Insurance Agreement Checkbox (making it legal and official) */}
          <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-900/40 rounded-xl flex items-start gap-3">
            <input
              type="checkbox"
              id="driver-insurance-toggle"
              checked={insuranceInclude}
              onChange={(e) => setInsuranceInclude(e.target.checked)}
              className="mt-1 h-4 w-4 text-emerald-600 border-gray-300 dark:border-zinc-800 rounded focus:ring-emerald-500"
            />
            <div>
              <label htmlFor="driver-insurance-toggle" className="font-bold text-sm text-emerald-950 dark:text-emerald-400 cursor-pointer">
                🛡️ Орон нутгийн зам тээврийн түншлэлийн даатгал багтаах
              </label>
              <p className="text-xs text-emerald-800 dark:text-emerald-500 mt-1">
                Үүнийг идэвхжүүлснээр таны унаанд суусан зорчигчид автоматаар зорчигчийн хамгийн дээд даатгалын багцад хамрагдаж, аялал тань албан ёсны статус авна. Энэ нь зорчигчдын сэтгэл ханамжийг нэмэгдүүлж захиалга авах магадлалыг 2 дахин өсгөдөг.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-150">
            <button
              type="button"
              onClick={() => setActiveDriverTab('MY_TRIPS')}
              className="bg-gray-100 dark:bg-zinc-850 text-gray-700 dark:text-zinc-300 px-6 py-2.5 rounded-xl text-xs font-bold"
            >
              Цуцлах
            </button>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow-md cursor-pointer"
            >
              Аялал зарлах
            </button>
          </div>
        </form>
      )}

      {/* Tab: Passenger Requests / Matching (Match section) */}
      {activeDriverTab === 'MATCHES' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-zinc-950 border border-indigo-500/30 p-5 rounded-2xl">
            <h4 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-indigo-500" /> Миний маршруттай тохирох зорчигчид (Match)
            </h4>
            <p className="text-xs text-gray-400 mt-1">
              Дор харагдаж буй зорчигчдын зарууд нь таны одоогийн идэвхтэй маршруттай явах чиглэлийн хувьд 100% замын тохироотой байна. Шаардлагатай бол тэдэн рүү шууд утсаар залгаж унаандаа урих боломжтой.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {passengerRequests.map((req) => (
              <div
                key={req.id}
                className="bg-white dark:bg-zinc-950 border-2 border-indigo-500/20 rounded-xl p-4 flex flex-col justify-between hover:border-indigo-500 transition-all relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 bg-indigo-500 text-white text-[9px] font-bold uppercase py-0.5 px-3 rounded-bl-lg font-mono">
                  100% Match
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <img
                      src={req.passengerAvatar}
                      alt={req.passengerName}
                      className="w-8 h-8 rounded-full object-cover border border-indigo-400"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <span className="text-xs font-bold text-gray-800 dark:text-zinc-200 block leading-tight">{req.passengerName}</span>
                      <span className="text-[9px] text-gray-400">Холбоо барих: Идэвхтэй</span>
                    </div>
                  </div>

                  <div className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5 mb-1.5 bg-indigo-50/50 dark:bg-zinc-900/50 p-1.5 rounded-lg border border-indigo-100/40">
                    <span>{req.departure}</span>
                    <span className="text-gray-400">➔</span>
                    <span className="text-indigo-600 dark:text-indigo-400">{req.destination} аймаг</span>
                  </div>

                  <p className="text-xs text-gray-600 dark:text-zinc-300 italic line-clamp-3 mb-3">
                    &ldquo;{req.description}&rdquo;
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 dark:border-zinc-800 space-y-1 text-[11px] text-gray-500">
                  <div className="flex justify-between">
                    <span>Хэрэгтэй суудал:</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{req.seatsNeeded} суудал</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Төлөх дээд утас:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">{(req.maxPricePerSeat || 0).toLocaleString()}₮</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span>Холбогдох утас:</span>
                    <span className="font-bold text-emerald-600">{req.passengerPhone}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Package Deliveries List for Carry (Matches Senders to active trips of drivers) */}
      {activeDriverTab === 'DELIVERY_REQUESTS' && (
        <div className="space-y-4 animate-fade-in" id="driver-deliveries-dashboard">
          <div className="bg-slate-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-5 rounded-2xl">
            <h4 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              <Package className="w-5 h-5 text-indigo-500" /> Илгээгчдээс тавьсан орон нутгийн дайвар ачааны захиалгууд
            </h4>
            <p className="text-xs text-gray-400 mt-1">
              Очих аймгийн чиглэлээрээ иргэдийн тавьсан дайвар ачааг хүлээн авч, замдаа аван нэмэлт орлого олно уу. Сонгосон дайвар нь таны идэвхтэй унаатай холбогдох болно.
            </p>
          </div>

          {packageDeliveries.filter(d => d.status === 'ACTIVE').length === 0 ? (
            <div className="bg-white dark:bg-zinc-950 p-8 rounded-2xl text-center border border-gray-150 dark:border-zinc-805 text-gray-400 text-sm italic">
              Одоогоор идэвхтэй дайвар ачааны зар тавигдаагүй байна.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {packageDeliveries.filter(d => d.status === 'ACTIVE').map((del) => {
                // Find matching active trips for this driver
                const matchingTrips = driverTrips.filter(t => t.status === 'ACTIVE');

                return (
                  <div
                    key={del.id}
                    className="p-5 bg-white dark:bg-zinc-950 border border-gray-250 dark:border-zinc-800 rounded-2xl shadow-xs hover:shadow-sm transition-all flex flex-col justify-between gap-4 animate-scale"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-gray-100 dark:border-zinc-900 pb-2.5 mb-3">
                        <span className="text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 px-2.5 py-1 rounded-full flex items-center gap-1">
                          📦 {del.packageSize === 'SMALL' ? 'Жижиг' : del.packageSize === 'MEDIUM' ? 'Дунд хэмжээний' : 'Том хэмжээтэй'} ачаа
                        </span>
                        <span className="text-md font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                          {del.targetPrice.toLocaleString()}₮
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white">
                        <span className="text-gray-700 dark:text-zinc-300">{del.departure}</span>
                        <span className="text-indigo-400">➔</span>
                        <span className="text-gray-950 dark:text-white">{del.destination}</span>
                      </div>

                      {del.doorstepDelivery && (
                        <div className="inline-flex items-center gap-1 mt-2 text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-100 dark:bg-amber-950/30 dark:text-amber-400 px-2 py-0.5 rounded">
                          🏠 Очих аймагтаа гэрт хаягаар хүргүүлэх үйлчилгээ багтсан (+10,000₮)
                        </div>
                      )}

                      <div className="mt-3.5 space-y-1 text-xs text-gray-500">
                        <div>
                          <strong>Ачааны тайлбар:</strong> {del.description}
                        </div>
                        <div>
                          <strong>Илгээгч:</strong> {del.senderName} ({del.senderPhone})
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-gray-100 dark:border-zinc-900 space-y-2">
                      {matchingTrips.length === 0 ? (
                        <div className="text-[11px] text-red-500 font-medium">
                          ⚠ Та дайвар тээвэрлэхийн тулд эхлээд "Шинэ аялал зарах" хэсгээр таны очих чиглэл таарах идэвхтэй унааны зар оруулна уу.
                        </div>
                      ) : (
                        <div>
                          <label className="block text-[11px] font-mono text-gray-500 mb-1">Тээвэрлэх өөрийн унааг сонгох:</label>
                          <div className="flex gap-1.5">
                            <select
                              id={`trip-select-${del.id}`}
                              className="flex-1 text-xs bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-805 rounded-lg p-2"
                            >
                              {matchingTrips.map(t => (
                                <option key={t.id} value={t.id}>
                                  {t.departure} ➔ {t.destination} ({new Date(t.departureTime).toLocaleDateString('mn-MN')} {new Date(t.departureTime).toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' })})
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => {
                                const selectEl = document.getElementById(`trip-select-${del.id}`) as HTMLSelectElement;
                                if (selectEl && selectEl.value) {
                                  onAssignDelivery(del.id, selectEl.value);
                                  alert('Уг дайвар ачааг тээвэрлэхээр амжилттай хүлээн авлаа! Тээвэрлэлтийн мэдээллийг зорчигч өөрийн хянах самбараас зураг, байршилтай нь тод харах болно.');
                                }
                              }}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1 shrink-0 cursor-pointer"
                            >
                              <Truck className="w-3.5 h-3.5" /> Авч явах
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Senders with Assigned status associated to driver trips */}
          <div className="pt-6 border-t border-gray-200 dark:border-zinc-800">
            <h4 className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-3 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Таны одоо тээвэрлэж буй дайвар ачаанууд ({packageDeliveries.filter(d => d.status === 'ASSIGNED' && driverTrips.some(t => t.id === d.tripId)).length})
            </h4>
            {packageDeliveries.filter(d => d.status === 'ASSIGNED' && driverTrips.some(t => t.id === d.tripId)).length === 0 ? (
              <p className="text-xs text-gray-400 italic">Одоогоор таны хүлээн авсан хамтын дайвар байхгүй байна.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {packageDeliveries.filter(d => d.status === 'ASSIGNED' && driverTrips.some(t => t.id === d.tripId)).map((del) => {
                  const associatedTrip = driverTrips.find(t => t.id === del.tripId);
                  return (
                    <div
                      key={del.id}
                      className="p-4 bg-emerald-50/20 dark:bg-zinc-900/45 border border-emerald-500/20 rounded-xl space-y-2 flex flex-col justify-between animate-scale"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Дайвар тээвэрлэлт идэвхтэй байна
                          </span>
                          <span className="text-xs bg-emerald-150 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-bold px-2.5 py-0.5 rounded font-mono">
                            +{del.targetPrice.toLocaleString()}₮
                          </span>
                        </div>
                        <p className="text-xs text-gray-700 dark:text-zinc-200 font-bold mt-1">
                          {del.departure} ➔ {del.destination} • {del.packageSize === 'SMALL' ? 'Жижиг' : del.packageSize === 'MEDIUM' ? 'Дунд хэмжээний' : 'Том хэмжээтэй'} ачаа
                        </p>
                        <p className="text-[11px] text-gray-500 mt-1">
                          <strong>Унах унаа:</strong> {associatedTrip?.carModel} ({associatedTrip?.carNumber})
                        </p>
                        <p className="text-[11px] text-gray-500 font-mono">
                          <strong>Илгээгч Утас:</strong> {del.senderPhone} | {del.senderName}
                        </p>
                        {del.doorstepDelivery && (
                          <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/20 py-0.5 px-2 rounded mt-1.5 inline-block">
                            🏠 Очих хотод хаягаар хүргэж өгөх үйлчилгээ багтсан
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Verification Documents & Uploads */}
      {activeDriverTab === 'VERIFICATION' && (
        <div className="bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 p-6 rounded-2xl shadow-xs space-y-6 animate-scale">
          <div className="space-y-1.5">
            <h3 className="font-bold text-base text-gray-900 dark:text-white">Бичиг баримт ба зураг баталгаажуулах хэсэг</h3>
            <p className="text-xs text-gray-400">Албан ёсны статустай, даатгалтай жолооч болохын тулд доорх мэдээллээ гүйцэд оруулан баталгаажуулна уу.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Selfie photo uploading */}
            <div className="p-4 bg-slate-50 dark:bg-zinc-900 rounded-xl space-y-3 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-gray-700 dark:text-zinc-300 uppercase shrink-0">1. Жолоочийн цээж зураг (Selfie)</h4>
                <p className="text-[11px] text-gray-400 mt-1">Зорчигчдод таны царай тод харагдах, албан ёсны зургийг байршуулна уу.</p>
                
                <div className="mt-4 flex items-center gap-4">
                  <img
                    src={driverSelfieFile}
                    alt="Selfie Preview"
                    className="w-20 h-20 rounded-full object-cover border-2 border-indigo-500 shadow-sm shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <label className="cursor-pointer bg-indigo-600 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg inline-flex items-center gap-1.5">
                      <Upload className="w-4 h-4" /> Шинэ зураг ачаалах
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleSelfieUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[9px] text-gray-400 mt-1.5">Дэмжих хэмжээ: PNG, JPG (Макс 4MB)</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Automobile photo uploading */}
            <div className="p-4 bg-slate-50 dark:bg-zinc-900 rounded-xl space-y-3 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-gray-700 dark:text-zinc-300 uppercase shrink-0">2. Автомашины бодит зураг</h4>
                <p className="text-[11px] text-gray-400 mt-1">Таны унах Prius, Alphard гэх мэт тээврийн хэрэгслийн зургийг байршуулна.</p>
                
                <div className="mt-4 flex items-center gap-4">
                  <img
                    src={driverCarFile}
                    alt="Car Preview"
                    className="w-24 h-16 rounded object-cover border border-gray-300 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <label className="cursor-pointer bg-indigo-600 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg inline-flex items-center gap-1.5">
                      <Upload className="w-4 h-4" /> Машины зураг ачаалах
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCarUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[9px] text-gray-400 mt-1.5">Дэмжих хэмжээ: PNG, JPG (Цэвэр зураг)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Licenses information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-zinc-400 mb-1">Жолооны үнэмлэхийн дугаар:</label>
              <input
                type="text"
                value={driverLicenseNumber}
                onChange={(e) => setDriverLicenseNumber(e.target.value)}
                className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-xl p-3 outline-hidden"
              />
            </div>
            
            <div className="flex items-end">
              <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 p-3 rounded-xl flex items-center gap-2.5 w-full">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="text-xs text-emerald-800 dark:text-emerald-400 font-semibold">
                  Тээврийн хэрэгслийн оношлогоо, Жолооны эрх БҮРЭН багтааж шалгагдлаа. (Official)
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-150">
            <button
              type="button"
              onClick={() => {
                alert('Таны баримтын өөрчлөлтүүд амжилттай хадгалагдлаа. Орон нутгийн тээврийн сувагт шууд шинэчлэгдэнэ.');
                setActiveDriverTab('MY_TRIPS');
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-6 py-2.5 rounded-lg"
            >
              Мэдээллийг шинэчлэх
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
