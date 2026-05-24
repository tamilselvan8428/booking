import React, { useEffect, useState } from 'react';
import api from '../api';
import { User, Phone, Mail, MapPin, Clock, Image, ShieldAlert, CheckCircle } from 'lucide-react';

interface Business {
  id: string;
  name: string;
  business_type: string;
  owner_name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  logo_url: string;
  opening_time: string;
  closing_time: string;
}

export const Profile: React.FC = () => {
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [businessType, setBusinessType] = useState('Gym');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [openingTime, setOpeningTime] = useState('09:00');
  const [closingTime, setClosingTime] = useState('22:00');

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        setLoading(true);
        const res = await api.get('/business');
        if (res.data && res.data.length > 0) {
          const biz = res.data[0];
          setBusiness(biz);
          setName(biz.name);
          setBusinessType(biz.business_type);
          setOwnerName(biz.owner_name);
          setPhone(biz.phone);
          setEmail(biz.email);
          setAddress(biz.address);
          setCity(biz.city);
          setLogoUrl(biz.logo_url || '');
          setOpeningTime(biz.opening_time || '09:00');
          setClosingTime(biz.closing_time || '22:00');
        } else {
          setError('No business profile found. Please create one.');
        }
      } catch (err: any) {
        console.error('Error fetching business:', err);
        setError('Failed to load business profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchBusiness();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business) return;

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const updatedData = {
        name,
        business_type: businessType,
        owner_name: ownerName,
        phone,
        email,
        address,
        city,
        logo_url: logoUrl,
        opening_time: openingTime,
        closing_time: closingTime
      };

      const res = await api.put(`/business/${business.id}`, updatedData);
      setBusiness(res.data);
      setSuccess('Business profile updated successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error('Error updating business:', err);
      setError(err.response?.data?.message || 'Failed to update business profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 dark:text-slate-400 font-medium">Loading profile preferences...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Business Profile Settings</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Customize your business information, hours of operation, and brand assets.
        </p>
      </div>

      {/* Notifications */}
      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center gap-3 animate-fade-in">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-semibold text-sm">{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 flex-shrink-0" />
          <span className="font-semibold text-sm">{error}</span>
        </div>
      )}

      {/* Main card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-8 shadow-sm transition-colors">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Business Name */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-2" htmlFor="bizName">
                Business Name
              </label>
              <input
                id="bizName"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-violet-500 transition-colors"
                placeholder="e.g. FitLife Center"
              />
            </div>

            {/* Business Type */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-2" htmlFor="bizType">
                Business Type
              </label>
              <select
                id="bizType"
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-violet-500 transition-colors"
              >
                <option value="Restaurant">Restaurant</option>
                <option value="Gym">Gym</option>
                <option value="Salon">Salon</option>
                <option value="Clinic">Clinic</option>
                <option value="Coaching">Coaching</option>
                <option value="Turf">Turf</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Owner Name */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-2" htmlFor="ownerName">
                Owner's Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <User className="w-5 h-5" />
                </div>
                <input
                  id="ownerName"
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-violet-500 transition-colors"
                  placeholder="John Doe"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-2" htmlFor="phone">
                Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Phone className="w-5 h-5" />
                </div>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-violet-500 transition-colors"
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-2" htmlFor="email">
                Contact Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-violet-500 transition-colors"
                  placeholder="contact@business.com"
                />
              </div>
            </div>

            {/* Logo Image URL */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-2" htmlFor="logoUrl">
                Logo URL (Unsplash or hosted link)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Image className="w-5 h-5" />
                </div>
                <input
                  id="logoUrl"
                  type="url"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-violet-500 transition-colors"
                  placeholder="https://..."
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-2" htmlFor="address">
                Street Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <input
                  id="address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-violet-500 transition-colors"
                  placeholder="123 Active Way, Arena Block"
                />
              </div>
            </div>

            {/* City */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-2" htmlFor="city">
                City
              </label>
              <input
                id="city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-violet-500 transition-colors"
                placeholder="Mumbai"
              />
            </div>

            {/* Opening Time */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-2" htmlFor="opening">
                Opening Hours (HH:MM)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Clock className="w-5 h-5" />
                </div>
                <input
                  id="opening"
                  type="text"
                  required
                  value={openingTime}
                  onChange={(e) => setOpeningTime(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-violet-500 transition-colors"
                  placeholder="06:00"
                />
              </div>
            </div>

            {/* Closing Time */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-2" htmlFor="closing">
                Closing Hours (HH:MM)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Clock className="w-5 h-5" />
                </div>
                <input
                  id="closing"
                  type="text"
                  required
                  value={closingTime}
                  onChange={(e) => setClosingTime(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-violet-500 transition-colors"
                  placeholder="22:00"
                />
              </div>
            </div>

          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="bg-violet-600 hover:bg-violet-500 text-white font-semibold px-6 py-3 rounded-xl shadow-lg transition-all duration-150 transform active:scale-95 disabled:opacity-50"
            >
              {saving ? 'Saving changes...' : 'Save Profile Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
