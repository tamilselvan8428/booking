import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Calendar, 
  ShieldAlert, 
  ChevronLeft, 
  CheckCircle,
  Tag,
  Users,
  MessageSquare,
  AlertCircle
} from 'lucide-react';

interface Offer {
  id: string;
  business_id: string;
  title: string;
  description: string;
  category: string;
  original_price: number;
  offer_price: number;
  discount_percentage: number;
  start_date: string;
  end_date: string;
  terms_and_conditions: string;
  status: string;
  business_name: string;
  business_type: string;
  business_logo: string;
  business_phone: string;
  business_email: string;
  business_address: string;
  business_city: string;
}

interface Slot {
  id: string;
  offer_id: string;
  slot_date: string;
  start_time: string;
  end_time: string;
  capacity: number;
  booked_count: number;
  status: string; // Available, Full, Closed, Expired, Cancelled
}

// Live Countdown Timer
const CountdownTimer: React.FC<{ endDate: string }> = ({ endDate }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      const difference = +new Date(endDate) - +new Date();
      if (difference <= 0) {
        clearInterval(interval);
        return;
      }
      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [endDate]);

  return (
    <div className="flex gap-3 text-center">
      <div className="bg-slate-50 dark:bg-slate-800 p-2 px-3 rounded-lg border border-slate-100 dark:border-slate-800">
        <span className="text-lg font-bold block text-violet-600 dark:text-violet-400">{timeLeft.days}</span>
        <span className="text-[10px] uppercase text-slate-400 font-semibold">Days</span>
      </div>
      <div className="bg-slate-50 dark:bg-slate-800 p-2 px-3 rounded-lg border border-slate-100 dark:border-slate-800">
        <span className="text-lg font-bold block text-violet-600 dark:text-violet-400">{timeLeft.hours}</span>
        <span className="text-[10px] uppercase text-slate-400 font-semibold">Hrs</span>
      </div>
      <div className="bg-slate-50 dark:bg-slate-800 p-2 px-3 rounded-lg border border-slate-100 dark:border-slate-800">
        <span className="text-lg font-bold block text-violet-600 dark:text-violet-400">{timeLeft.minutes}</span>
        <span className="text-[10px] uppercase text-slate-400 font-semibold">Mins</span>
      </div>
      <div className="bg-slate-50 dark:bg-slate-800 p-2 px-3 rounded-lg border border-slate-100 dark:border-slate-800">
        <span className="text-lg font-bold block text-violet-600 dark:text-violet-400">{timeLeft.seconds}</span>
        <span className="text-[10px] uppercase text-slate-400 font-semibold">Secs</span>
      </div>
    </div>
  );
};

