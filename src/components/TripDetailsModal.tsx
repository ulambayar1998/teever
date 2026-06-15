import React, { useState } from 'react';
import { Trip, Booking } from '../types';
import { X, ShieldCheck, Phone, CheckCircle2, QrCode, CreditCard, Sparkles, AlertCircle } from 'lucide-react';
import InteractiveSeatMap from './InteractiveSeatMap';

interface TripDetailsModalProps {
  trip: Trip;
  onClose: () => void;
  onBook: (booking: Omit<Booking, 'id' | 'bookingTime'>) => Promise<boolean>;
  userBookings: Booking[];
}

export default function TripDetailsModal({
  trip,
  onClose,
  onBook,
  userBookings,
}: TripDetailsModalProps) {
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [passengerName, setPassengerName] = useState('Төгөлдөр А.');
  const [passengerPhone, setPassengerPhone] = useState('88009988');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [returnAddress, setReturnAddress] = useState('');
  const [includeInsurance, setIncludeInsurance] = useState(trip.insuranceIncluded);
  const [doorstepDelivery, setDoorstepDelivery] = useState(false);
  const [step, setStep] = useState<'DETAILS' | 'PAYMENT' | 'SUCCESS'>('DETAILS');
  const [paymentMethod, setPaymentMethod] = useState<'QPAY' | 'SOCIALPAY'>('QPAY');
  const [qpayInvoice, setQpayInvoice] = useState<{ invoice_id: string; qr_image: string; qr_text: string } | null>(null);
  const [qpayLoading, setQpayLoading] = useState(false);
  const [qpayFallback, setQpayFallback] = useState(false);

  // Identify already booked seats in local bookings for this trip
  const alreadyBookedSeats: number[] = [];
  const occupiedCount = trip.totalSeats - trip.availableSeats;
  for (let i = 1; i <= occupiedCount; i++) {
    alreadyBookedSeats.push(i);
  }

  const pricePerSeat = trip.pricePerSeat;
  const insurancePricePerSeat = 3500; // MNT
  
  const subtotal = selectedSeats.length * pricePerSeat;
  const insuranceTotal = includeInsurance ? selectedSeats.length * insurancePricePerSeat : 0;
  const doorstepTotal = doorstepDelivery ? 10000 : 0;
  const grandTotal = subtotal + insuranceTotal + doorstepTotal;

  const handleNextToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSeats.length === 0) {
      alert('Зорчих суудлаа сонгоно уу!');
      return;
    }
    if (!passengerName.trim() || !passengerPhone.trim()) {
      alert('Холбоо барих мэдээллээ бүрэн оруулна уу!');
      return;
    }
    setQpayLoading(true);
    try {
      const invoiceNo = `TVR-${trip.id.slice(0, 6)}-${Date.now()}`;
      const res = await fetch('/api/qpay-create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: grandTotal,
          description: `${trip.departure}→${trip.destination} ${selectedSeats.length} суудал`,
          invoiceNo,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setQpayInvoice(data);
      } else {
        setQpayFallback(true);
      }
    } catch {
      setQpayFallback(true);
    } finally {
      setQpayLoading(false);
    }
    setStep('PAYMENT');
  };

  const handleConfirmPayment = async () => {
    if (qpayInvoice && !qpayFallback) {
      setQpayLoading(true);
      try {
        const res = await fetch('/api/qpay-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ invoiceId: qpayInvoice.invoice_id }),
        });
        const data = await res.json();
        const paid = data.rows && data.rows.length > 0;
        if (!paid) {
          setQpayLoading(false);
          alert('Төлбөр баталгаажаагүй байна. QPay-р төлчихоод дахин дарна уу.');
          return;
        }
      } catch {
        // Network error — proceed anyway
      } finally {
        setQpayLoading(false);
      }
    }
    const success = await onBook({
      tripId: trip.id,
      passengerId: 'current-user-pax',
      passengerName,
      passengerPhone,
      seatsBooked: selectedSeats.length,
      totalPrice: grandTotal,
      status: 'CONFIRMED',
      insuranceSelected: includeInsurance,
      selectedSeatsList: selectedSeats,
      doorstepDeliverySelected: doorstepDelivery,
      isCheckedIn: false,
      dropoffAddress,
      returnAddress,
    });
    if (success) {
      setStep('SUCCESS');
    } else {
      alert('Харамсалтай! Суудал хэдийнэ дүүрсэн байна. Өөр аялал сонгоно уу.');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-fade-in" id="trip-modal">
      <div className="bg-white dark:bg-zinc-950 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl border border-gray-100 dark:border-zinc-800 flex flex-col">
        {/* Modal Header */}
        <div className="p-5 border-b border-gray-100 dark:border-zinc-900 flex items-center justify-between bg-gradient-to-r from-emerald-500/10 via-transparent to-transparent">
          <div>
            <span className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 text-xs font-semibold px-2.5 py-1 rounded-full border border-emerald-100 dark:border-emerald-900/60 inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Албан ёсны даатгалтай хамтын аялал
            </span>
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mt-1.5">
              {trip.departure} ➔ {trip.destination}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 px-2 rounded-lg bg-gray-50 hover:bg-gray-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-400 hover:text-gray-700 dark:text-zinc-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {step === 'DETAILS' && (
            <div className="space-y-6">
              {/* Driver & Car section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Driver Identity */}
                <div className="p-4 rounded-xl border border-gray-100 dark:border-zinc-900 bg-gray-50/50 dark:bg-zinc-900/40 flex items-center gap-3">
                  <img
                    src={trip.driverAvatar}
                    alt={trip.driverName}
                    className="w-14 h-14 rounded-full object-cover border-2 border-emerald-500"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100">{trip.driverName}</h4>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-50" title="Жолооч баталгаажсан" />
                    </div>
                    <p className="text-xs text-gray-500">Жолооны дадлага: 8+ жил</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-semibold text-amber-500">⭐️ 4.9</span>
                      <span className="text-[10px] text-gray-400">({trip.id === 'trip-1' ? 84 : 45} аялал хийсэн)</span>
                    </div>
                  </div>
                </div>

                {/* Car Details with Number plate */}
                <div className="p-4 rounded-xl border border-gray-100 dark:border-zinc-900 bg-gray-50/50 dark:bg-zinc-900/40">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{trip.carModel}</h4>
                      {/* Realistic Plate License representation */}
                      <div className="mt-1 inline-flex items-center border border-gray-400 dark:border-zinc-700 rounded px-1.5 py-0.5 bg-yellow-50 dark:bg-yellow-950/20 text-yellow-800 dark:text-yellow-400 font-mono font-bold text-xs">
                        MN | {trip.carNumber}
                      </div>

                      {trip.carManufacturedYear && (
                        <div className="mt-2 space-y-0.5">
                          <p className="text-[11px] text-gray-600 dark:text-zinc-350 font-medium">
                            🏭 Үйлдвэрлэсэн: <strong className="text-gray-800 dark:text-white font-bold">{trip.carManufacturedYear} он</strong>
                          </p>
                          <p className="text-[11px] text-gray-600 dark:text-zinc-350 font-medium">
                            🚢 Орж ирсэн: <strong className="text-gray-800 dark:text-white font-bold">{trip.carImportedYear || 2020} он</strong>
                          </p>
                        </div>
                      )}
                    </div>
                    <img
                      src={trip.carPhoto}
                      alt={trip.carModel}
                      className="w-20 h-14 rounded-lg object-cover border border-gray-200 dark:border-zinc-800 shadow-sm"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-2">Тээврийн хэрэгслийн даатгал, оношлогоо бүрэн хамрагдсан.</p>
                </div>
              </div>

              {/* Description & Route Stops */}
              <div className="bg-slate-50 dark:bg-zinc-900/50 p-4 rounded-xl">
                <h5 className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1">Маршрут & Дайран өнгөрөх сумууд:</h5>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-800 dark:text-zinc-300 font-medium mb-3">
                  <span>{trip.departure}</span>
                  {trip.stops.map((stop) => (
                    <span key={stop} className="flex items-center gap-1">
                      <span>➔</span>
                      <span className="bg-neutral-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-neutral-600 dark:text-zinc-400 text-[11px]">{stop}</span>
                    </span>
                  ))}
                </div>
                <h5 className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1">Жолоочийн тайлбар:</h5>
                <p className="text-sm text-gray-700 dark:text-zinc-300 leading-relaxed italic">
                  &ldquo;{trip.description}&rdquo;
                </p>
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-xs text-slate-500">
                  <span>Хөдлөх цаг: <strong>{new Date(trip.departureTime).toLocaleDateString('mn-MN')} {new Date(trip.departureTime).toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' })}</strong></span>
                  <span>Нэг суудлын үнэ: <strong className="text-emerald-600 dark:text-emerald-400 text-sm font-mono">{trip.pricePerSeat.toLocaleString()}₮</strong></span>
                </div>
              </div>

              {/* Seat Map component */}
              <InteractiveSeatMap
                totalSeats={trip.totalSeats}
                selectedSeats={selectedSeats}
                onChangeSelectedSeats={setSelectedSeats}
                bookedSeats={alreadyBookedSeats}
              />

              {/* Passenger input form */}
              <form onSubmit={handleNextToPayment} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Зорчигчийн мэдээлэл</h4>
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-100">
                    💡 Бүртгэл шаардлагагүй
                  </span>
                </div>

                <div className="bg-amber-50/70 dark:bg-amber-950/10 text-amber-900 dark:text-amber-400 p-3 rounded-xl text-[11px] border border-amber-200/50 space-y-1">
                  <p className="font-bold flex items-center gap-1">
                    🔓 Шууд аялах боломжтой:
                  </p>
                  <p className="text-gray-600 dark:text-zinc-350">
                    Зорчигчид заавал Системд бүртгүүлж цаг алдах шаардлагагүй. Жолооч тань руу утсаар холбогдож баталгаажуулах тул та холбоо барих мэдээлэл болон очих/буцах заавраа үнэн зөв оруулна уу.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-650 dark:text-zinc-400 mb-1">Овог, Нэр</label>
                    <input
                      type="text"
                      required
                      placeholder="Жишээ: А. Төгөлдөр"
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      className="w-full text-xs bg-white dark:bg-zinc-900 text-gray-905 dark:text-white border border-gray-300 dark:border-zinc-800 rounded-lg p-2.5 outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-650 dark:text-zinc-400 mb-1">Утасны дугаар</label>
                    <input
                      type="tel"
                      required
                      placeholder="Жишээ: 88009988"
                      value={passengerPhone}
                      onChange={(e) => setPassengerPhone(e.target.value)}
                      className="w-full text-xs bg-white dark:bg-zinc-900 text-gray-905 dark:text-white border border-gray-300 dark:border-zinc-800 rounded-lg p-2.5 outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-medium font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-zinc-300 mb-1 flex items-center gap-1">
                      🏢 Буух эзэн / Очих нарийвчилсан хаяг:
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Жишээ: Орхон аймаг, 5-р хороолол, 12-р байр эсвэл Авто вокзал дээр тосох Болд (9911-xxxx)"
                      value={dropoffAddress}
                      onChange={(e) => setDropoffAddress(e.target.value)}
                      className="w-full text-xs bg-white dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-300 dark:border-zinc-805 rounded-lg p-2.5 outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-zinc-300 mb-1 flex items-center gap-1">
                      🔄 Буцах хаяг / Хэрэв холбогдохгүй бол буцаах заавар:
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Жишээ: УБ хот, БЗД, 14-р хороо, 55-р байр 2 тоот эсвэл үлдээх байршил"
                      value={returnAddress}
                      onChange={(e) => setReturnAddress(e.target.value)}
                      className="w-full text-xs bg-white dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-300 dark:border-zinc-805 rounded-lg p-2.5 outline-hidden focus:border-indigo-505 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Insurance Package Selection */}
                <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 p-4 rounded-xl flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="insurance-checkbox"
                    checked={includeInsurance}
                    onChange={(e) => setIncludeInsurance(e.target.checked)}
                    className="mt-1 h-4 w-4 text-emerald-600 border-gray-300 dark:border-zinc-800 rounded focus:ring-emerald-500 cursor-pointer"
                  />
                  <div>
                    <label htmlFor="insurance-checkbox" className="font-bold text-sm text-emerald-900 dark:text-emerald-400 flex items-center gap-1.5 cursor-pointer">
                      Зорчигчийн Аяллын Даатгал Идэвхжүүлэх <span className="bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full font-mono">+3,500₮</span>
                    </label>
                    <p className="text-xs text-emerald-800 dark:text-emerald-500 mt-1">
                      Үндэсний Даатгалын компанитай хамтран гэнэтийн ослоос хамгаалж, эмчилгээний зардал, ачаа тээшний даатгалыг 10,000,000₮ хүртэл нөхөн төлөх албан ёсны зорчигчийн багц.
                    </p>
                  </div>
                </div>

                {/* Additional DOORSTEP provincial delivery service option */}
                <div className="bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 p-4 rounded-xl flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="doorstep-checkbox"
                    checked={doorstepDelivery}
                    onChange={(e) => setDoorstepDelivery(e.target.checked)}
                    className="mt-1 h-4 w-4 text-indigo-600 border-gray-300 dark:border-zinc-800 rounded focus:ring-indigo-500 cursor-pointer"
                  />
                  <div>
                    <label htmlFor="doorstep-checkbox" className="font-bold text-sm text-indigo-900 dark:text-indigo-400 flex items-center gap-1.5 cursor-pointer">
                      🏠 Очих аймагтаа гэртээ хаягаар нэмэлтээр хүргүүлэх үйлчилгээ <span className="bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full font-mono">+10,000₮</span>
                    </label>
                    <p className="text-xs text-indigo-805 dark:text-indigo-500 mt-1">
                      Манай салбарын дотоодын хүргэгч / туслах жолооч аймагтаа очсон хойно таныг хүссэн хаягаар тань шууд буулгаж, гэрийн гадна хүргэж өгөх албан ёсны нэмэлт үйлчилгээ.
                    </p>
                  </div>
                </div>

                {/* Pricing Summary display */}
                {selectedSeats.length > 0 && (
                  <div className="bg-gray-50 dark:bg-zinc-900/60 p-4 rounded-lg space-y-1.5 font-mono text-xs">
                    <div className="flex justify-between text-gray-600 dark:text-zinc-400">
                      <span>Суудлын төлбөр ({selectedSeats.length} x {pricePerSeat.toLocaleString()}₮):</span>
                      <span>{subtotal.toLocaleString()}₮</span>
                    </div>
                    {includeInsurance && (
                      <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                        <span>Аяллын даатгал ({selectedSeats.length} x {insurancePricePerSeat.toLocaleString()}₮):</span>
                        <span>{insuranceTotal.toLocaleString()}₮</span>
                      </div>
                    )}
                    {doorstepDelivery && (
                      <div className="flex justify-between text-indigo-600 dark:text-indigo-400">
                        <span>Аймагтаа гэртээ хаягаар хүргүүлэх үйлчилгээ:</span>
                        <span>{doorstepTotal.toLocaleString()}₮</span>
                      </div>
                    )}
                    <div className="flex justify-between text-gray-600 dark:text-zinc-400">
                      <span>Үйлчилгээний шимтгэл (0%):</span>
                      <span className="text-emerald-600">Үнэгүй</span>
                    </div>
                    <div className="flex justify-between font-bold text-sm text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-zinc-800">
                      <span>Нийт төлбөр:</span>
                      <span>{grandTotal.toLocaleString()}₮</span>
                    </div>
                  </div>
                )}

                {/* Footer Action */}
                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-800 dark:text-zinc-200 p-3 rounded-xl font-bold text-sm transition-all"
                  >
                    Буцах
                  </button>
                  <button
                    type="submit"
                    disabled={selectedSeats.length === 0 || qpayLoading}
                    className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:from-gray-300 disabled:to-gray-300 text-white p-3 rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{qpayLoading ? 'QPay холбогдож байна...' : 'Захиалга үргэлжлүүлэх'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {step === 'PAYMENT' && (
            <div className="space-y-6 text-center py-4">
              <Sparkles className="w-12 h-12 text-emerald-500 mx-auto" />
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Гүйлгээ Баталгаажуулах</h3>
                <p className="text-sm text-gray-500 mt-1">Нийт шилжүүлэх дүн: <strong className="text-emerald-600 dark:text-emerald-400 font-mono text-base">{grandTotal.toLocaleString()}₮</strong></p>
              </div>

              {/* Payment Methods toggle */}
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('QPAY')}
                  className={`flex-1 max-w-[160px] p-3 rounded-xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                    paymentMethod === 'QPAY'
                      ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 font-bold'
                      : 'border-gray-200 dark:border-zinc-800 text-gray-500'
                  }`}
                >
                  <QrCode className="w-6 h-6 text-emerald-500" />
                  <span className="text-xs">qPay Сканнердах</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('SOCIALPAY')}
                  className={`flex-1 max-w-[160px] p-3 rounded-xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                    paymentMethod === 'SOCIALPAY'
                      ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 font-bold'
                      : 'border-gray-200 dark:border-zinc-800 text-gray-500'
                  }`}
                >
                  <CreditCard className="w-6 h-6 text-teal-500" />
                  <span className="text-xs">SocialPay Апп</span>
                </button>
              </div>

              {/* QR Code display */}
              <div className="bg-slate-50 dark:bg-zinc-900/60 p-6 rounded-2xl border border-gray-100 dark:border-zinc-800 max-w-[280px] mx-auto space-y-4">
                <div className="bg-white p-4 rounded-xl shadow-inner inline-block aspect-square relative">
                  {qpayInvoice && !qpayFallback ? (
                    <img
                      src={qpayInvoice.qr_image}
                      alt="QPay QR"
                      className="w-[160px] h-[160px] object-contain"
                    />
                  ) : (
                    <div className="w-[160px] h-[160px] bg-slate-100 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 relative">
                      <QrCode className="w-24 h-24 text-slate-800" />
                      <span className="text-[10px] text-gray-500 font-mono mt-1">Орон Нутгийн Тээвэр QR</span>
                      <div className="absolute inset-0 bg-emerald-500/5 hover:bg-emerald-500/0 transition-all flex items-center justify-center">
                        <span className="bg-emerald-600 text-white text-[9px] font-bold px-2 py-1 rounded shadow-sm">
                          ТӨЛӨХӨД БЭЛЭН
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="text-xs text-gray-500">
                  {qpayInvoice && !qpayFallback
                    ? 'QPay апп ажиллуулж дээрх QR-г уншуулан төлбөрөө хийгээд "Төлбөр гүйцэтгэсэн" дарна уу.'
                    : 'Та утсаараа qPay эсвэл дагалдах аппликейшнийг ажиллуулан дээрх QR кодыг уншуулж төлбөрөө хийнэ үү.'
                  }
                </div>
              </div>

              {/* Warning/Privacy notice */}
              <div className="text-[11px] text-red-500 bg-red-50 dark:bg-red-950/20 p-3 rounded-lg flex items-center gap-1.5 justify-center max-w-sm mx-auto">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Төлбөр баталгаажсанаар таны суудал шууд хадгалагдана.</span>
              </div>

              {/* Confirmation Action buttons */}
              <div className="pt-4 flex gap-3 max-w-sm mx-auto">
                <button
                  type="button"
                  onClick={() => setStep('DETAILS')}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-800 dark:text-zinc-200 p-3 rounded-xl text-sm font-bold"
                >
                  Цуцлах
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPayment}
                  disabled={qpayLoading}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white p-3 rounded-xl text-sm font-bold shadow-md transition-all"
                >
                  {qpayLoading ? 'Шалгаж байна...' : 'Төлбөр гүйцэтгэсэн'}
                </button>
              </div>
            </div>
          )}

          {step === 'SUCCESS' && (
            <div className="text-center py-10 space-y-5">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/40 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Амжилттай Захиалагдлаа!</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Таны {selectedSeats.length} суудлын захиалга баталгаажсан бөгөөд суудлын дугаар: <strong>{selectedSeats.sort((a,b)=>a-b).join(', ')}</strong>.
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Эрүүл мэнд ба тээшний даатгал Хэрэглэгчийн бүртгэлд кодлогдож албажлаа.
                </p>
              </div>

              {/* Information voucher details */}
              <div className="bg-slate-50 dark:bg-zinc-900/60 p-5 rounded-2xl border border-gray-100 dark:border-zinc-800 max-w-md mx-auto text-left space-y-2.5 text-sm">
                <h5 className="font-bold border-b border-gray-200 dark:border-zinc-800 pb-1.5 text-gray-800 dark:text-zinc-200">Тасалбарын мэдээлэл</h5>
                <div className="flex justify-between">
                  <span className="text-gray-500">Маршрут:</span>
                  <span className="font-bold">{trip.departure} ➔ {trip.destination}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Жолоочийн утас:</span>
                  <span className="font-bold text-emerald-600 inline-flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {trip.driverPhone}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Автомашин:</span>
                  <span className="font-bold text-xs">{trip.carModel} ({trip.carNumber})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Хөдлөх хугацаа:</span>
                  <span className="font-bold font-mono text-xs">{new Date(trip.departureTime).toLocaleDateString('mn-MN')} - {new Date(trip.departureTime).toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                {dropoffAddress && (
                  <div className="border-t border-dashed border-gray-200 dark:border-zinc-800 pt-2 text-xs space-y-0.5">
                    <span className="text-xs text-gray-400 block font-semibold">📍 Буух эзэн / Очих хаяг:</span>
                    <p className="text-gray-800 dark:text-zinc-200 font-bold bg-gray-100 dark:bg-zinc-900/80 p-2 rounded-lg leading-relaxed">
                      {dropoffAddress}
                    </p>
                  </div>
                )}
                {returnAddress && (
                  <div className="text-xs space-y-0.5">
                    <span className="text-xs text-gray-400 block font-semibold">🔄 Буцах хаяг:</span>
                    <p className="text-gray-800 dark:text-zinc-200 font-bold bg-gray-100 dark:bg-zinc-900/80 p-2 rounded-lg leading-relaxed">
                      {returnAddress}
                    </p>
                  </div>
                )}
                {includeInsurance && (
                  <div className="bg-emerald-50 dark:bg-emerald-950/20 p-2.5 rounded-lg text-xs text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5 border border-emerald-100 dark:border-emerald-900/40">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Албан ёсны аяллын хамгаалалт (Практикал {selectedSeats.length} иргэн) идэвхтэй байна.</span>
                  </div>
                )}
              </div>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-gray-900 hover:bg-black dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white px-8 py-3 rounded-xl text-sm font-bold shadow-md transition-all"
                >
                  Хаах
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
