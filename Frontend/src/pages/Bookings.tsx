import React, { useEffect, useState } from 'react';
import api from '../api';
import { 
  Calendar, 
  Search, 
  Download, 
  MessageSquare, 
  Mail, 
  Phone,
  CheckCircle,
  AlertCircle,
  Clock,
  User,
  Eye
} from 'lucide-react';

interface Booking {
  id: string;
  booking_reference: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  people_count: number;
  special_note: string;
  status: string; // Pending, Confirmed, Cancelled, Completed, No Show
  created_at: string;
  offer_title: string;
  business_name: string;
  slot_date: string;
  start_time: string;
  end_time: string;
}

interface NotificationLog {
  id: string;
  type: string;
  recipient: string;
  subject: string;
  body: string;
  sent_at: string;
}

export const Bookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [notificationLogs, setNotificationLogs] = useState<NotificationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Tab control: 'bookings' | 'notifications'
  const [activeTab, setActiveTab] = useState<'bookings' | 'notifications'>('bookings');

  // Selected booking for detailed modal
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    fetchBookingsAndLogs();
  }, []);

  const fetchBookingsAndLogs = async () => {
    try {
      setLoading(true);
      const [bookingsRes, chartsRes] = await Promise.all([
        api.get('/bookings'),
        api.get('/dashboard/charts')
      ]);
      setBookings(bookingsRes.data);
      setFilteredBookings(bookingsRes.data);
      setNotificationLogs(chartsRes.data.recentNotifications || []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch bookings list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = bookings;

    if (statusFilter !== 'All') {
      result = result.filter(b => b.status === statusFilter);
    }

    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(b => 
        b.customer_name.toLowerCase().includes(term) ||
        b.customer_phone.includes(term) ||
        b.booking_reference.toLowerCase().includes(term) ||
        b.offer_title.toLowerCase().includes(term)
      );
    }

    setFilteredBookings(result);
  }, [searchTerm, statusFilter, bookings]);

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      const res = await api.put(`/bookings/${id}/status`, { status: newStatus });
      setSuccess(`Booking reference status updated to ${newStatus}!`);
      
      // Update local state
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
      if (selectedBooking && selectedBooking.id === id) {
        setSelectedBooking(prev => prev ? { ...prev, status: newStatus } : null);
      }

      // Re-fetch notifications log to show the new alert
      const chartsRes = await api.get('/dashboard/charts');
      setNotificationLogs(chartsRes.data.recentNotifications || []);

      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to update booking status.');
      setTimeout(() => setError(null), 4000);
    }
  };

  // CSV Exporter (Client-side)
  const exportToCSV = () => {
    if (filteredBookings.length === 0) return;

    const headers = ['Booking Reference', 'Customer Name', 'Phone', 'Email', 'Campaign Name', 'Date', 'Time Frame', 'People', 'Status', 'Reserved At'];
    const rows = filteredBookings.map(b => [
      b.booking_reference,
      b.customer_name,
      b.customer_phone,
      b.customer_email || 'N/A',
      b.offer_title,
      new Date(b.slot_date).toLocaleDateString(),
      `${b.start_time} - ${b.end_time}`,
      b.people_count,
      b.status,
      new Date(b.created_at).toLocaleString()
    ]);

    const csvContent = [headers, ...rows]
      .map(e => e.map(val => `"${val.toString().replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `bookings_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 dark:text-slate-400 font-medium">Loading booking rosters...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Reservations & Communications</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Manage client check-ins, status cycles, and review outgoing confirmation triggers.
          </p>
        </div>
        
        {/* CSV button */}
        {activeTab === 'bookings' && filteredBookings.length > 0 && (
          <button
            onClick={exportToCSV}
            className="border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all self-start"
          >
            <Download className="w-4 h-4" />
            Export as CSV
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-6 py-3 font-semibold text-sm border-b-2 transition-all ${
            activeTab === 'bookings'
              ? 'border-violet-600 text-violet-600 dark:text-violet-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Bookings Roster ({filteredBookings.length})
        </button>
        <button
          onClick={() => setActiveTab('notifications')}
          className={`px-6 py-3 font-semibold text-sm border-b-2 transition-all ${
            activeTab === 'notifications'
              ? 'border-violet-600 text-violet-600 dark:text-violet-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Mock Notification Dispatch Logs
        </button>
      </div>

      {/* Notifications banner */}
      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center gap-3">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-semibold text-sm">{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-semibold text-sm">{error}</span>
        </div>
      )}

      {/* BOOKINGS TAB */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl">
            <div className="relative flex-1 max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-10 text-sm focus:outline-none focus:border-violet-500"
                placeholder="Search reference, name, phone, offer..."
              />
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-semibold uppercase">Filter status</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm rounded-xl py-2 px-4 focus:outline-none"
              >
                <option value="All">All statuses</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="No Show">No Show</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Bookings Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-colors overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-4 px-6">Reference</th>
                    <th className="py-4 px-4">Customer</th>
                    <th className="py-4 px-4">Deal Details</th>
                    <th className="py-4 px-4 text-center">Seats</th>
                    <th className="py-4 px-4 text-center">Status</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredBookings.length > 0 ? (
                    filteredBookings.map((b) => (
                      <tr key={b.id} className="text-slate-700 dark:text-slate-300 hover:bg-slate-50/40 dark:hover:bg-slate-800/20 transition-colors">
                        <td className="py-4 px-6 font-mono font-bold text-violet-600 dark:text-violet-400">
                          {b.booking_reference}
                        </td>
                        <td className="py-4 px-4">
                          <span className="font-semibold block">{b.customer_name}</span>
                          <span className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3" /> {b.customer_phone}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="font-semibold block max-w-[200px] truncate">{b.offer_title}</span>
                          <span className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3" /> 
                            {new Date(b.slot_date).toLocaleDateString()} ({b.start_time} - {b.end_time})
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center font-bold">{b.people_count}</td>
                        <td className="py-4 px-4 text-center">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            b.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' :
                            b.status === 'Cancelled' ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400' :
                            b.status === 'Completed' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400' :
                            b.status === 'No Show' ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400' :
                            'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                          }`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right space-x-2">
                          <button
                            onClick={() => setSelectedBooking(b)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center text-slate-500 dark:text-slate-400"
                            title="Inspect Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400">
                        No bookings match the search criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATIONS LOG TAB */}
      {activeTab === 'notifications' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm transition-colors space-y-6">
          <div>
            <h3 className="text-md font-bold text-slate-800 dark:text-slate-100">Simulated Alert logs</h3>
            <p className="text-xs text-slate-400">Outgoing customer emails/SMS logs triggered by confirmation and cancellation cycles.</p>
          </div>

          <div className="space-y-4">
            {notificationLogs.length > 0 ? (
              notificationLogs.map((log) => (
                <div key={log.id} className="p-4 border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 rounded-xl space-y-2 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        log.type === 'Email' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-400' :
                        log.type === 'SMS' ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/30 dark:text-purple-400' :
                        'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400'
                      }`}>
                        {log.type}
                      </span>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                        Recipient: {log.recipient}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold ml-auto md:ml-0">
                        {new Date(log.sent_at).toLocaleTimeString()} — {new Date(log.sent_at).toLocaleDateString()}
                      </span>
                    </div>
                    {log.subject && (
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Subject: {log.subject}
                      </div>
                    )}
                    <p className="text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-2.5 rounded-lg mt-2">
                      {log.body}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-slate-400">
                No notification alerts dispatched yet. Complete booking procedures to log alerts.
              </div>
            )}
          </div>
        </div>
      )}

      {/* INSPECT DETAILS MODAL */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setSelectedBooking(null)} />
          <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-2xl p-6 shadow-2xl space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Booking Receipt</span>
                <h3 className="text-lg font-bold text-violet-600 dark:text-violet-400 font-mono mt-0.5">
                  {selectedBooking.booking_reference}
                </h3>
              </div>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                selectedBooking.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' :
                selectedBooking.status === 'Cancelled' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/30 dark:text-rose-400' :
                selectedBooking.status === 'Completed' ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/30 dark:text-indigo-400' :
                'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-400'
              }`}>
                {selectedBooking.status}
              </span>
            </div>

            {/* Content Details */}
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 text-xs block">Customer Name</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 mt-1">
                    <User className="w-4 h-4 text-slate-400" /> {selectedBooking.customer_name}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block">Phone Number</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 mt-1">
                    <Phone className="w-4 h-4 text-slate-400" /> {selectedBooking.customer_phone}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 text-xs block">Email Address</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 mt-1">
                  <Mail className="w-4 h-4 text-slate-400" /> {selectedBooking.customer_email || 'N/A'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 text-xs block">Reserved Deal Package</span>
                <span className="font-bold text-slate-800 dark:text-slate-100 mt-1 block">
                  {selectedBooking.offer_title}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 text-xs block">Booked Date</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 mt-1">
                    <Calendar className="w-4 h-4 text-slate-400" /> {new Date(selectedBooking.slot_date).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block">Time Slot Frame</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 mt-1">
                    <Clock className="w-4 h-4 text-slate-400" /> {selectedBooking.start_time} - {selectedBooking.end_time}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 text-xs block">Number of People</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100 block mt-1">
                    {selectedBooking.people_count} Person(s)
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block">Created At</span>
                  <span className="text-slate-500 text-xs mt-1 block">
                    {new Date(selectedBooking.created_at).toLocaleString()}
                  </span>
                </div>
              </div>

              {selectedBooking.special_note && (
                <div className="p-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl">
                  <span className="text-xs text-slate-400 font-bold block mb-1">Special Note / Requests:</span>
                  <p className="text-xs italic text-slate-600 dark:text-slate-300">"{selectedBooking.special_note}"</p>
                </div>
              )}
            </div>

            {/* Actions for Status Alteration */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Modify Reservation Status</span>
              
              <div className="flex flex-wrap gap-2">
                {selectedBooking.status !== 'Completed' && selectedBooking.status !== 'Cancelled' && (
                  <button
                    onClick={() => handleStatusUpdate(selectedBooking.id, 'Completed')}
                    className="flex-1 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs py-2.5 rounded-lg transition-colors"
                  >
                    Mark Checked-In
                  </button>
                )}
                {selectedBooking.status !== 'No Show' && selectedBooking.status !== 'Completed' && selectedBooking.status !== 'Cancelled' && (
                  <button
                    onClick={() => handleStatusUpdate(selectedBooking.id, 'No Show')}
                    className="flex-1 bg-amber-500 hover:bg-amber-400 text-white font-semibold text-xs py-2.5 rounded-lg transition-colors"
                  >
                    Mark No Show
                  </button>
                )}
                {selectedBooking.status !== 'Cancelled' && (
                  <button
                    onClick={() => handleStatusUpdate(selectedBooking.id, 'Cancelled')}
                    className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs py-2.5 rounded-lg transition-colors"
                  >
                    Cancel Booking
                  </button>
                )}
                {selectedBooking.status === 'Cancelled' && (
                  <button
                    onClick={() => handleStatusUpdate(selectedBooking.id, 'Confirmed')}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs py-2.5 rounded-lg transition-colors"
                  >
                    Restore Booking
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800/80">
              <button
                onClick={() => setSelectedBooking(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-semibold text-sm"
              >
                Close Receipt
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
