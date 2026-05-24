import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { 
  Search, 
  MapPin, 
  Tag, 
  Clock, 
  Calendar, 
  ChevronRight,
  TrendingDown,
  Building2,
  Percent,
  SlidersHorizontal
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
  business_city: string;
}

// Live Countdown Timer Component
const ExpiryTimer: React.FC<{ endDate: string }> = ({ endDate }) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTime = () => {
      const difference = +new Date(endDate) - +new Date();
      if (difference <= 0) {
        setTimeLeft('Expired');
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);

      if (days > 1) {
        setTimeLeft(`${days}d ${hours}h left`);
      } else {
        setTimeLeft(`${hours}h ${minutes}m left`);
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 60000);
    return () => clearInterval(interval);
  }, [endDate]);

  return (
    <span className="flex items-center gap-1 text-[11px] font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/20 dark:text-rose-400 px-2 py-0.5 rounded-md">
      <Clock className="w-3.5 h-3.5" />
      {timeLeft}
    </span>
  );
};

export const PublicOffers: React.FC = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [bizType, setBizType] = useState('');
  const [category, setCategory] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [availOnly, setAvailOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  // Search state
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPublicOffers();
  }, [bizType, category, filterDate, priceMax, availOnly, sortBy]);

  const fetchPublicOffers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params: any = {
        public: 'true',
        sort_by: sortBy
      };

      if (bizType) params.business_type = bizType;
      if (category) params.category = category;
      if (filterDate) params.date = filterDate;
      if (priceMax) params.max_price = priceMax;
      if (availOnly) params.available_only = 'true';

      const res = await api.get('/offers', { params });
      setOffers(res.data);
    } catch (err: any) {
      console.error(err);
      setError('Failed to retrieve promotional offer catalog.');
    } finally {
      setLoading(false);
    }
  };

  // Client-side search filtering
  const searchedOffers = offers.filter(offer => 
    offer.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    offer.business_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    offer.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Banner Hero */}
      <div className="bg-gradient-to-tr from-violet-900 via-indigo-900 to-slate-900 rounded-3xl p-8 md:p-12 text-white relative overflow-hidden shadow-xl border border-white/5">
        <div className="absolute top-0 right-0 w-80 h-80 bg-violet-600/30 rounded-full blur-3xl" />
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="text-xs font-bold bg-white/10 backdrop-blur px-3 py-1 rounded-full text-violet-300 uppercase tracking-widest">
            Willovate Smart Deals
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">
            Reserve Premium Services at <span className="bg-gradient-to-r from-violet-300 to-indigo-300 bg-clip-text text-transparent">Unbeatable Prices</span>
          </h1>
          <p className="text-slate-300 text-sm md:text-base">
            Discover limited-time promotional slot offers from gyms, salons, clinics, turfs, and restaurants near you.
          </p>
        </div>
      </div>

      {/* Main Grid: Filters & Listing */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Column: Filters Panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 h-fit space-y-6 transition-colors shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-violet-500" /> Filters Panel
            </h3>
            <button 
              onClick={() => {
                setBizType(''); setCategory(''); setFilterDate(''); setPriceMax(''); setAvailOnly(false); setSearchTerm('');
              }}
              className="text-xs font-semibold text-violet-600 hover:text-violet-500"
            >
              Clear All
            </button>
          </div>

          <div className="space-y-4 text-sm">
            {/* Business Type */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1.5">Business Type</label>
              <select
                value={bizType}
                onChange={(e) => setBizType(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none"
              >
                <option value="">All Categories</option>
                <option value="Gym">Gym / Fitness</option>
                <option value="Restaurant">Restaurant / Dining</option>
                <option value="Salon">Salon / Spa</option>
                <option value="Clinic">Clinic / Health</option>
                <option value="Coaching">Coaching / Classes</option>
                <option value="Turf">Sports Turf</option>
                <option value="Other">Other Services</option>
              </select>
            </div>

            {/* Price Limit */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1.5">Max Price (₹)</label>
              <input
                type="number"
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                placeholder="e.g. 500"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none"
              />
            </div>

            {/* Date Filter */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1.5">Available Date</label>
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none"
              />
            </div>

            {/* Sorting */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1.5">Sort Catalogue By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:outline-none"
              >
                <option value="newest">Newest Deals</option>
                <option value="price_low">Lowest Price</option>
                <option value="discount_high">Highest Discount</option>
                <option value="expiring_soon">Expiring Soon</option>
              </select>
            </div>

            {/* Checkbox */}
            <div className="flex items-center gap-2 pt-2">
              <input
                id="availCheck"
                type="checkbox"
                checked={availOnly}
                onChange={(e) => setAvailOnly(e.target.checked)}
                className="w-4 h-4 text-violet-600 bg-slate-100 border-slate-300 rounded focus:ring-violet-500"
              />
              <label htmlFor="availCheck" className="text-slate-600 dark:text-slate-400 font-medium select-none">
                Show available seats only
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Listing */}
        <div className="lg:col-span-3 space-y-6">
          {/* Search bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:outline-none shadow-sm transition-colors"
              placeholder="Search by offer keywords, gym names, salon branches..."
            />
          </div>

          {/* Loading Renders */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[1, 2, 4].map(idx => (
                <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 space-y-4 animate-pulse">
                  <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-lg" />
                  <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-800 rounded-lg" />
                  <div className="h-20 bg-slate-100 dark:bg-slate-800 rounded-xl" />
                </div>
              ))}
            </div>
          ) : searchedOffers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {searchedOffers.map((offer) => (
                <div 
                  key={offer.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col justify-between"
                >
                  <div className="p-6 space-y-4">
                    {/* Brand header */}
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5" />
                        {offer.business_name} ({offer.business_type})
                      </span>
                      <ExpiryTimer endDate={offer.end_date} />
                    </div>

                    {/* Title */}
                    <div className="space-y-1">
                      <h3 className="text-md font-bold text-slate-800 dark:text-slate-100 leading-snug">
                        {offer.title}
                      </h3>
                      <span className="inline-flex text-[11px] font-bold text-violet-600 bg-violet-50 dark:bg-violet-950/30 dark:text-violet-400 px-2 py-0.5 rounded">
                        {offer.category}
                      </span>
                    </div>

                    {/* Desc */}
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                      {offer.description || 'Enjoy this customized deal from our provider. Limit 1 reservation per active user.'}
                    </p>

                    {/* Pricing */}
                    <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 p-3 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-slate-400 text-[10px] font-semibold uppercase block">Smart Deal</span>
                        <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100">
                          ₹{offer.offer_price}
                          <span className="line-through text-slate-400 text-xs font-normal ml-1.5">₹{offer.original_price}</span>
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400 px-2.5 py-1 rounded-lg">
                        <TrendingDown className="w-3.5 h-3.5" /> {offer.discount_percentage}% OFF
                      </span>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {offer.business_city}
                    </span>
                    <Link
                      to={`/offers/${offer.id}`}
                      className="bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1 transition-all duration-150 transform active:scale-95 shadow-sm"
                    >
                      Book Now
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400 transition-colors shadow-sm">
              <Tag className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <h3 className="font-bold text-lg text-slate-700 dark:text-slate-300">No Offers Found</h3>
              <p className="text-sm mt-1">
                We couldn't find any active deals matching your active filters. Try adjusting your selections.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
