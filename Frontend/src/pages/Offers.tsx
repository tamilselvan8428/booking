import React, { useEffect, useState } from 'react';
import api from '../api';
import { 
  Tag, 
  Plus, 
  Trash2, 
  Edit3, 
  Clock, 
  Calendar, 
  AlertCircle, 
  CheckCircle2, 
  Layers, 
  Users,
  Copy,
  ChevronDown,
  ChevronUp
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
  max_booking_per_customer: number;
  terms_and_conditions: string;
  status: string; // Draft, Active, Paused, Expired, Cancelled
  business_name?: string;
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

export const Offers: React.FC = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Expanded Offer ID for viewing/editing slots
  const [expandedOfferId, setExpandedOfferId] = useState<string | null>(null);
  const [offerSlots, setOfferSlots] = useState<Slot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  // Offer Modal State
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  
  // Offer Form Fields
  const [offerTitle, setOfferTitle] = useState('');
  const [offerDesc, setOfferDesc] = useState('');
  const [offerCat, setOfferCat] = useState('');
  const [origPrice, setOrigPrice] = useState('');
  const [offPrice, setOffPrice] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [maxBooking, setMaxBooking] = useState('1');
  const [terms, setTerms] = useState('');
  const [offerStatus, setOfferStatus] = useState('Draft');

  // Slot Modal State
  const [isSlotModalOpen, setIsSlotModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<Slot | null>(null);
  const [slotDate, setSlotDate] = useState('');
  const [slotStart, setSlotStart] = useState('10:00');
  const [slotEnd, setSlotEnd] = useState('11:00');
  const [slotCap, setSlotCap] = useState('10');
  const [slotStatus, setSlotStatus] = useState('Available');

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    try {
      setLoading(true);
      // Fetch the business first to associate IDs
      const bizRes = await api.get('/business');
      if (bizRes.data && bizRes.data.length > 0) {
        const biz = bizRes.data[0];
        setBusinessId(biz.id);
        
        // Fetch offers
        const offersRes = await api.get('/offers');
        setOffers(offersRes.data);
      } else {
        setError('Please create a Business Profile in settings first.');
      }
    } catch (err: any) {
      console.error('Error fetching offers:', err);
      setError('Failed to fetch promotional offers.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSlots = async (offerId: string) => {
    try {
      setSlotsLoading(true);
      const res = await api.get(`/offers/${offerId}/slots`);
      setOfferSlots(res.data);
    } catch (err: any) {
      console.error('Error fetching slots:', err);
      setSuccess(null);
      setError('Failed to retrieve slots for this offer.');
    } finally {
      setSlotsLoading(false);
    }
  };

  const toggleExpandOffer = (offerId: string) => {
    if (expandedOfferId === offerId) {
      setExpandedOfferId(null);
      setOfferSlots([]);
    } else {
      setExpandedOfferId(offerId);
      fetchSlots(offerId);
    }
  };

  // OFFER LOGICS
  const openCreateOfferModal = () => {
    setEditingOffer(null);
    setOfferTitle('');
    setOfferDesc('');
    setOfferCat('General');
    setOrigPrice('');
    setOffPrice('');
    
    const today = new Date().toISOString().split('T')[0];
    setStartDate(today);
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);
    setEndDate(thirtyDaysLater.toISOString().split('T')[0]);
    
    setMaxBooking('1');
    setTerms('Standard terms apply. No refund after reservation is verified.');
    setOfferStatus('Active');
    
    setError(null);
    setIsOfferModalOpen(true);
  };

  const openEditOfferModal = (offer: Offer) => {
    setEditingOffer(offer);
    setOfferTitle(offer.title);
    setOfferDesc(offer.description);
    setOfferCat(offer.category);
    setOrigPrice(offer.original_price.toString());
    setOffPrice(offer.offer_price.toString());
    
    // Formatting date to yyyy-MM-dd
    setStartDate(new Date(offer.start_date).toISOString().split('T')[0]);
    setEndDate(new Date(offer.end_date).toISOString().split('T')[0]);
    
    setMaxBooking(offer.max_booking_per_customer.toString());
    setTerms(offer.terms_and_conditions);
    setOfferStatus(offer.status);
    
    setError(null);
    setIsOfferModalOpen(true);
  };

  const handleOfferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessId) return;

    const op = parseFloat(origPrice);
    const fp = parseFloat(offPrice);

    if (fp >= op) {
      setError('Offer price must be strictly less than original price.');
      return;
    }

    try {
      const offerData = {
        business_id: businessId,
        title: offerTitle,
        description: offerDesc,
        category: offerCat,
        original_price: op,
        offer_price: fp,
        start_date: startDate,
        end_date: endDate,
        max_booking_per_customer: parseInt(maxBooking),
        terms_and_conditions: terms,
        status: offerStatus
      };

      if (editingOffer) {
        await api.put(`/offers/${editingOffer.id}`, offerData);
        setSuccess('Campaign offer updated successfully!');
      } else {
        await api.post('/offers', offerData);
        setSuccess('New campaign offer created!');
      }

      setIsOfferModalOpen(false);
      fetchOffers();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error processing campaign offer.');
    }
  };

  const handleDuplicateOffer = async (offer: Offer) => {
    try {
      const duplicatedData = {
        business_id: offer.business_id,
        title: `${offer.title} (Copy)`,
        description: offer.description,
        category: offer.category,
        original_price: offer.original_price,
        offer_price: offer.offer_price,
        start_date: new Date().toISOString().split('T')[0],
        end_date: offer.end_date,
        max_booking_per_customer: offer.max_booking_per_customer,
        terms_and_conditions: offer.terms_and_conditions,
        status: 'Draft'
      };

      await api.post('/offers', duplicatedData);
      setSuccess('Offer duplicated as Draft!');
      fetchOffers();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error(err);
      setError('Failed to duplicate offer.');
    }
  };

  const handleDeleteOffer = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this offer and all its booking slots?')) return;

    try {
      await api.delete(`/offers/${id}`);
      setSuccess('Campaign deleted successfully.');
      fetchOffers();
      if (expandedOfferId === id) setExpandedOfferId(null);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError('Failed to delete offer.');
    }
  };

  // SLOT LOGICS
  const openCreateSlotModal = () => {
    if (!expandedOfferId) return;
    setEditingSlot(null);
    setSlotDate(new Date().toISOString().split('T')[0]);
    setSlotStart('12:00');
    setSlotEnd('14:00');
    setSlotCap('10');
    setSlotStatus('Available');
    setIsSlotModalOpen(true);
  };

  const openEditSlotModal = (slot: Slot) => {
    setEditingSlot(slot);
    setSlotDate(new Date(slot.slot_date).toISOString().split('T')[0]);
    setSlotStart(slot.start_time);
    setSlotEnd(slot.end_time);
    setSlotCap(slot.capacity.toString());
    setSlotStatus(slot.status);
    setIsSlotModalOpen(true);
  };

  const handleSlotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expandedOfferId) return;

    try {
      const slotData = {
        offer_id: expandedOfferId,
        slot_date: slotDate,
        start_time: slotStart,
        end_time: slotEnd,
        capacity: parseInt(slotCap),
        status: slotStatus
      };

      if (editingSlot) {
        await api.put(`/slots/${editingSlot.id}`, slotData);
        setSuccess('Slot capacity updated successfully!');
      } else {
        await api.post('/slots', slotData);
        setSuccess('New slot allocated successfully!');
      }

      setIsSlotModalOpen(false);
      fetchSlots(expandedOfferId);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error configuring slot.');
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    if (!window.confirm('Delete this time slot? This cannot be undone.')) return;

    try {
      await api.delete(`/slots/${slotId}`);
      setSuccess('Slot deleted.');
      if (expandedOfferId) fetchSlots(expandedOfferId);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError('Failed to delete slot.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 dark:text-slate-400 font-medium">Fetching promotional offers...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Offer Slot Campaigns</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Create promotional deal packages and manage individual booking time slots.
          </p>
        </div>
        <button
          onClick={openCreateOfferModal}
          className="bg-violet-600 hover:bg-violet-500 text-white font-semibold px-5 py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all duration-150 transform active:scale-95 self-start"
        >
          <Plus className="w-5 h-5" />
          Create New Offer
        </button>
      </div>

      {/* Notifications */}
      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span className="font-semibold text-sm">{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-semibold text-sm">{error}</span>
        </div>
      )}

      {/* Offers List */}
      <div className="space-y-4">
        {offers.length > 0 ? (
          offers.map((offer) => {
            const isExpanded = expandedOfferId === offer.id;
            return (
              <div 
                key={offer.id} 
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm transition-colors duration-200"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  {/* Info block */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                        {offer.title}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-100 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400">
                        {offer.category}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        offer.status === 'Active' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' :
                        offer.status === 'Draft' ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400' :
                        offer.status === 'Paused' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400' :
                        'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
                      }`}>
                        {offer.status}
                      </span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm max-w-2xl">
                      {offer.description || 'No description provided.'}
                    </p>
                    <div className="flex items-center gap-6 text-xs text-slate-400 font-semibold flex-wrap">
                      <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                        <Calendar className="w-4 h-4" />
                        {new Date(offer.start_date).toLocaleDateString()} — {new Date(offer.end_date).toLocaleDateString()}
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        Price: ₹{offer.offer_price} <span className="line-through text-slate-400 ml-1">₹{offer.original_price}</span> ({offer.discount_percentage}% Off)
                      </span>
                      <span>Max book per phone: {offer.max_booking_per_customer}</span>
                    </div>
                  </div>

                  {/* Actions Block */}
                  <div className="flex items-center gap-3 self-end lg:self-center">
                    <button
                      onClick={() => handleDuplicateOffer(offer)}
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      title="Duplicate"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openEditOfferModal(offer)}
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteOffer(offer.id)}
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => toggleExpandOffer(offer.id)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 text-sm font-bold text-slate-700 dark:text-slate-300 transition-all"
                    >
                      Slots
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Slots Subsection */}
                {isExpanded && (
                  <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800/80 space-y-4 animate-slide-down">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Layers className="w-4 h-4 text-violet-500" /> Active Booking Slots
                      </h4>
                      <button
                        onClick={openCreateSlotModal}
                        className="text-xs bg-violet-50 hover:bg-violet-100 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400 font-bold px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Allocate New Slot
                      </button>
                    </div>

                    {slotsLoading ? (
                      <div className="text-center py-4 text-xs text-slate-400">Loading slots details...</div>
                    ) : offerSlots.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {offerSlots.map((slot) => (
                          <div 
                            key={slot.id} 
                            className="p-4 border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 rounded-xl space-y-3 flex flex-col justify-between"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-violet-600" />
                                {new Date(slot.slot_date).toLocaleDateString()}
                              </span>
                              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                                slot.status === 'Available' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' :
                                slot.status === 'Full' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/30 dark:text-rose-400' :
                                'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-400'
                              }`}>
                                {slot.status}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                              <Clock className="w-4 h-4 text-slate-400" />
                              {slot.start_time} — {slot.end_time}
                            </div>
                            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
                              <span className="flex items-center gap-1">
                                <Users className="w-3.5 h-3.5 text-slate-400" /> Capacity: {slot.capacity} seats
                              </span>
                              <span className="font-bold text-violet-600 dark:text-violet-400">
                                {slot.booked_count} Booked
                              </span>
                            </div>
                            <div className="flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-2.5 mt-1">
                              <button
                                onClick={() => openEditSlotModal(slot)}
                                className="p-1 rounded text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteSlot(slot.id)}
                                className="p-1 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center py-6 text-slate-400 text-xs">
                        No time slots configured. Set up time frames to make this offer bookable publicly.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400">
            <Tag className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <h3 className="font-bold text-lg text-slate-700 dark:text-slate-300">No Campaigns Yet</h3>
            <p className="text-sm mt-1 max-w-md mx-auto">
              Ready to attract customers? Create your first slot-based promotional offer in seconds!
            </p>
          </div>
        )}
      </div>

      {/* CREATE/EDIT OFFER MODAL */}
      {isOfferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsOfferModalOpen(false)} />
          <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-2xl rounded-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6">
              {editingOffer ? 'Modify Campaign Offer' : 'Launch New Campaign Offer'}
            </h3>
            
            <form onSubmit={handleOfferSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Offer Title</label>
                <input
                  type="text" required value={offerTitle} onChange={(e) => setOfferTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                  placeholder="e.g. Happy Hour Gym Slot"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Description</label>
                <textarea
                  value={offerDesc} onChange={(e) => setOfferDesc(e.target.value)} rows={3}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                  placeholder="Summarize the deal features..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Category</label>
                  <input
                    type="text" required value={offerCat} onChange={(e) => setOfferCat(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                    placeholder="e.g. Gym Pass, Dining"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Max Bookings Per Customer</label>
                  <input
                    type="number" min="1" required value={maxBooking} onChange={(e) => setMaxBooking(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Original Price (₹)</label>
                  <input
                    type="number" required value={origPrice} onChange={(e) => setOrigPrice(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                    placeholder="499"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Offer Price (₹)</label>
                  <input
                    type="number" required value={offPrice} onChange={(e) => setOffPrice(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                    placeholder="99"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Start Date</label>
                  <input
                    type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">End Date</label>
                  <input
                    type="date" required value={endDate} onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Terms & Conditions</label>
                  <input
                    type="text" required value={terms} onChange={(e) => setTerms(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Status</label>
                  <select
                    value={offerStatus} onChange={(e) => setOfferStatus(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                    <option value="Paused">Paused</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button" onClick={() => setIsOfferModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-500 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold shadow-md"
                >
                  Publish Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE/EDIT SLOT MODAL */}
      {isSlotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsSlotModalOpen(false)} />
          <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6">
              {editingSlot ? 'Modify Booking Slot' : 'Allocate Booking Slot'}
            </h3>
            
            <form onSubmit={handleSlotSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Date</label>
                <input
                  type="date" required value={slotDate} onChange={(e) => setSlotDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Start Time (e.g. 15:00)</label>
                  <input
                    type="text" required value={slotStart} onChange={(e) => setSlotStart(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                    placeholder="15:00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">End Time (e.g. 17:00)</label>
                  <input
                    type="text" required value={slotEnd} onChange={(e) => setSlotEnd(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                    placeholder="17:00"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Capacity Seats</label>
                  <input
                    type="number" min="1" required value={slotCap} onChange={(e) => setSlotCap(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Status</label>
                  <select
                    value={slotStatus} onChange={(e) => setSlotStatus(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 text-sm"
                  >
                    <option value="Available">Available</option>
                    <option value="Closed">Closed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button" onClick={() => setIsSlotModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-500 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold shadow-md"
                >
                  Allocate Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
