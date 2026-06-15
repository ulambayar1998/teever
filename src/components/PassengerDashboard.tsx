import React, { useState } from 'react';
import { Trip, PassengerRequest, Booking, AimagType, PackageDelivery } from '../types';
import { AIMAGS } from '../data/mockData';
import { Search, MapPin, Calendar, Users, SlidersHorizontal, PlusCircle, ShieldAlert, BadgeCheck, FileText, Sparkles, Filter, Info, ShieldCheck, Car, Package, Truck, ChevronDown, X } from 'lucide-react';

interface PassengerDashboardProps {
  trips: Trip[];
  passengerRequests: PassengerRequest[];
  userBookings: Booking[];
  packageDeliveries: PackageDelivery[];
  onOpenTrip: (trip: Trip) => void;
  onAddRequest: (req: Omit<PassengerRequest, 'id' | 'passengerAvatar' | 'passengerName' | 'createdAt'>) => void;
  onAddDelivery: (del: Omit<PackageDelivery, 'id' | 'senderAvatar' | 'senderName' | 'createdAt' | 'status'>) => void;
  onAddTrip: (trip: Omit<Trip, 'id' | 'driverId' | 'driverName' | 'driverPhone' | 'driverAvatar' | 'availableSeats' | 'passengerIds' | 'status'>) => void;
  onCheckInBooking: (bookingId: string) => void;
}

