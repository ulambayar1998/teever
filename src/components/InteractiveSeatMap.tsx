import React from 'react';
import { Armchair } from 'lucide-react';

interface InteractiveSeatMapProps {
  totalSeats: number;
  selectedSeats: number[];
  onChangeSelectedSeats: (seats: number[]) => void;
  bookedSeats: number[]; // seats already taken
}

export default function InteractiveSeatMap({
  totalSeats,
  selectedSeats,
  onChangeSelectedSeats,
  bookedSeats,
}: InteractiveSeatMapProps) {
  // Generate seats array indices from 1 to totalSeats
  const seats = Array.from({ length: totalSeats }, (_, i) => i + 1);

  const toggleSeat = (seatNum: number) => {
    if (bookedSeats.includes(seatNum)) return; // Already booked

    if (selectedSeats.includes(seatNum)) {
      onChangeSelectedSeats(selectedSeats.filter((s) => s !== seatNum));
    } else {
      onChangeSelectedSeats([...selectedSeats, seatNum]);
    }
  };

  // Determine layout based on capacity
  const isLargeVan = totalSeats > 8;
  const isMediumVan = totalSeats > 5 && totalSeats <= 8;

  return (
    <div className="bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 mb-5" id="seat-map-wrapper">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">Суудал сонгох (Автомашины бүдүүвч)</h4>
        <div className="flex gap-4 text-xs">
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 bg-white dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded block"></span>
            <span className="text-gray-600 dark:text-gray-400">Сул</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 bg-emerald-500 rounded block animate-pulse"></span>
            <span className="text-gray-600 dark:text-gray-400">Сонгосон</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 bg-gray-300 dark:bg-zinc-700 rounded block"></span>
            <span className="text-gray-600 dark:text-gray-400">Захиалагдсан</span>
          </div>
        </div>
      </div>

      {/* Car/Van Wireframe cabin */}
      <div className="max-w-[280px] mx-auto border-2 border-gray-300 dark:border-zinc-700 rounded-t-[40px] rounded-b-xl p-4 bg-white dark:bg-zinc-950 shadow-inner relative">
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-1.5 bg-gray-300 dark:bg-zinc-700 rounded-full"></div>
        
        {/* Dashboard Indicator */}
        <div className="text-center text-[10px] text-gray-400 font-mono tracking-wider mb-6 pb-2 border-b border-gray-100 dark:border-zinc-900 mt-2">
          КАБИН / УРД ТАЛ
        </div>

        {/* Seat Layout Grid */}
        <div className="grid grid-cols-3 gap-y-4 gap-x-2">
          {/* Driver Seat & Front Passenger Seat */}
          <div className="flex justify-center flex-col items-center">
            {/* Driver Indicator */}
            <div className="w-10 h-10 bg-slate-100 dark:bg-zinc-800 rounded-lg flex items-center justify-center text-[10px] text-gray-500 font-bold border border-slate-200 dark:border-zinc-700" title="Жолооч">
              Жолооч
            </div>
          </div>
          {/* Spacer */}
          <div></div>
          
          {/* Front Seat Case */}
          <button
            onClick={() => toggleSeat(1)}
            disabled={bookedSeats.includes(1)}
            type="button"
            className={`w-10 h-10 rounded-lg flex flex-col items-center justify-center border transition-all cursor-pointer mx-auto ${
              bookedSeats.includes(1)
                ? 'bg-gray-200 dark:bg-zinc-800 border-gray-300 text-gray-400 dark:text-zinc-600 cursor-not-allowed'
                : selectedSeats.includes(1)
                ? 'bg-emerald-500 border-emerald-600 text-white shadow-md'
                : 'bg-white dark:bg-zinc-900 border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-zinc-300 hover:border-gray-400'
            }`}
          >
            <Armchair className="w-5 h-5" />
            <span className="text-[9px] font-mono">1</span>
          </button>

          {/* Regular Rows */}
          {seats.slice(1).map((seatNum) => {
            const isBooked = bookedSeats.includes(seatNum);
            const isSelected = selectedSeats.includes(seatNum);

            // Row structural styling: 3 columns with middle lane empty sometimes
            const isWalkerLane = (seatNum % 3 === 0 && !isLargeVan);

            return (
              <React.Fragment key={seatNum}>
                {isWalkerLane && <div></div>}
                <button
                  onClick={() => toggleSeat(seatNum)}
                  disabled={isBooked}
                  type="button"
                  className={`w-10 h-10 rounded-lg flex flex-col items-center justify-center border transition-all cursor-pointer mx-auto ${
                    isBooked
                      ? 'bg-gray-200 dark:bg-zinc-800 border-gray-300 text-gray-400 dark:text-zinc-600 cursor-not-allowed'
                      : isSelected
                      ? 'bg-emerald-500 border-emerald-600 text-white shadow-md animate-scale'
                      : 'bg-white dark:bg-zinc-900 border-gray-300 dark:border-zinc-700 text-gray-700 dark:text-zinc-300 hover:border-gray-400'
                  }`}
                >
                  <Armchair className="w-5 h-5" />
                  <span className="text-[9px] font-mono">{seatNum}</span>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>
      
      <div className="mt-4 text-xs text-gray-500 text-center">
        {selectedSeats.length > 0 ? (
          <span className="text-emerald-600 dark:text-emerald-400 font-medium">
            Сонгосон суудал: {selectedSeats.sort((a,b)=>a-b).join(', ')} ({selectedSeats.length} суудал)
          </span>
        ) : (
          <span>Зорчих суудлаа дээрх бүдүүвчээс сонгоно уу.</span>
        )}
      </div>
    </div>
  );
}
