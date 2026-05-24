import React from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import { 
  CheckCircle, 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  MapPin, 
  Printer, 
  ChevronRight,
  Sparkles
} from 'lucide-react';

export const Confirmation: React.FC = () => {
  const location = useLocation();
  const state = location.state as { booking: any } | null;

  if (!state || !state.booking) {
    return <Navigate to="/" replace />;
  }

  const { booking } = state;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${booking.booking_reference}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-xl mx-auto py-8 space-y-8 animate-fade-in print:bg-white print:p-0">
      
      {/* Visual Header */}
      <div className="text-center space-y-2 print:hidden">
        <div className="inline-flex p-3 bg-emerald-500/10 text-emerald-600 rounded-full border border-emerald-500/20">
          <CheckCircle className="w-8 h-8 animate-pulse" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Reservation Confirmed!</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Show this digital receipt at the business counter upon arrival.
        </p>
      </div>

      {/* Booking Receipt Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-lg print:border-none print:shadow-none transition-colors">
        
        {/* Ticket Top */}
        <div className="p-6 md:p-8 bg-gradient-to-tr from-violet-600 to-indigo-600 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-violet-200 block">Digital Check-in Code</span>
            <span className="text-2xl font-black font-mono tracking-wider">{booking.booking_reference}</span>
          </div>
          <span className="bg-white/20 text-white font-extrabold px-3 py-1.5 rounded-lg text-xs uppercase tracking-wider">
            {booking.status}
          </span>
        </div>

        {/* Ticket Details */}
        <div className="p-6 md:p-8 space-y-6">
          {/* Details list */}
          <div className="space-y-4 text-sm">
            <div>
              <span className="text-slate-400 text-xs block font-bold uppercase">Customer Name</span>
              <span className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2 mt-1">
                <User className="w-4 h-4 text-slate-400" /> {booking.customer_name}
              </span>
            </div>

            <div>
              <span className="text-slate-400 text-xs block font-bold uppercase">Reserved Deal Package</span>
              <span className="font-bold text-slate-800 dark:text-slate-100 block mt-1">
                {booking.offer_title}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-400 text-xs block font-bold uppercase">Date</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2 mt-1">
                  <Calendar className="w-4 h-4 text-slate-400" /> 
                  {new Date(booking.slot_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-xs block font-bold uppercase">Time Slot</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2 mt-1">
                  <Clock className="w-4 h-4 text-slate-400" /> {booking.start_time} - {booking.end_time}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-400 text-xs block font-bold uppercase">Guests</span>
                <span className="font-bold text-slate-800 dark:text-slate-100 block mt-1">
                  {booking.people_count} Person(s)
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-xs block font-bold uppercase">Business Provider</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100 block mt-1">
                  {booking.business_name}
                </span>
              </div>
            </div>

            {booking.special_note && (
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-2xl">
                <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Special instructions</span>
                <p className="text-xs italic text-slate-600 dark:text-slate-300">"{booking.special_note}"</p>
              </div>
            )}
          </div>

          {/* QR Code container */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-6 flex flex-col items-center justify-center gap-4">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block"> ডিজিটাল টিকিট চেক-ইন কিউআর কোড </span>
            <div className="p-4 bg-white border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm transition-all">
              <img 
                src={qrUrl} 
                alt="Digital Check-in QR Code" 
                className="w-44 h-44" 
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-[10px] max-w-xs text-center leading-relaxed">
              Show this QR code at the counter. The business admin will scan it to verify and update booking status instantly.
            </p>
          </div>
        </div>

      </div>

      {/* CTAs */}
      <div className="flex flex-col sm:flex-row gap-4 print:hidden">
        <button
          onClick={handlePrint}
          className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center gap-2 transition-all"
        >
          <Printer className="w-5 h-5" />
          Print Receipt
        </button>
        <Link
          to="/"
          className="flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-2xl shadow-xl flex items-center justify-center gap-2 transition-all transform active:scale-95 text-center"
        >
          <Sparkles className="w-5 h-5 animate-spin" />
          Back to Offers Catalog
        </Link>
      </div>

    </div>
  );
};