export default function PassengerDashboard({
  trips,
  passengerRequests,
  userBookings,
  packageDeliveries,
  onOpenTrip,
  onAddRequest,
  onAddDelivery,
  onAddTrip,
  onCheckInBooking,
}: PassengerDashboardProps) {
  // Search state filters
  const [searchDeparture, setSearchDeparture] = useState<AimagType | ''>('Улаанбаатар');
  const [searchDestination, setSearchDestination] = useState<AimagType | ''>('');
  const [searchDate, setSearchDate] = useState('');
  const [filterInsurance, setFilterInsurance] = useState(false);
  const [filterMaxPrice, setFilterMaxPrice] = useState<number>(100000);

  // Form state for posting a passenger request
  const [showPostForm, setShowPostForm] = useState(false);
  const [reqDeparture, setReqDeparture] = useState<AimagType>('Улаанбаатар');
  const [reqDestination, setReqDestination] = useState<AimagType>('Хөвсгөл');
  const [reqDate, setReqDate] = useState('2026-06-12');
  const [reqSeats, setReqSeats] = useState(2);
  const [reqPrice, setReqPrice] = useState(50000);
  const [reqPhone, setReqPhone] = useState('88009988');
  const [reqDesc, setReqDesc] = useState('');
  const [reqDropoffAddress, setReqDropoffAddress] = useState('');
  const [reqReturnAddress, setReqReturnAddress] = useState('');

  // Form state for Package Delivery
  const [showDelPostForm, setShowDelPostForm] = useState(false);
  const [delDeparture, setDelDeparture] = useState<AimagType>('Улаанбаатар');
  const [delDestination, setDelDestination] = useState<AimagType>('Орхон');
  const [delSize, setDelSize] = useState<'SMALL' | 'MEDIUM' | 'LARGE'>('MEDIUM');
  const [delDoorstep, setDelDoorstep] = useState(true);
  const [delPrice, setDelPrice] = useState(15000);
  const [delPhone, setDelPhone] = useState('88009988');
  const [delDesc, setDelDesc] = useState('');
  const [delReceiverName, setDelReceiverName] = useState('');
  const [delReceiverPhone, setDelReceiverPhone] = useState('');
  const [delReturnAddress, setDelReturnAddress] = useState('');

  // Disputes & Grievances local state
  const [complaints, setComplaints] = useState<Array<{ id: string; driverName: string; plateNumber: string; reason: string; status: string; date: string }>>([
    { id: 'c-1', driverName: 'Б. Төмөрхуяг', plateNumber: '8812 УБҮ', reason: 'Хэт хурдтай давхиж аюултай нөхцөл байдал үүсгэсэн', status: 'Торгууль оногдуулж, эрхийг 30 хоног түдгэлзүүлсэн', date: '2026-06-05' },
    { id: 'c-2', driverName: 'С. Бат-Эрдэнэ', plateNumber: '3490 ТӨА', reason: 'Бүхээг дотор тамхи татсан, сануулга үл тоомсорлосон', status: 'Системээс сануулга өгч, чансааг 0.5 оноогоор бууруулсан', date: '2026-06-07' }
  ]);
  const [newComplaintDriver, setNewComplaintDriver] = useState('');
  const [newComplaintPlate, setNewComplaintPlate] = useState('');
  const [newComplaintReason, setNewComplaintReason] = useState('');

  // active internal tab: 'FIND_TRIP' | 'PASSENGER_REQUESTS' | 'DAIVAR_DELIVERY' | 'MY_BOOKINGS'
  const [activeSubTab, setActiveSubTab] = useState<'FIND_TRIP' | 'PASSENGER_REQUESTS' | 'DAIVAR_DELIVERY' | 'MY_BOOKINGS'>('FIND_TRIP');

  // ── Quick Post (FB-style) ──────────────────────────────────
  const [quickPost, setQuickPost] = useState<null | 'DRIVER' | 'PASSENGER' | 'DELIVERY'>(null);

  // Driver quick post form
  const [qpDepAimag, setQpDepAimag] = useState<AimagType>('Улаанбаатар');
  const [qpDestAimag, setQpDestAimag] = useState<AimagType>('Орхон');
  const [qpDate, setQpDate] = useState('2026-06-12');
  const [qpTime, setQpTime] = useState('08:00');
  const [qpPrice, setQpPrice] = useState(30000);
  const [qpSeats, setQpSeats] = useState(4);
  const [qpCarModel, setQpCarModel] = useState('');
  const [qpCarPlate, setQpCarPlate] = useState('');
  const [qpPhone, setQpPhone] = useState('');
  const [qpInsurance, setQpInsurance] = useState(true);
  const [qpDesc, setQpDesc] = useState('');

  const handleQuickDriverPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qpCarModel.trim() || !qpCarPlate.trim() || !qpPhone.trim()) {
      alert('Машины мэдээлэл болон утсаа бөглөнө үү!');
      return;
    }
    onAddTrip({
      departure: qpDepAimag,
      destination: qpDestAimag,
      departureTime: `${qpDate}T${qpTime}`,
      pricePerSeat: qpPrice,
      totalSeats: qpSeats,
      carModel: qpCarModel,
      carNumber: qpCarPlate,
      carPhoto: '',
      driverPhone: qpPhone,
      description: qpDesc,
      insuranceIncluded: qpInsurance,
      stops: [],
      acceptsDeliveries: true,
    } as Parameters<typeof onAddTrip>[0]);
    setQuickPost(null);
    setQpCarModel(''); setQpCarPlate(''); setQpPhone(''); setQpDesc('');
    alert('Таны жолоочийн зар амжилттай нийтлэгдлээ!');
  };

  // Filter trips based on inputs
  const filteredTrips = trips.filter((trip) => {
    if (searchDeparture && trip.departure !== searchDeparture) return false;
    if (searchDestination && trip.destination !== searchDestination) return false;
    if (searchDate && !trip.departureTime.startsWith(searchDate)) return false;
    if (filterInsurance && !trip.insuranceIncluded) return false;
    if (trip.pricePerSeat > filterMaxPrice) return false;
    return trip.status === 'ACTIVE' && trip.availableSeats > 0;
  });

  const handlePostRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqPhone.trim() || !reqDesc.trim()) {
      alert('Шаардлагатай мэдээллүүдийг бүрэн бөглөнө үү!');
      return;
    }
    onAddRequest({
      departure: reqDeparture,
      destination: reqDestination,
      preferredDate: reqDate,
      seatsNeeded: reqSeats,
      maxPricePerSeat: reqPrice,
      description: reqDesc,
      passengerPhone: reqPhone,
      dropoffAddress: reqDropoffAddress,
      returnAddress: reqReturnAddress,
    });
    setShowPostForm(false);
    setQuickPost(null);
    setReqDropoffAddress('');
    setReqReturnAddress('');
    setActiveSubTab('PASSENGER_REQUESTS');
    alert('Таны зорчих захиалга амжилтай оруулагдлаа! Зорчигч та заавал бүртгүүлж цаг алдах шаардлагагүй тул жолооч нар стандартын дагуу тантай утсаар шууд холбогдож аяллаа тохирно.');
  };

  const handleDelRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!delPhone.trim() || !delDesc.trim()) {
      alert('Шаардлагатай мэдээллүүдийг бүрэн бөглөнө үү!');
      return;
    }
    onAddDelivery({
      departure: delDeparture,
      destination: delDestination,
      packageSize: delSize,
      doorstepDelivery: delDoorstep,
      targetPrice: delPrice,
      description: delDesc,
      senderPhone: delPhone,
      receiverName: delReceiverName,
      receiverPhone: delReceiverPhone,
      returnAddress: delReturnAddress,
    });
    setShowDelPostForm(false);
    setQuickPost(null);
    setDelReceiverName('');
    setDelReceiverPhone('');
    setDelReturnAddress('');
    alert('Таны дайвар хүргүүлэх захиалга ("Буух эзэн ба Буцах хаягтай") амжилттай байршлаа! Орон нутгийн баталгаат унаанууд санал тавих болно.');
  };

  const handleAddComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComplaintDriver.trim() || !newComplaintReason.trim()) {
      alert('Шаардлагатай гомдлын мэдээллийг бүрэн бөглөнө үү!');
      return;
    }
    const complaintObj = {
      id: `complaint-${Date.now()}`,
      driverName: newComplaintDriver,
      plateNumber: newComplaintPlate || 'Тодорхойгүй',
      reason: newComplaintReason,
      status: 'Амжилттай бүртгэгдсэн - Хяналтын шатанд',
      date: new Date().toISOString().split('T')[0]
    };
    setComplaints([complaintObj, ...complaints]);
    setNewComplaintDriver('');
    setNewComplaintPlate('');
    setNewComplaintReason('');
    alert('Таны гомдол амжилттай бүртгэгдэж, манай чанарын хяналтын багт хүргэгдлээ. Жолоочийн чансааг түр түдгэлзүүлэн, шуурхай шалгах болно.');
  };

  const getTripLogoColor = (index: number) => {
    const colors = ['bg-emerald-50 text-emerald-600', 'bg-blue-50 text-blue-600', 'bg-purple-50 text-purple-600', 'bg-amber-50 text-amber-600'];
    return colors[index % colors.length];
  };

  const activeTrips = trips.filter((t) => t.status === 'ACTIVE' && t.availableSeats > 0);
  const tickerItems = activeTrips.length > 0 ? [...activeTrips, ...activeTrips] : [];
  const tickerDuration = Math.max(activeTrips.length * 6, 20);

  return (
    <div className="space-y-6" id="passenger-dashboard">

      {/* ── Facebook-style Quick Post Card ── */}
      <div className="bg-white dark:bg-zinc-950 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm overflow-hidden">
        {/* Collapsed trigger row */}
        {!quickPost && (
          <div className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/40 rounded-full flex items-center justify-center text-xl shrink-0">
                🙋
              </div>
              <button
                onClick={() => setQuickPost('PASSENGER')}
                className="flex-1 text-left bg-gray-100 dark:bg-zinc-900 hover:bg-gray-200 dark:hover:bg-zinc-800 rounded-full px-4 py-2.5 text-sm text-gray-400 dark:text-zinc-500 transition-colors cursor-text"
              >
                Та зар оруулах уу? Жолооч эсвэл зорчигч...
              </button>
            </div>
            <div className="flex gap-2 pt-2 border-t border-gray-100 dark:border-zinc-900">
              <button
                onClick={() => setQuickPost('DRIVER')}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors"
              >
                <Car className="w-4 h-4" /> Жолоочийн зар
              </button>
              <div className="w-px bg-gray-100 dark:bg-zinc-800" />
              <button
                onClick={() => setQuickPost('PASSENGER')}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
              >
                <Users className="w-4 h-4" /> Зорчигч зар
              </button>
              <div className="w-px bg-gray-100 dark:bg-zinc-800" />
              <button
                onClick={() => setQuickPost('DELIVERY')}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors"
              >
                <Package className="w-4 h-4" /> Дайвар
              </button>
            </div>
          </div>
        )}

        {/* ── Driver trip form ── */}
        {quickPost === 'DRIVER' && (
          <form onSubmit={handleQuickDriverPost} className="p-5 space-y-4 animate-scale">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-indigo-700 dark:text-indigo-400 flex items-center gap-2">
                <Car className="w-4 h-4" /> Жолоочийн аялалын зар
              </span>
              <button type="button" onClick={() => setQuickPost(null)} className="text-gray-400 hover:text-gray-700"><X className="w-4 h-4" /></button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Хаанаас</label>
                <select value={qpDepAimag} onChange={e => setQpDepAimag(e.target.value as AimagType)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2">
                  {AIMAGS.map(a => <option key={a.name} value={a.name}>{a.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Хаашаа</label>
                <select value={qpDestAimag} onChange={e => setQpDestAimag(e.target.value as AimagType)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2">
                  {AIMAGS.map(a => <option key={a.name} value={a.name}>{a.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Огноо</label>
                <input type="date" value={qpDate} onChange={e => setQpDate(e.target.value)} required
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Цаг</label>
                <input type="time" value={qpTime} onChange={e => setQpTime(e.target.value)} required
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2" />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Үнэ/суудал (₮)</label>
                <input type="number" value={qpPrice} onChange={e => setQpPrice(Number(e.target.value))} step={1000} min={1000}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2 font-mono" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Суудлын тоо</label>
                <select value={qpSeats} onChange={e => setQpSeats(Number(e.target.value))}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2">
                  {[2,3,4,5,6,7].map(n => <option key={n} value={n}>{n} суудал</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Машины марк</label>
                <input type="text" placeholder="Prius 30, Alphard..." required value={qpCarModel} onChange={e => setQpCarModel(e.target.value)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Улсын дугаар</label>
                <input type="text" placeholder="1234 УБА" required value={qpCarPlate} onChange={e => setQpCarPlate(e.target.value.toUpperCase())}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2 font-mono uppercase" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Холбоо барих утас</label>
                <input type="tel" placeholder="9911xxxx" required value={qpPhone} onChange={e => setQpPhone(e.target.value)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2 font-mono" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Тайлбар (заавал биш)</label>
                <input type="text" placeholder="Жишээ: Ачаа багатай, цагтаа явна..." value={qpDesc} onChange={e => setQpDesc(e.target.value)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2" />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input type="checkbox" checked={qpInsurance} onChange={e => setQpInsurance(e.target.checked)} className="rounded text-indigo-500" />
                <span className="text-gray-600 dark:text-zinc-400 font-medium">🛡️ Даатгалтай</span>
              </label>
              <div className="flex gap-2">
                <button type="button" onClick={() => setQuickPost(null)}
                  className="px-4 py-2 text-xs font-bold bg-gray-100 dark:bg-zinc-800 text-gray-600 rounded-xl hover:bg-gray-200">Цуцлах</button>
                <button type="submit"
                  className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl">Зар нийтлэх</button>
              </div>
            </div>
          </form>
        )}

        {/* ── Passenger request form ── */}
        {quickPost === 'PASSENGER' && (
          <form onSubmit={handlePostRequestSubmit} className="p-5 space-y-4 animate-scale">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                <Users className="w-4 h-4" /> Зорчигчийн зар
              </span>
              <button type="button" onClick={() => setQuickPost(null)} className="text-gray-400 hover:text-gray-700"><X className="w-4 h-4" /></button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Хаанаас</label>
                <select value={reqDeparture} onChange={e => setReqDeparture(e.target.value as AimagType)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2">
                  {AIMAGS.map(a => <option key={a.name} value={a.name}>{a.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Хаашаа</label>
                <select value={reqDestination} onChange={e => setReqDestination(e.target.value as AimagType)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2">
                  {AIMAGS.filter(a => a.name !== 'Улаанбаатар').map(a => <option key={a.name} value={a.name}>{a.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Явах огноо</label>
                <input type="date" required value={reqDate} onChange={e => setReqDate(e.target.value)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2" />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Суудлын тоо</label>
                <select value={reqSeats} onChange={e => setReqSeats(Number(e.target.value))}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2">
                  {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} суудал</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Дээд үнэ/суудал (₮)</label>
                <input type="number" required value={reqPrice} onChange={e => setReqPrice(Number(e.target.value))}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2 font-mono" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Утас</label>
                <input type="tel" required placeholder="9911xxxx" value={reqPhone} onChange={e => setReqPhone(e.target.value)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2 font-mono" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 mb-1">Тайлбар, хэрэгцээ</label>
              <textarea required rows={2} placeholder="Жишээ: Приус авна, жижиг ачаатай..."
                value={reqDesc} onChange={e => setReqDesc(e.target.value)}
                className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2 resize-none" />
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setQuickPost(null)}
                className="px-4 py-2 text-xs font-bold bg-gray-100 dark:bg-zinc-800 text-gray-600 rounded-xl hover:bg-gray-200">Цуцлах</button>
              <button type="submit"
                className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl">Зар нийтлэх</button>
            </div>
          </form>
        )}

        {/* ── Delivery form ── */}
        {quickPost === 'DELIVERY' && (
          <form onSubmit={handleDelRequestSubmit} className="p-5 space-y-4 animate-scale">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-amber-700 dark:text-amber-400 flex items-center gap-2">
                <Package className="w-4 h-4" /> Дайвар ачаа явуулах зар
              </span>
              <button type="button" onClick={() => setQuickPost(null)} className="text-gray-400 hover:text-gray-700"><X className="w-4 h-4" /></button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Хаанаас</label>
                <select value={delDeparture} onChange={e => setDelDeparture(e.target.value as AimagType)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2">
                  {AIMAGS.map(a => <option key={a.name} value={a.name}>{a.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Хаашаа</label>
                <select value={delDestination} onChange={e => setDelDestination(e.target.value as AimagType)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2">
                  {AIMAGS.map(a => <option key={a.name} value={a.name}>{a.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Ачааны хэмжээ</label>
                <select value={delSize} onChange={e => setDelSize(e.target.value as typeof delSize)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2">
                  <option value="SMALL">🎒 Жижиг</option>
                  <option value="MEDIUM">📦 Дундаж</option>
                  <option value="LARGE">🧳 Том</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Үнэ санал (₮)</label>
                <input type="number" value={delPrice} onChange={e => setDelPrice(Number(e.target.value))} step={1000}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2 font-mono" />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Илгээгчийн утас</label>
                <input type="tel" required placeholder="8800xxxx" value={delPhone} onChange={e => setDelPhone(e.target.value)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2 font-mono" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Хүлээн авагчийн нэр</label>
                <input type="text" placeholder="П. Болд" value={delReceiverName} onChange={e => setDelReceiverName(e.target.value)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">Хүлээн авагчийн утас</label>
                <input type="tel" placeholder="9911xxxx" value={delReceiverPhone} onChange={e => setDelReceiverPhone(e.target.value)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2 font-mono" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 mb-1">Ачааны тайлбар</label>
              <input type="text" required placeholder="Жишээ: Жижиг хайрцаг, хагарахгүй савтай..." value={delDesc} onChange={e => setDelDesc(e.target.value)}
                className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2" />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-red-500 mb-1">🔄 Буцаах хаяг (хүргэгдээгүй тохиолдолд)</label>
              <input type="text" required placeholder="УБ хот, Баянгол, 3-р хороолол, 10-р байр..." value={delReturnAddress} onChange={e => setDelReturnAddress(e.target.value)}
                className="w-full text-xs bg-gray-50 dark:bg-zinc-900 border border-red-200 dark:border-zinc-800 rounded-lg p-2" />
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setQuickPost(null)}
                className="px-4 py-2 text-xs font-bold bg-gray-100 dark:bg-zinc-800 text-gray-600 rounded-xl hover:bg-gray-200">Цуцлах</button>
              <button type="submit"
                className="px-5 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white rounded-xl">Дайвар зарлах</button>
            </div>
          </form>
        )}
      </div>

      {/* Live Driver Trips Ticker */}
      {activeTrips.length > 0 && (
        <div className="relative overflow-hidden bg-emerald-950 rounded-2xl py-3 border border-emerald-900 shadow-sm select-none">
          <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-emerald-950 to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-emerald-950 to-transparent z-10 pointer-events-none" />

          <div
            className="flex gap-3 animate-ticker whitespace-nowrap pl-20"
            style={{ animationDuration: `${tickerDuration}s` }}
          >
            {tickerItems.map((trip, idx) => (
              <div
                key={`${trip.id}-${idx}`}
                className="inline-flex items-center gap-2 bg-emerald-900/60 border border-emerald-700/40 rounded-xl px-3.5 py-2 shrink-0 cursor-pointer hover:bg-emerald-800/60 transition-colors"
                onClick={() => setActiveSubTab('FIND_TRIP')}
              >
                <span className="text-[11px] font-black text-white tracking-wide">{trip.departure}</span>
                <span className="text-emerald-400 text-xs">➔</span>
                <span className="text-[11px] font-black text-emerald-300 tracking-wide">{trip.destination}</span>
                <span className="text-[10px] text-emerald-500 font-mono font-bold ml-1">{trip.pricePerSeat.toLocaleString()}₮</span>
                <span className="text-[9px] text-emerald-600 font-semibold">· {trip.availableSeats} суудал · {new Date(trip.departureTime).toLocaleDateString('mn-MN')}</span>
                <img
                  src={trip.driverAvatar}
                  alt={trip.driverName}
                  className="w-5 h-5 rounded-full object-cover border border-emerald-600 ml-0.5"
                  referrerPolicy="no-referrer"
                />
                <span className="text-[10px] text-emerald-400 font-semibold">{trip.driverName}</span>
              </div>
            ))}
          </div>

          <div className="absolute left-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
            <span className="bg-emerald-500 text-white text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider">🔴 Live</span>
          </div>
        </div>
      )}

      {/* Banner */}
      <div className="relative bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="relative max-w-xl space-y-3">
          <span className="bg-white/20 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider backdrop-blur-md">
            🇲🇳 Монгол Улсын 21 аймаг руу хамтын аялал
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Амар тайван, албан ёсны даатгалтай зорчъё
          </h2>
          <p className="text-sm text-emerald-50/95 leading-relaxed">
            Нэг чиглэлд явах жолоочтой зардлаа хуваалцан, албан ёсны аяллын болон эрүүл мэндийн даатгалтайгаар тав тухтай аялаарай.
          </p>
        </div>
      </div>

      {/* Passenger Instant Booking Notice (No Signup Required) */}
      <div className="bg-gradient-to-r from-teal-500/5 via-emerald-550/10 to-teal-500/5 border border-emerald-500/20 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-xs">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <h3 className="text-sm font-extrabold text-emerald-950 dark:text-emerald-450 uppercase tracking-wide">
              🔓 Зорчигчдод Бүртгүүлэх Шаардлагагүй (Шууд Захиална)
            </h3>
          </div>
          <p className="text-xs text-slate-650 dark:text-zinc-400 max-w-3xl leading-relaxed">
            Зорчигчид системд заавал нэвтрэх, буртгүүлэх шаардлагагүй. Та хүссэн чиглэлээ сонгоод, <strong>Утасны дугаар, Буух эзэн / Очих цэгийн дэлгэрэнгүй хаяг, Буцах хаягаа</strong> үлдээхэд л суудал тань шууд хадгалагдана. Хэрэглэгчийн аюулгүй байдлыг хангахын тулд <strong>зөвхөн жолооч нар</strong> үнэмлэх, тээврийн хэрэгслийн зураг болон холбогдох стандартуудаар баталгаажсан байдаг.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-xs shrink-0 self-start md:self-auto uppercase tracking-wider">
          🛡️ Стандартаар хамгаалагдсан
        </div>
      </div>

      {/* Sub Navigation Tabs */}
      <div className="flex border-b border-gray-150 dark:border-zinc-800 overflow-x-auto whitespace-nowrap" id="subtabs">
        <button
          onClick={() => setActiveSubTab('FIND_TRIP')}
          className={`px-5 py-3.5 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeSubTab === 'FIND_TRIP'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          🚗 Унаа / Жолооч хайх
        </button>
        <button
          onClick={() => setActiveSubTab('PASSENGER_REQUESTS')}
          className={`px-5 py-3.5 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeSubTab === 'PASSENGER_REQUESTS'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          🙋‍♂️ Зорчигчдын зарууд ({passengerRequests.length})
        </button>
        <button
          onClick={() => setActiveSubTab('DAIVAR_DELIVERY')}
          className={`px-5 py-3.5 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeSubTab === 'DAIVAR_DELIVERY'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          📦 Дайвар хүргэлт ({packageDeliveries.length})
        </button>
        <button
          onClick={() => setActiveSubTab('MY_BOOKINGS')}
          className={`px-5 py-3.5 text-sm font-bold border-b-2 transition-all cursor-pointer relative ${
            activeSubTab === 'MY_BOOKINGS'
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          📋 Миний захиалгууд
          {userBookings.length > 0 && (
            <span className="ml-1.5 bg-emerald-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
              {userBookings.length}
            </span>
          )}
        </button>
      </div>

      {/* Sub Tab: Find Trip View */}
      {activeSubTab === 'FIND_TRIP' && (
        <div className="space-y-6">
          {/* Main search filtering panel */}
          <div className="bg-white dark:bg-zinc-950 rounded-2xl border border-gray-100 dark:border-zinc-800 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-800 dark:text-zinc-200 flex items-center gap-1.5">
              <Filter className="w-4 h-4 text-emerald-500" /> Шүүлтүүр хийх
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Departure */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-zinc-400 mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> Хаанаас ходов:
                </label>
                <select
                  value={searchDeparture}
                  onChange={(e) => setSearchDeparture(e.target.value as AimagType)}
                  className="w-full text-xs font-semibold bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-xl p-3 outline-hidden focus:border-emerald-500"
                >
                  <option value="">-- Хаанаас ч хамаагүй --</option>
                  {AIMAGS.map((aimag) => (
                    <option key={aimag.name} value={aimag.name}>
                      {aimag.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Destination */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-zinc-400 mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-500" /> Хаашаа очих аймаг:
                </label>
                <select
                  value={searchDestination}
                  onChange={(e) => setSearchDestination(e.target.value as AimagType)}
                  className="w-full text-xs font-semibold bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-xl p-3 outline-hidden focus:border-emerald-500"
                >
                  <option value="">-- Бүх 21 аймаг / Чиглэл --</option>
                  {AIMAGS.filter(a => a.name !== 'Улаанбаатар').map((aimag) => (
                    <option key={aimag.name} value={aimag.name}>
                      {aimag.name} аймаг
                    </option>
                  ))}
                </select>
              </div>

              {/* Departure Date */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-zinc-400 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" /> Огноо:
                </label>
                <input
                  type="date"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-xl p-2.5 outline-hidden focus:border-emerald-500"
                />
              </div>

              {/* Max budget */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-zinc-400 mb-1 flex items-center justify-between">
                  <span>Төлбөрийн дээд хязгаар:</span>
                  <span className="text-emerald-500 font-mono font-bold">{(filterMaxPrice).toLocaleString()}₮</span>
                </label>
                <input
                  type="range"
                  min="10000"
                  max="120000"
                  step="5000"
                  value={filterMaxPrice}
                  onChange={(e) => setFilterMaxPrice(Number(e.target.value))}
                  className="w-full h-1.5 bg-emerald-150 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>

            {/* Insurance Checkbox badge toggle inside search */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100 dark:border-zinc-900">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="insurance-filter"
                  checked={filterInsurance}
                  onChange={(e) => setFilterInsurance(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 border-gray-300 dark:border-zinc-800 rounded focus:ring-emerald-500"
                />
                <label htmlFor="insurance-filter" className="text-xs font-semibold text-gray-600 dark:text-zinc-400 flex items-center gap-1 cursor-pointer">
                  🛡️ Зөвхөн албан ёсны даатгалтай унаа харах
                </label>
              </div>

              {(searchDeparture || searchDestination || searchDate || filterInsurance) && (
                <button
                  onClick={() => {
                    setSearchDeparture('Улаанбаатар');
                    setSearchDestination('');
                    setSearchDate('');
                    setFilterInsurance(false);
                    setFilterMaxPrice(100000);
                  }}
                  className="text-xs font-bold text-red-500 hover:text-red-600"
                >
                  Шүүлтүүр устгах
                </button>
              )}
            </div>
          </div>

          {/* TWO COLUMN STANDARDS-CENTER & COMPLAINTS FORUM */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* COLUMN 1: Driver peer-to-peer competition and standards leaderboard (7 cols) */}
            <div className="lg:col-span-7 bg-white dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-3xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-gray-150 dark:border-zinc-900 pb-3">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-extrabold text-gray-900 dark:text-white flex items-center gap-1.5 uppercase tracking-wide">
                    🏆 Жолоочдын Стандартын Өрсөлдөөний Төв
                  </h3>
                  <p className="text-[11px] text-gray-500">Жолооч нар насжилт багатай машин, арвин туршлага, аюулгүй стандартуудаараа шудрагаар өрсөлдөнө.</p>
                </div>
                <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 font-bold px-2 py-1 rounded-lg">
                  Бүртгэлтэй: 54 Жолооч
                </span>
              </div>

              {/* Competitive standard highlights */}
              <div className="bg-gradient-to-r from-emerald-500/5 to-teal-500/10 p-3.5 rounded-2xl border border-emerald-500/10 text-xs text-emerald-850 dark:text-emerald-400 space-y-1">
                <p className="font-bold flex items-center gap-1">🎖️ Стандартын Өрсөлдөөний Шаардлага:</p>
                <p className="text-gray-500 dark:text-zinc-400 leading-relaxed text-[11px]">
                  Зорчигчид өөрсдөө жолоочдоо суудлын тоо, утасны баталгаажуулалт, машины бодит тодотгол, үйлдвэрлэсэн ба орж ирсэн оныг харж чөлөөтэй сонгодог тул жолооч нарын дунд үйлчилгээний соёлоор тэргүүлэх эрүүл өрсөлдөөн явагддаг.
                </p>
              </div>

              {/* Top competitive drivers roster */}
              <div className="space-y-3">
                <div className="bg-gray-50/50 dark:bg-zinc-90 w-full rounded-2xl p-3.5 border border-gray-100 dark:border-zinc-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold text-sm">
                      1
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-gray-900 dark:text-white">Д. Амарбаясгалан</span>
                        <span className="bg-emerald-100 text-emerald-800 text-[9px] px-1.5 py-0.2 rounded-full font-bold">Баталгаат Сонголт</span>
                      </div>
                      <p className="text-[10px] text-gray-500">Toyota Alphard (4532 УБК) • <strong>2016</strong> онд үйлдвэрлэсэн • <strong>2021</strong> онд Монголд орж ирсэн • Туршлага: <strong>9 жил</strong></p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 bg-amber-500/10 text-amber-700 dark:text-amber-400 px-2 py-1 rounded-lg">
                    <span className="text-xs font-black">⭐️ 4.98</span>
                    <span className="text-[10px] text-amber-600/80 font-mono">(112 аялал)</span>
                  </div>
                </div>

                <div className="bg-gray-50/50 dark:bg-zinc-90 w-full rounded-2xl p-3.5 border border-gray-100 dark:border-zinc-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-gray-400/10 text-gray-500 flex items-center justify-center font-bold text-sm">
                      2
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-gray-900 dark:text-white">Т. Бат-Орших</span>
                        <span className="bg-indigo-100 text-indigo-850 text-[9px] px-1.5 py-0.2 rounded-full font-bold">Тав Тухтай</span>
                      </div>
                      <p className="text-[10px] text-gray-500">Toyota Prius 30 (9912 ТӨА) • <strong>2012</strong> онд үйлдвэрлэсэн • <strong>2018</strong> онд Монголд орж ирсэн • Туршлага: <strong>12 жил</strong></p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 px-2 py-1 rounded-lg">
                    <span className="text-xs font-black">⭐️ 4.92</span>
                    <span className="text-[10px] text-indigo-600/80 font-mono">(90 аялал)</span>
                  </div>
                </div>

                <div className="bg-gray-50/50 dark:bg-zinc-90 w-full rounded-2xl p-3.5 border border-gray-100 dark:border-zinc-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-amber-700/15 text-amber-800 flex items-center justify-center font-bold text-sm">
                      3
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-gray-900 dark:text-white">С. Мөнхбат</span>
                        <span className="bg-amber-100 text-amber-850 text-[9px] px-1.5 py-0.2 rounded-full font-bold">Оношлогоотой</span>
                      </div>
                      <p className="text-[10px] text-gray-500">Toyota Prius 41 (0921 ХӨҮ) • <strong>2014</strong> онд үйлдвэрлэсэн • <strong>2020</strong> онд Монголд орж ирсэн • Туршлага: <strong>7 жил</strong></p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 bg-amber-700/10 text-amber-800 dark:text-amber-400 px-3 py-1 rounded-lg">
                    <span className="text-xs font-black">⭐️ 4.86</span>
                    <span className="text-[10px] text-amber-700/80 font-mono">(65 аялал)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* COLUMN 2: Passenger Rights dispute terminal & Complaints Log (5 cols) */}
            <div className="lg:col-span-5 bg-white dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-3xl p-5 shadow-xs space-y-4">
              <div className="space-y-0.5 border-b border-gray-150 dark:border-zinc-900 pb-3">
                <h3 className="text-sm font-extrabold text-[#f43f5e] dark:text-[#ff6b81] flex items-center gap-1.5 uppercase tracking-wide">
                  🛡️ Зорчигчийн Эрх Ашгийг Хамгаалах Алба
                </h3>
                <p className="text-[11px] text-gray-500">Тамхи, суудлын дарамт, тарифын луйвар, соёлгүй үйлдлийг нэргүйгээр мэдээлэх хяналтын төв.</p>
              </div>

              {/* Submitting complaints anonymously */}
              <form onSubmit={handleAddComplaint} className="bg-rose-500/5 p-3.5 rounded-2xl border border-rose-500/10 space-y-3">
                <p className="text-xs font-bold text-rose-955 dark:text-rose-455">🚨 Шуурхай гомдол мэдээлэл оруулах (Нэргүй)</p>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] font-bold text-gray-500 mb-0.5">Жолоочийн Нэр:</label>
                    <input
                      type="text"
                      required
                      placeholder="Жишээ: Төмөрхүү"
                      value={newComplaintDriver}
                      onChange={(e) => setNewComplaintDriver(e.target.value)}
                      className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-805 p-2 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-gray-500 mb-0.5">Улсын дугаар:</label>
                    <input
                      type="text"
                      placeholder="Жишээ: 8812 УБҮ"
                      value={newComplaintPlate}
                      onChange={(e) => setNewComplaintPlate(e.target.value)}
                      className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-805 p-2 rounded-lg text-xs uppercase"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-gray-500 mb-0.5">Шалтгаан (Тамхилсан, Шаглаж үнэ нэмсэн гэх мэт):</label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Жишээ: Бүхээгт тамхи татсан, сануулга өгсөн боловч соёлгүй загнасан..."
                    value={newComplaintReason}
                    onChange={(e) => setNewComplaintReason(e.target.value)}
                    className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-805 p-2 rounded-lg text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#f43f5e] hover:bg-rose-600 text-white font-bold text-[11px] p-2 rounded-xl transition-all shadow-xs"
                >
                  Мэдээлэл илгээх (Нэр бичихгүй)
                </button>
              </form>

              {/* Render complaints registry log */}
              <div className="space-y-2.5 max-h-[170px] overflow-y-auto pr-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Шийдвэрлэгдэж буй Гомдлуудын Сан ({complaints.length}):</p>
                {complaints.map((c) => (
                  <div key={c.id} className="bg-slate-50 dark:bg-zinc-900/60 p-2.5 rounded-xl border border-gray-150 dark:border-zinc-850 text-[10px] leading-relaxed space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-gray-900 dark:text-white">{c.driverName} ({c.plateNumber})</span>
                      <span className="text-gray-400 font-mono text-[9px]">{c.date}</span>
                    </div>
                    <p className="text-gray-600 dark:text-zinc-400">Шалтгаан: <span className="italic">"{c.reason}"</span></p>
                    <div className="flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                      Төлөв: {c.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Active Trips Listings */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-gray-800 dark:text-zinc-200">
                Идэвхтэй унаа болон жолооч нар ({filteredTrips.length}):
              </h4>
              <span className="text-xs text-gray-400 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 px-2 py-1 rounded-lg">
                Шүүсэн: {searchDeparture || 'Чухалгүй'} ➔ {searchDestination || 'Бүх аймаг'}
              </span>
            </div>

            {filteredTrips.length === 0 ? (
              <div className="bg-slate-50 dark:bg-zinc-900/40 border border-dashed border-gray-300 dark:border-zinc-800 rounded-2xl p-10 text-center space-y-3">
                <Car className="w-10 h-10 text-gray-400 mx-auto" />
                <p className="text-sm text-gray-500 font-medium">Тохирох аялал одоогоор олдсонгүй.</p>
                <p className="text-xs text-gray-400 max-w-sm mx-auto">
                  Төлбөр болон чиглэлээ өөрчлөөд дахин хайна уу. Эсвэл та өөрийн зорчих захиалга зарыг &quot;Зорчигчийн зар оруулах&quot; хэсэгт үлдээнэ үү.
                </p>
                <button
                  onClick={() => {
                    setShowPostForm(true);
                  }}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 rounded-lg inline-flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4" /> Өөрийн зорчих зар үүсгэх
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredTrips.map((trip, idx) => {
                  const occupiedSeats = trip.totalSeats - trip.availableSeats;
                  return (
                    <div
                      key={trip.id}
                      className="bg-white dark:bg-zinc-950 border border-gray-150 dark:border-zinc-800 rounded-2xl p-5 hover:border-emerald-500/55 dark:hover:border-emerald-500/50 hover:shadow-xs hover:scale-[1.01] transition-all flex flex-col justify-between"
                    >
                      {/* Trip Header: Route path + Price tag */}
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-md font-bold text-gray-900 dark:text-gray-150 flex items-center gap-2">
                            <span>{trip.departure}</span>
                            <span className="text-slate-400 font-normal">➔</span>
                            <span className="text-emerald-600 dark:text-emerald-400">{trip.destination}</span>
                          </div>
                          
                          {/* Departure date detailed */}
                          <p className="text-xs text-gray-400 font-medium mt-1 font-mono">
                            🕒 {new Date(trip.departureTime).toLocaleDateString('mn-MN')} {new Date(trip.departureTime).toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-md font-black text-emerald-600 dark:text-emerald-400 font-mono block">
                            {trip.pricePerSeat.toLocaleString()}₮
                          </span>
                          <span className="text-[10px] text-gray-400">нэг суудал</span>
                        </div>
                      </div>

                      {/* Middle detail section: Driver summary + verified state */}
                      <div className="my-4 pt-3.5 border-t border-gray-100 dark:border-zinc-900 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={trip.driverAvatar}
                            alt={trip.driverName}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <div className="flex items-center gap-1">
                              <span className="text-xs font-bold text-gray-800 dark:text-zinc-200">{trip.driverName}</span>
                              <BadgeCheck className="w-3.5 h-3.5 text-emerald-500" title="Жолооч баталгаажсан" />
                            </div>
                            <span className="text-[10px] text-amber-500 font-bold">⭐️ {trip.id === 'trip-1' ? '4.9' : '4.8'}</span>
                            <span className="text-[9px] text-gray-400 ml-1">({trip.id === 'trip-1' ? 84 : 45} аялал)</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] font-semibold text-gray-500 dark:text-zinc-400 block">
                            {trip.carModel}
                          </span>
                          {trip.carManufacturedYear && (
                            <span className="text-[9px] text-indigo-600 dark:text-indigo-400 font-bold block" title="Үйлдвэрлэсэн / Орж ирсэн он">
                              🚙 {trip.carManufacturedYear} / {trip.carImportedYear} он
                            </span>
                          )}
                          <span className="text-[9px] font-mono font-bold bg-yellow-50 dark:bg-yellow-950/20 text-yellow-800 dark:text-yellow-400 rounded px-1.5 py-0.2 border border-yellow-250 mt-0.5 inline-block">
                            {trip.carNumber}
                          </span>
                        </div>
                      </div>

                      {/* Stops list + Insurance indicator */}
                      <div className="my-1.5 flex flex-wrap items-center gap-1 text-[11px]">
                        <span className="text-gray-400 mr-1">Дайрах:</span>
                        {trip.stops.map((stop) => (
                          <span key={stop} className="bg-gray-100 dark:bg-zinc-800/80 px-1.5 py-0.5 rounded text-gray-600 dark:text-zinc-400">{stop}</span>
                        ))}
                      </div>

                      {/* Footer Info: Seat indicator, Insurance badge, and Book action */}
                      <div className="pt-3 mt-3 border-t border-gray-100 dark:border-zinc-900 flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-xs font-semibold text-gray-500 dark:text-zinc-400">
                            Боломжит суудал:
                          </span>
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            {trip.availableSeats} / {trip.totalSeats} суулт үлдсэн
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {trip.insuranceIncluded && (
                            <span className="hidden sm:inline-flex bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900 text-[10px] px-2 py-1 rounded-lg font-medium">
                              🛡️ Даатгалтай
                            </span>
                          )}

                          <button
                            onClick={() => onOpenTrip(trip)}
                            className="bg-gray-900 hover:bg-black dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer"
                          >
                            Суудал сонгох
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Info Block: Legal details, Insurance and state regulations */}
          <div className="bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-4 rounded-xl flex items-start gap-3">
            <Info className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs text-gray-600 dark:text-zinc-400 space-y-1">
              <strong className="text-gray-800 dark:text-zinc-200">Албан ёсны түншлэлийн зохицуулалт ба аюулгүй байдал:</strong>
              <p>
                Монгол улсын Автотээврийн тухай хуулийн хүрээнд, хот хоорондын шаардлага хангасан тээврийн хэрэгсэл бүхий хувиараа зорчигч тээвэрлэх жолооч нартай хамтардаг. Зорчигч бүр Практикал даатгалаар даатгуулах үүрэгтэй ба аливаа аваар ослын үед 10 сая хүртэл төгрөгийн хохирол барагдуулдаг.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Sub Tab: Passenger Requests List */}
      {activeSubTab === 'PASSENGER_REQUESTS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-md font-bold text-gray-900 dark:text-white">Зорчигчдын тавьсан унаа хайх зарууд</h3>
              <p className="text-xs text-gray-400 mt-0.5">Орон нутаг чиглэлд явахдаа жолооч нар эдгээр зорчигчидтой холбогдон зардлаа хуваалцаж болно.</p>
            </div>
            
            <button
              onClick={() => setShowPostForm(!showPostForm)}
              className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <PlusCircle className="w-4.5 h-4.5" /> Зар үүсгэх
            </button>
          </div>

          {/* Form to submit passenger trip request */}
          {showPostForm && (
            <form onSubmit={handlePostRequestSubmit} className="bg-white dark:bg-zinc-950 border border-emerald-500/30 dark:border-zinc-800 p-5 rounded-2xl shadow-md space-y-4 animate-scale">
              <div className="flex items-center justify-between border-b pb-2.5 border-gray-150 dark:border-zinc-800">
                <span className="font-bold text-sm text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-500" /> Миний зорчих хэрэгцээг зарах (Зорчигчийн Зар)
                </span>
                <button
                  type="button"
                  onClick={() => setShowPostForm(false)}
                  className="text-xs hover:text-red-500 text-gray-400"
                >
                  Хаах
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-zinc-400 mb-1">Хаанаас (Эхлэх цэг)</label>
                  <select
                    value={reqDeparture}
                    onChange={(e) => setReqDeparture(e.target.value as AimagType)}
                    className="w-full text-xs font-semibold bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5"
                  >
                    {AIMAGS.map((aimag) => (
                      <option key={aimag.name} value={aimag.name}>
                        {aimag.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-zinc-400 mb-1">Хаашаа (Аймаг сонгох)</label>
                  <select
                    value={reqDestination}
                    onChange={(e) => setReqDestination(e.target.value as AimagType)}
                    className="w-full text-xs font-semibold bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5"
                  >
                    {AIMAGS.filter(a => a.name !== 'Улаанбаатар').map((aimag) => (
                      <option key={aimag.name} value={aimag.name}>
                        {aimag.name} аймаг
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-zinc-400 mb-1">Явах огноо</label>
                  <input
                    type="date"
                    required
                    value={reqDate}
                    onChange={(e) => setReqDate(e.target.value)}
                    className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-lg p-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-zinc-400 mb-1">Шаардлагатай суудлын тоо</label>
                  <select
                    value={reqSeats}
                    onChange={(e) => setReqSeats(Number(e.target.value))}
                    className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5"
                  >
                    {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                      <option key={num} value={num}>
                        {num} суудал
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-zinc-400 mb-1">Төлөх дээд үнэ (суудал бүрт)</label>
                  <input
                    type="number"
                    required
                    value={reqPrice}
                    onChange={(e) => setReqPrice(Number(e.target.value))}
                    className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-lg p-2"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-650 dark:text-zinc-400 mb-1">Холбоо барих утас (Баталгаажуулах)</label>
                  <input
                    type="tel"
                    required
                    placeholder="Жишээ: 8899xxxx"
                    value={reqPhone}
                    onChange={(e) => setReqPhone(e.target.value)}
                    className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-905 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5 font-semibold font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-zinc-300 mb-1">🏢 Буух эзэн / Очих нарийвчилсан хаяг:</label>
                  <input
                    type="text"
                    required
                    placeholder="Жишээ: Орхон аймаг, 3-р хороолол, 12-р байр 5 тоот (Болд 9911xxxx)"
                    value={reqDropoffAddress}
                    onChange={(e) => setReqDropoffAddress(e.target.value)}
                    className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-905 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-zinc-300 mb-1">🔄 Буцах хаяг / Хүргэлтийн аюулгүйн заавар:</label>
                  <input
                    type="text"
                    required
                    placeholder="Жишээ: УБ хот, СХД, 19-р хороо, 5-15 тоотод аавынх руу буцаах"
                    value={reqReturnAddress}
                    onChange={(e) => setReqReturnAddress(e.target.value)}
                    className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-905 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-zinc-400 mb-1">Хэрэгцээ, шаардлага (Дэлгэрэнгүй тайлбар)</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Жишээ: Жижиг ачаатай, Дархан явах Приус30 унаанд суудал авна. Найдвартай баталгаажсан жолооч хайж байна."
                  value={reqDesc}
                  onChange={(e) => setReqDesc(e.target.value)}
                  className="w-full text-xs bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5 outline-hidden"
                />
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowPostForm(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs px-4 py-2 rounded-lg font-bold"
                >
                  Цуцлах
                </button>
                <button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs px-5 py-2 rounded-lg font-bold"
                >
                  Зар оруулах
                </button>
              </div>
            </form>
          )}

          {/* Passenger Requests Cards List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {passengerRequests.map((req) => (
              <div
                key={req.id}
                className="bg-white dark:bg-zinc-950 border border-gray-150 dark:border-zinc-800 rounded-xl p-4 flex flex-col justify-between hover:border-emerald-500/40 relative overflow-hidden"
              >
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <img
                      src={req.passengerAvatar}
                      alt={req.passengerName}
                      className="w-8 h-8 rounded-full object-cover border border-emerald-400"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <span className="text-xs font-bold text-gray-800 dark:text-zinc-200 block leading-tight">{req.passengerName}</span>
                      <span className="text-[9px] text-gray-400">Холбогдсон огноо: Саяхан</span>
                    </div>
                  </div>

                  <div className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5 mb-1.5 bg-gray-50 dark:bg-zinc-900/50 p-1.5 rounded-lg">
                    <span>{req.departure}</span>
                    <span className="text-gray-400">➔</span>
                    <span className="text-emerald-600 dark:text-emerald-400">{req.destination} аймаг</span>
                  </div>

                  <p className="text-xs text-gray-600 dark:text-zinc-300 italic line-clamp-3 mb-3">
                    &ldquo;{req.description}&rdquo;
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 dark:border-zinc-800 space-y-1 text-[11px] text-gray-500">
                  <div className="flex justify-between">
                    <span>Хэрэгтэй суудал:</span>
                    <span className="font-bold text-gray-800 dark:text-zinc-200">{req.seatsNeeded} суудал</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Төлөх дээд төсөв:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">{(req.maxPricePerSeat || 0).toLocaleString()}₮</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Огноо:</span>
                    <span className="font-bold text-gray-700 dark:text-zinc-300 font-mono">{req.preferredDate}</span>
                  </div>
                  <div className="flex justify-between pt-1 font-mono">
                    <span>Утас:</span>
                    <span className="font-bold text-emerald-600">{req.passengerPhone}</span>
                  </div>
                  {req.dropoffAddress && (
                    <div className="bg-slate-50 dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/40 p-2 rounded-lg text-[10px] mt-2 space-y-0.5">
                      <span className="text-gray-400 dark:text-zinc-500 block font-bold">📍 Буух эзэн / Очих хаяг:</span>
                      <p className="text-gray-850 dark:text-zinc-200 font-semibold">{req.dropoffAddress}</p>
                    </div>
                  )}
                  {req.returnAddress && (
                    <div className="bg-slate-50 dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/40 p-2 rounded-lg text-[10px] mt-1.5 space-y-0.5">
                      <span className="text-gray-400 dark:text-zinc-500 block font-bold">🔄 Буцах хаяг:</span>
                      <p className="text-gray-850 dark:text-zinc-200 font-semibold">{req.returnAddress}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub Tab: Passenger Cargo and Doorstep deliveries */}
      {activeSubTab === 'DAIVAR_DELIVERY' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-lg font-bold text-gray-905 dark:text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-500" />
                Дайвар ачаа, Хүргэлтийн үйлчилгээ
              </h3>
              <p className="text-xs text-gray-500 dark:text-zinc-400">
                Орон нутгийн явах унаануудад ачаа, дайвар найдвартай даатгалтай дайж явуулах систем.
              </p>
            </div>
            <button
              onClick={() => setShowDelPostForm(!showDelPostForm)}
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer select-none"
            >
              <PlusCircle className="w-4 h-4" />
              Дайвар явуулах зар нэмэх
            </button>
          </div>

          {/* Form to Post Package Delivery request */}
          {showDelPostForm && (
            <form
              onSubmit={handleDelRequestSubmit}
              className="bg-emerald-500/5 dark:bg-zinc-950 border border-emerald-500/20 rounded-2xl p-5 space-y-4 shadow-xs"
            >
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs pb-3 border-b border-gray-150 dark:border-zinc-800">
                <Truck className="w-4 h-4" />
                Шинэ дайвар, ачаа явуулах захиалгын хэсэг
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">Эхлэх цэг:</label>
                  <select
                    value={delDeparture}
                    onChange={(e) => setDelDeparture(e.target.value as AimagType)}
                    className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 cursor-pointer text-gray-900 dark:text-white"
                  >
                    {AIMAGS.map((a) => (
                      <option key={a.name} value={a.name}>{a.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">Хүрэх аймаг:</label>
                  <select
                    value={delDestination}
                    onChange={(e) => setDelDestination(e.target.value as AimagType)}
                    className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 cursor-pointer text-gray-900 dark:text-white"
                  >
                    {AIMAGS.map((a) => (
                      <option key={a.name} value={a.name}>{a.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">Ачааны хэмжээ:</label>
                  <select
                    value={delSize}
                    onChange={(e) => setDelSize(e.target.value as any)}
                    className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 cursor-pointer text-gray-900 dark:text-white"
                  >
                    <option value="SMALL">🎒 Жижиг (Бичиг баримт, Түлхүүр, Дугтуй)</option>
                    <option value="MEDIUM">📦 Дундаж (Хайрцаг, Цүнх)</option>
                    <option value="LARGE">🧳 Том (Баглаа боодол, Хүнд төхөөрөмж)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">Төлөх санал болгох үнэ (₮):</label>
                  <input
                    type="number"
                    value={delPrice}
                    onChange={(e) => setDelPrice(Number(e.target.value))}
                    step={1000}
                    className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2 text-xs focus:ring-1 focus:ring-emerald-500 font-mono font-bold"
                  />
                </div>
              </div>

              {/* Extra checkmark for doorstep provincial home delivery */}
              <div className="bg-emerald-500/10 p-3.5 rounded-xl border border-emerald-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="text-xs">
                  <div className="font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1">
                    🏠 Орон нутагтаа очоод гэртээ хаягаар хүргүүлэх үйлчилгээ
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Манай аймаг тус бүр дэх дотоодын холбогч / туслах жолооч ачааг хүлээн авч хаалган дээр нь шууд хүргэнэ. (+10,000₮ нэмэгдэнэ)
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={delDoorstep}
                    onChange={(e) => setDelDoorstep(e.target.checked)}
                    className="rounded text-emerald-500 focus:ring-0 w-4 h-4"
                  />
                  <span className="text-xs font-bold text-gray-700 dark:text-zinc-300">Сонгох</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">Илгээгчийн холбоо барих утас:</label>
                  <input
                    type="text"
                    value={delPhone}
                    onChange={(e) => setDelPhone(e.target.value)}
                    placeholder="Жишээ: 8800xxxx"
                    className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-emerald-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">Хүлээж авах хүний Нэр (Очих эзэн):</label>
                  <input
                    type="text"
                    value={delReceiverName}
                    onChange={(e) => setDelReceiverName(e.target.value)}
                    placeholder="Жишээ: П. Болд"
                    className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-emerald-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">Хүлээж авах хүний Утас:</label>
                  <input
                    type="text"
                    value={delReceiverPhone}
                    onChange={(e) => setDelReceiverPhone(e.target.value)}
                    placeholder="Жишээ: 9911xxxx"
                    className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-emerald-500 font-bold font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">Ачааны дэлгэрэнгүй тодорхойлолт:</label>
                  <input
                    type="text"
                    value={delDesc}
                    onChange={(e) => setDelDesc(e.target.value)}
                    placeholder="Жишээ: Жижиг төмөр сэлбэг байгаа, амархан хагарахгүй савтай..."
                    className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-rose-500 dark:text-rose-400 mb-1 flex items-center gap-1">
                  🔄 Хүргэгдээгүй тохиолдолд буцааж авчрах / хадгалах хаяг:
                </label>
                <input
                  type="text"
                  required
                  value={delReturnAddress}
                  onChange={(e) => setDelReturnAddress(e.target.value)}
                  placeholder="Жишээ: УБ хот, Баянгол дүүрэг, 3-р хороолол, 10-р байр 80 тоот эсвэл вокзалын хажууд буцааж хүлээлгэн өгөх"
                  className="w-full bg-white dark:bg-zinc-900 border border-red-200 dark:border-zinc-810 rounded-lg p-3 text-xs focus:ring-1 focus:ring-red-500 text-gray-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDelPostForm(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-600 dark:text-zinc-350 cursor-pointer"
                >
                  Цуцлах
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer"
                >
                  Дайвар зарлах (+10,000₮ Хаягаар)
                </button>
              </div>
            </form>
          )}

          {/* Active Package Deliveries Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* List of Senders' Posted cargo ads */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-emerald-600 uppercase tracking-wider block">📦 Одоогоор зарлагдсан дайврын захиалууд</h4>
              {packageDeliveries.length === 0 ? (
                <div className="bg-white dark:bg-zinc-950 p-6 rounded-2xl border border-gray-150 dark:border-zinc-800 text-center text-xs text-gray-400">
                  Одоогоор идэвхтэй дайврын зар байхгүй байна.
                </div>
              ) : (
                <div className="space-y-3">
                  {packageDeliveries.map((del) => {
                    const matchedTrip = trips.find(t => t.id === del.tripId);
                    return (
                      <div
                        key={del.id}
                        className="bg-white dark:bg-zinc-950 border border-gray-150 dark:border-zinc-800 rounded-2xl p-4 space-y-3 relative overflow-hidden shadow-xs hover:border-emerald-500/20"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <img
                              src={del.senderAvatar}
                              alt={del.senderName}
                              className="w-7 h-7 rounded-full border border-emerald-500"
                            />
                            <div>
                              <span className="text-xs font-bold text-gray-800 dark:text-zinc-200 block">{del.senderName}</span>
                              <span className="text-[9px] text-gray-400 font-mono">{del.createdAt.split('T')[0]}</span>
                            </div>
                          </div>
                          {del.status === 'ASSIGNED' ? (
                            <span className="text-[10px] bg-indigo-500/20 text-indigo-750 dark:text-indigo-400 font-bold px-2 py-0.5 rounded-full inline-block">
                              🚚 Жолооч хүлээж авсан
                            </span>
                          ) : (
                            <span className="text-[10px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full inline-block">
                              ⏳ Хүлээгдэж буй
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900 dark:text-white bg-slate-50 dark:bg-zinc-900/50 p-2 rounded-xl">
                          <span>{del.departure}</span>
                          <span className="text-gray-400">➔</span>
                          <span className="text-emerald-600 dark:text-emerald-400">{del.destination}</span>
                        </div>

                        <p className="text-xs text-gray-651 dark:text-zinc-300 italic">
                          &ldquo;{del.description}&rdquo;
                        </p>

                        <div className="grid grid-cols-2 gap-2 text-[11px] p-2 bg-gray-50/50 dark:bg-zinc-900/10 rounded-xl border border-gray-100 dark:border-zinc-900">
                          <div>
                            <span className="text-gray-400">Хэмжээ:</span>
                            <span className="font-bold text-gray-800 dark:text-zinc-200 block">
                              {del.packageSize === 'SMALL' ? '🎒 Жижиг (дугтуй)' : del.packageSize === 'MEDIUM' ? '📦 Дунд хайрцаг' : '🧳 Том ачаа'}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-400">Төлөх үнэ:</span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400 block font-mono">
                              {(del.targetPrice + (del.doorstepDelivery ? 10000 : 0)).toLocaleString()}₮
                            </span>
                          </div>
                          {del.doorstepDelivery && (
                            <div className="col-span-2 pt-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 border-t border-gray-100 dark:border-zinc-900/60 mt-1">
                              🏠 Орон нутагтаа гэртээ хаягаар хүргүүлэх хамгаалалттай
                            </div>
                          )}
                        </div>

                        {/* Receiver Credentials & Cargo Return Directives */}
                        <div className="space-y-1.5 pt-1 border-t border-gray-100 dark:border-zinc-900/40">
                          {del.receiverName && (
                            <div className="text-[10px] text-gray-600 dark:text-zinc-400 flex justify-between">
                              <span>Хүлээн авах эзэн:</span>
                              <strong className="text-gray-900 dark:text-white">{del.receiverName} {del.receiverPhone ? `(${del.receiverPhone})` : ''}</strong>
                            </div>
                          )}
                          {del.returnAddress && (
                            <div className="bg-rose-50/50 dark:bg-rose-950/10 p-2 rounded-lg text-[9px] text-rose-800 dark:text-rose-400 border border-rose-100/40 leading-relaxed">
                              <span className="font-bold block">🔄 Олдохгүй бол буцаах хаяг:</span>
                              {del.returnAddress}
                            </div>
                          )}
                        </div>

                        {matchedTrip ? (
                          <div className="bg-indigo-50 dark:bg-indigo-950/20 p-2.5 rounded-xl text-xs space-y-1 border border-indigo-100 dark:border-zinc-800">
                            <span className="text-indigo-700 dark:text-indigo-400 font-bold block text-[10px] uppercase">Ачаа зөөж явах унаа:</span>
                            <div className="flex justify-between font-bold text-gray-800 dark:text-gray-200">
                              <span>🚗 {matchedTrip.driverName}</span>
                              <span className="text-gray-500 font-mono font-normal">{matchedTrip.carNumber}</span>
                            </div>
                            <span className="block text-gray-400 text-[10px] pt-1">Холбогдох утас:</span>
                            <a href={`tel:${matchedTrip.driverPhone}`} className="text-emerald-500 font-bold block font-mono hover:underline">
                              📞 {matchedTrip.driverPhone}
                            </a>
                          </div>
                        ) : (
                          <div className="text-[10px] text-gray-400 flex items-center gap-1 font-semibold italic">
                            Холбогдох утас: {del.senderPhone.replace(/.(?=.{4})/g, '*')} (Зөвхөн аялал тээврийн жолооч харах боломжтой)
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* List of active driver listings who SPECIFICALLY accept package deliveries */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">🚚 Дайвар авах боломжтой идэвхтэй тээврийн хэрэгслүүд</h4>
              <div className="space-y-3">
                {trips
                  .filter((t) => t.status === 'ACTIVE' && t.acceptsDeliveries === true)
                  .map((t) => (
                    <div
                      key={t.id}
                      className="bg-white dark:bg-zinc-950 border border-indigo-100 dark:border-zinc-800 rounded-2xl p-4 flex gap-3 shadow-xs hover:border-indigo-400/30"
                    >
                      <img
                        src={t.carPhoto}
                        alt={t.carModel}
                        className="w-20 h-20 rounded-xl object-cover border border-gray-150 dark:border-zinc-800 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400 px-2 py-0.5 rounded font-bold uppercase">
                              Дайвар авна
                            </span>
                            {t.driverExperienceYears && (
                              <span className="text-[9px] text-slate-400 dark:text-zinc-400">Жолооны туршлага: {t.driverExperienceYears} жил</span>
                            )}
                          </div>
                          <h4 className="text-xs font-bold text-gray-900 dark:text-white truncate mt-2 leading-tight">
                            {t.departure} ➔ {t.destination}
                          </h4>
                          <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                            {t.carModel} • {t.carNumber}
                          </p>
                        </div>

                        <div className="flex justify-between items-center pt-2 border-t border-gray-120 dark:border-zinc-900">
                          <div>
                            <span className="text-[9px] text-gray-400 block leading-none">Жолооч</span>
                            <span className="text-xs font-bold text-gray-700 dark:text-zinc-300">{t.driverName}</span>
                          </div>
                          <button
                            onClick={() => onOpenTrip(t)}
                            className="bg-indigo-650 hover:bg-indigo-750 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                          >
                            Суудал / Дайвар авах
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub Tab: Passenger's Bookings View */}
      {activeSubTab === 'MY_BOOKINGS' && (
        <div className="space-y-4">
          <h3 className="text-md font-bold text-gray-900 dark:text-white">Миний зорчихоор захиалсан суудлууд</h3>
          
          {userBookings.length === 0 ? (
            <div className="bg-slate-50 dark:bg-zinc-900/40 rounded-2xl p-10 text-center text-gray-500 border border-dashed border-gray-300 dark:border-zinc-800">
              <FileText className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              Та одоогоор ямар нэгэн захиалга хийгээгүй байна. <br />
              <button
                onClick={() => setActiveSubTab('FIND_TRIP')}
                className="mt-3 text-xs bg-emerald-500 text-white font-bold px-4 py-2 rounded-lg"
              >
                🚗 Зар харах
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {userBookings.map((booking) => {
                const tripMatch = trips.find((t) => t.id === booking.tripId);
                return (
                  <div
                    key={booking.id}
                    className="bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-2xl p-5 shadow-xs space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 dark:border-zinc-900 pb-4">
                      <div>
                        {booking.isCheckedIn ? (
                          <span className="text-[10px] bg-indigo-500 text-white font-bold px-2.5 py-0.5 rounded-full inline-block mb-1">
                            ✓ ЦАХИМ CHECK-IN БАТАЛГААЖСАН
                          </span>
                        ) : (
                          <span className="text-[10px] bg-amber-500/10 text-amber-500 font-bold px-2.5 py-0.5 rounded-full inline-block mb-1">
                            ⚠️ СУУДАЛ CHECK-IN ДУТУУ БАЙНА
                          </span>
                        )}
                        <h4 className="text-base font-bold text-gray-900 dark:text-white mt-1">
                          {tripMatch ? `${tripMatch.departure} ➔ ${tripMatch.destination}` : 'Орон нутгийн аялал'}
                        </h4>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-gray-400 block">Нийт төлсөн дүн</span>
                        <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                          {booking.totalPrice.toLocaleString()}₮
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div>
                        <span className="text-gray-400 block">Жолоочийн мэдээлэл:</span>
                        <span className="font-bold text-gray-800 dark:text-zinc-200 block text-sm mt-0.5">
                          {tripMatch ? tripMatch.driverName : 'Г. Бат-Эрдэнэ'}
                        </span>
                        <a
                          href={`tel:${tripMatch?.driverPhone}`}
                          className="text-emerald-500 font-bold flex items-center gap-1 mt-1 font-mono hover:underline"
                        >
                          📞 {tripMatch ? tripMatch.driverPhone : '99112233'}
                        </a>
                      </div>

                      <div>
                        <span className="text-gray-400 block">Машины тэмдэг ба Дугаар:</span>
                        <span className="font-bold text-gray-800 dark:text-zinc-200 block mt-0.5">
                          {tripMatch ? tripMatch.carModel : 'Toyota Prius 30'}
                        </span>
                        <span className="mt-1 inline-block border bg-yellow-50 text-yellow-800 font-mono font-bold text-[10px] px-1.5 rounded">
                          {tripMatch ? tripMatch.carNumber : '4567 УББ'}
                        </span>
                      </div>

                      <div>
                        <span className="text-gray-400 block">Хөдлөх огноо & Суудлууд:</span>
                        <span className="font-bold text-xs text-gray-800 dark:text-zinc-200 block mt-0.5">
                          🕒 {tripMatch ? new Date(tripMatch.departureTime).toLocaleString('mn-MN') : 'Удахгүй'}
                        </span>
                        <span className="font-bold text-emerald-600 mt-1 block">
                          Захиалсан суудал: {booking.seatsBooked}
                        </span>
                      </div>
                    </div>

                    {booking.insuranceSelected && (
                      <div className="bg-emerald-50 dark:bg-emerald-950/20 p-3 rounded-lg flex items-center justify-between border border-emerald-100 dark:border-emerald-900/40 text-xs">
                        <div className="flex items-center gap-2 text-emerald-850 dark:text-emerald-400">
                          <ShieldCheck className="w-4.5 h-4.5 shrink-0" />
                          <span>Үндэсний албан журмын болон Аяллын гэнэтийн ослын даатгал хамрагдсан идэвхтэй зорчигч.</span>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-600 bg-white dark:bg-zinc-900 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 rounded-full font-mono shrink-0">
                          Код: PR-K284
                        </span>
                      </div>
                    )}

                    {/* Doorstep Delivery Option and Flight Check-In */}
                    <div className="flex flex-col gap-3 pt-3 border-t border-gray-100 dark:border-zinc-900">
                      <div>
                        {booking.doorstepDeliverySelected ? (
                          <div className="text-xs text-indigo-700 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/30 px-3 py-2 rounded-xl border border-indigo-100 w-fit">
                            🏡 Шаталсан хүргэлт: Очих аймагтаа шууд гэртээ хаягаараа хүргүүлэх үйлчилгээ багтсан (+10,000₮)
                          </div>
                        ) : (
                          <div className="text-xs text-gray-500 font-semibold bg-gray-50/50 dark:bg-zinc-900/20 px-3 py-2 rounded-xl border border-gray-150 w-fit">
                            📍 Сонгосон цэг буюу тухайн аймгийн төв автовокзал дээр зорчигч бууна
                          </div>
                        )}
                      </div>

                      {booking.isCheckedIn ? (
                        <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 p-3.5 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                          <div className="space-y-1 text-xs">
                            <span className="text-[10px] bg-emerald-600 text-white font-extrabold px-2 py-0.5 rounded-full tracking-wider uppercase inline-block font-sans">
                              ✓ ЦАХИМ CHECK-IN АМЖИЛТТАЙ
                            </span>
                            <div className="font-extrabold text-emerald-950 dark:text-emerald-300 text-sm">
                              Бординг Тасалбар: CO-MNG-{booking.id.split('-').pop()?.toUpperCase()}
                            </div>
                            <div className="text-[11px] text-gray-500 dark:text-zinc-400 font-mono">
                              Зорчигчийн суудал баталгаажилт: Сонгосон суудлууд #{booking.selectedSeatsList ? booking.selectedSeatsList.join(', ') : '1'}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 self-start sm:self-center font-mono bg-white dark:bg-zinc-900 px-3 py-2 rounded-lg border border-emerald-250 dark:border-emerald-800 text-[10px] font-bold text-emerald-600 select-none">
                            🎟️ QR-УНШУУЛЖ СУУНА
                          </div>
                        </div>
                      ) : (
                        <div className="bg-amber-500/5 border border-amber-500/25 p-3.5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="text-xs">
                            <span className="font-bold text-amber-705 dark:text-amber-400 block">⚠️ Суудал сонголт ба Check-In дутуу байна</span>
                            <span className="text-gray-500 dark:text-zinc-400 text-[11px]">Жолооч хөдлөхөөс өмнө тээврийн суудлаа баталгаа удирдан Check-In хийнэ үү.</span>
                          </div>
                          <button
                            onClick={() => {
                              onCheckInBooking(booking.id);
                              alert('Цахим суудал Check-In амжилттай баталгаажлаа! Таны QR Бординг тасалбар идэвхжсэн тул жолоочид утастайгаа шалгуулж сууна уу.');
                            }}
                            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none"
                          >
                            🎟️ Цахим Check-In хийж баталгаажуулах
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