export const PublicOfferDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [offer, setOffer] = useState<Offer | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Booking Modal State
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [peopleCount, setPeopleCount] = useState('1');
  const [specialNote, setSpecialNote] = useState('');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchOfferDetails(id);
    }
  }, [id]);

  const fetchOfferDetails = async (offerId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const [offerRes, slotsRes] = await Promise.all([
        api.get(`/offers/${offerId}`),
        api.get(`/offers/${offerId}/slots`)
      ]);

      setOffer(offerRes.data);
      // Only show slots that are not cancelled or expired
      const todayStr = new Date().toISOString().split('T')[0];
      const activeSlots = slotsRes.data.filter((s: Slot) => {
        const slotDateStr = new Date(s.slot_date).toISOString().split('T')[0];
        return s.status !== 'Cancelled' && slotDateStr >= todayStr;
      });
      setSlots(activeSlots);
    } catch (err: any) {
      console.error(err);
      setError('Offer not found or database offline.');
    } finally {
      setLoading(false);
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !selectedSlotId || !offer) return;

    setBookingError(null);
    setBookingLoading(true);

    const selectedSlot = slots.find(s => s.id === selectedSlotId);
    if (!selectedSlot) return;

    const people = parseInt(peopleCount);
    const availableSeats = selectedSlot.capacity - selectedSlot.booked_count;

    if (people > availableSeats) {
      setBookingError(`Only ${availableSeats} seat(s) remaining in this slot.`);
      setBookingLoading(false);
      return;
    }

    try {
      const bookingData = {
        offer_id: id,
        slot_id: selectedSlotId,
        customer_name: custName,
        customer_phone: custPhone,
        customer_email: custEmail,
        people_count: people,
        special_note: specialNote
      };

      const res = await api.post('/bookings', bookingData);
      
      // Redirect to confirmation screen with details!
      navigate('/confirmation', { state: { booking: res.data } });
    } catch (err: any) {
      setBookingError(err.response?.data?.message || 'Booking process failed. Enforce capacity bounds.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 dark:text-slate-400 font-medium">Fetching offer configurations...</p>
      </div>
    );
  }

  if (error || !offer) {
    return (
      <div className="max-w-md mx-auto py-12 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">Deactivated Campaign</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          This promotional link is no longer active, or the offer is currently unavailable.
        </p>
        <Link to="/" className="text-sm font-semibold text-violet-600 hover:text-violet-500 block">
          Return to Catalogue
        </Link>
      </div>
    );
  }

  const selectedSlot = slots.find(s => s.id === selectedSlotId);

  return (
    <div className="space-y-8">
      {/* Back navigation */}
      <Link 
        to="/" 
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to Catalogue
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Detail Specs */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm transition-colors space-y-6">
            <div className="space-y-3">
              <span className="inline-flex text-[11px] font-extrabold tracking-wider uppercase text-violet-600 bg-violet-50 dark:bg-violet-950/30 dark:text-violet-400 px-2.5 py-1 rounded-md">
                {offer.category}
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 leading-snug">
                {offer.title}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {offer.description || 'Enjoy premium promotional services with live seat checks.'}
              </p>
            </div>

            {/* Price tag */}
            <div className="border-y border-slate-100 dark:border-slate-800 py-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Exclusive Price</span>
                <span className="text-3xl font-black text-slate-800 dark:text-slate-100">
                  ₹{offer.offer_price}
                  <span className="line-through text-slate-400 text-sm font-normal ml-2">₹{offer.original_price}</span>
                </span>
              </div>
              <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-extrabold px-3 py-1.5 rounded-lg text-sm">
                Save {offer.discount_percentage}% instantly
              </span>
            </div>

            {/* Slot Selection */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                1. Select Available Booking Slot
              </h3>
              {slots.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {slots.map((slot) => {
                    const isSelected = selectedSlotId === slot.id;
                    const seatsLeft = slot.capacity - slot.booked_count;
                    const isFull = seatsLeft <= 0;

                    return (
                      <button
                        key={slot.id}
                        disabled={isFull}
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`p-4 border text-left rounded-2xl flex flex-col justify-between gap-2.5 transition-all ${
                          isFull 
                            ? 'opacity-40 border-slate-100 bg-slate-50 cursor-not-allowed dark:border-slate-800/40 dark:bg-slate-900/10' 
                            : isSelected
                              ? 'border-violet-600 bg-violet-50/20 ring-1 ring-violet-600 dark:border-violet-500'
                              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/20 dark:bg-slate-900/20'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-violet-600" />
                            {new Date(slot.slot_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', weekday: 'short' })}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            isFull 
                              ? 'bg-rose-100 text-rose-800' 
                              : isSelected
                                ? 'bg-violet-600 text-white'
                                : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                          }`}>
                            {isFull ? 'Sold Out' : isSelected ? 'Selected' : 'Available'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700 dark:text-slate-300">
                          <Clock className="w-4 h-4 text-slate-400" />
                          {slot.start_time} — {slot.end_time}
                        </div>
                        <span className="text-[11px] text-slate-400 font-semibold block">
                          {isFull ? 'No seats left' : `${seatsLeft} seats remaining`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl text-center border border-slate-100 dark:border-slate-800">
                  No active booking slots configured for this campaign.
                </p>
              )}
            </div>

            {/* Terms and conditions */}
            <div className="space-y-2 bg-slate-50 dark:bg-slate-800/30 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/60">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Terms & Conditions</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {offer.terms_and_conditions || 'Deal is only valid for the selected slot and date. Subject to provider verify logs.'}
              </p>
            </div>

          </div>
        </div>

        {/* Right Column: Sidebar info & CTA */}
        <div className="space-y-6">
          {/* Expiry block */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4 transition-colors">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Campaign Time Remaining</h3>
            <CountdownTimer endDate={offer.end_date} />
          </div>

          {/* Business specs card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5 transition-colors">
            <div className="flex items-center gap-3">
              {offer.business_logo ? (
                <img src={offer.business_logo} alt="Logo" className="w-12 h-12 rounded-xl object-cover" />
              ) : (
                <div className="w-12 h-12 bg-violet-600 text-white rounded-xl flex items-center justify-center font-bold">
                  {offer.business_name.charAt(0)}
                </div>
              )}
              <div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100 leading-snug">{offer.business_name}</h3>
                <span className="text-xs text-slate-400">{offer.business_type}</span>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-500 dark:text-slate-400 font-semibold border-t border-slate-100 dark:border-slate-800 pt-4">
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-violet-600 flex-shrink-0" />
                {offer.business_address}, {offer.business_city}
              </span>
              <span className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-violet-600 flex-shrink-0" />
                {offer.business_phone}
              </span>
              <span className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-violet-600 flex-shrink-0" />
                {offer.business_email}
              </span>
            </div>
          </div>

          {/* Booking CTA Button */}
          <button
            disabled={!selectedSlotId}
            onClick={() => setIsBookingModalOpen(true)}
            className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold py-4 rounded-2xl shadow-xl transition-all duration-150 transform active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-center block"
          >
            {selectedSlotId ? 'Continue to Booking' : 'Select a Slot to Continue'}
          </button>
        </div>

      </div>

      {/* BOOKING FLOW FORM MODAL */}
      {isBookingModalOpen && selectedSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsBookingModalOpen(false)} />
          <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-6">
            
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Reserve Campaign Slot</h3>
              <p className="text-xs text-slate-400 mt-1">
                Fill in your coordinates to complete the seat reservation.
              </p>
            </div>

            {/* Selected Summary */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl space-y-1">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">{offer.title}</span>
              <span className="text-[11px] text-slate-400 font-semibold block flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> 
                {new Date(selectedSlot.slot_date).toLocaleDateString()} ({selectedSlot.start_time} - {selectedSlot.end_time})
              </span>
            </div>

            {bookingError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{bookingError}</span>
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Your Full Name</label>
                <input
                  type="text" required value={custName} onChange={(e) => setCustName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs"
                  placeholder="e.g. Jane Doe"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Phone Number</label>
                <input
                  type="tel" required value={custPhone} onChange={(e) => setCustPhone(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs"
                  placeholder="e.g. +91 98765 43210"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Email Address (Optional)</label>
                <input
                  type="email" value={custEmail} onChange={(e) => setCustEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs"
                  placeholder="e.g. jane@email.com"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Number of People</label>
                  <input
                    type="number" min="1" max={selectedSlot.capacity - selectedSlot.booked_count} required
                    value={peopleCount} onChange={(e) => setPeopleCount(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Price Per Person</label>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs font-bold text-slate-800 dark:text-slate-200">
                    ₹{offer.offer_price}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Special Notes (Optional)</label>
                <textarea
                  value={specialNote} onChange={(e) => setSpecialNote(e.target.value)} rows={2}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs"
                  placeholder="Any specific instructions..."
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button" onClick={() => setIsBookingModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-500 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit" disabled={bookingLoading}
                  className="px-6 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs shadow-md disabled:opacity-50"
                >
                  {bookingLoading ? 'Processing...' : 'Confirm Seat Reservation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
