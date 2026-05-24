import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { 
  Tag, 
  Calendar, 
  TrendingUp, 
  DollarSign,
  Percent,
  AlertCircle
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from 'recharts';

interface SummaryData {
  totalOffers: number;
  activeOffers: number;
  totalBookings: number;
  todaysBookings: number;
  totalCapacity: number;
  bookedSeats: number;
  availableSeats: number;
  conversionRate: number;
  estimatedRevenue: number;
}

interface ChartData {
  bookingTrend: { date: string; count: number }[];
  offerPerformance: { name: string; bookings: number }[];
  categoryDistribution: { name: string; value: number }[];
}

export const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [charts, setCharts] = useState<ChartData | null>(null);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [summaryRes, chartsRes, bookingsRes] = await Promise.all([
          api.get('/dashboard/summary'),
          api.get('/dashboard/charts'),
          api.get('/bookings')
        ]);
        setSummary(summaryRes.data);
        setCharts(chartsRes.data);
        setRecentBookings(bookingsRes.data.slice(0, 5));
      } catch (err: any) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data. Please check if the backend server is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 dark:text-slate-400 font-medium">Analyzing business metrics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center gap-4">
        <AlertCircle className="w-8 h-8 flex-shrink-0" />
        <div>
          <h3 className="font-semibold text-lg">Database Connection Issue</h3>
          <p className="text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  // Colors for donut chart
  const COLORS = ['#8b5cf6', '#e2e8f0'];
  const darkColors = ['#8b5cf6', '#334155'];

  const utilizationData = summary ? [
    { name: 'Booked Seats', value: summary.bookedSeats },
    { name: 'Available Seats', value: summary.availableSeats }
  ] : [];

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Performance Summary</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Monitor your slots occupancy, conversion metrics, and active campaigns.
        </p>
      </div>

      {/* Grid Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Total campaigns */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex items-center gap-4 transition-colors">
          <div className="p-4 bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 rounded-xl">
            <Tag className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">Total Campaigns</span>
            <span className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1 block">
              {summary?.totalOffers}
            </span>
            <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">
              {summary?.activeOffers} active now
            </span>
          </div>
        </div>

        {/* Card 2: Bookings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex items-center gap-4 transition-colors">
          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">Total Bookings</span>
            <span className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1 block">
              {summary?.totalBookings}
            </span>
            <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold mt-1 block">
              {summary?.todaysBookings} received today
            </span>
          </div>
        </div>

        {/* Card 3: Utilization */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex items-center gap-4 transition-colors">
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Percent className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">Slot Utilization</span>
            <span className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1 block">
              {summary?.conversionRate}%
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-1">
              {summary?.bookedSeats} / {summary?.totalCapacity} seats filled
            </span>
          </div>
        </div>

        {/* Card 4: Estimated Revenue */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex items-center gap-4 transition-colors">
          <div className="p-4 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">Estimated Revenue</span>
            <span className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1 block">
              ₹{summary?.estimatedRevenue.toLocaleString()}
            </span>
            <span className="text-[11px] text-emerald-600 font-semibold mt-1 block flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" /> High demand offer slots
            </span>
          </div>
        </div>
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm lg:col-span-2 transition-colors">
          <h3 className="text-md font-bold text-slate-800 dark:text-slate-100 mb-6">Booking Intake Over Time</h3>
          <div className="h-72">
            {charts && charts.bookingTrend && charts.bookingTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.bookingTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      border: 'none', 
                      borderRadius: '12px',
                      boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' 
                    }}
                  />
                  <Area type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                No booking trend data recorded. Create active reservations.
              </div>
            )}
          </div>
        </div>

        {/* Seat Utilization Donut */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between transition-colors">
          <div>
            <h3 className="text-md font-bold text-slate-800 dark:text-slate-100 mb-1">Seats Distribution</h3>
            <p className="text-xs text-slate-400">Total capacity occupancy ratio</p>
          </div>
          <div className="h-44 relative flex items-center justify-center my-4">
            {summary && summary.totalCapacity > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={utilizationData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={70}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {utilizationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                No slots configured
              </div>
            )}
            {summary && summary.totalCapacity > 0 && (
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">
                  {summary.bookedSeats}
                </span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Booked</span>
              </div>
            )}
          </div>
          <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/80 pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
                <span className="w-3 h-3 rounded-full bg-violet-600" /> Booked Seats
              </span>
              <span className="font-bold text-slate-700 dark:text-slate-300">{summary?.bookedSeats}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
                <span className="w-3 h-3 rounded-full bg-slate-200 dark:bg-slate-700" /> Available Capacity
              </span>
              <span className="font-bold text-slate-700 dark:text-slate-300">{summary?.availableSeats}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Bookings Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm lg:col-span-2 transition-colors overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-md font-bold text-slate-800 dark:text-slate-100">Recent Customer Bookings</h3>
            <Link to="/admin/bookings" className="text-sm font-semibold text-violet-600 hover:text-violet-500">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-semibold">
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Campaign</th>
                  <th className="pb-3 pr-4">Date/Time</th>
                  <th className="pb-3 pr-4 text-center">People</th>
                  <th className="pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {recentBookings.length > 0 ? (
                  recentBookings.map((b) => (
                    <tr key={b.id} className="text-slate-700 dark:text-slate-300">
                      <td className="py-3.5 pr-4 font-semibold">{b.customer_name}</td>
                      <td className="py-3.5 pr-4 max-w-[150px] truncate">{b.offer_title}</td>
                      <td className="py-3.5 pr-4 text-xs font-medium">
                        {new Date(b.slot_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} <br/>
                        <span className="text-slate-400">{b.start_time} - {b.end_time}</span>
                      </td>
                      <td className="py-3.5 pr-4 text-center font-bold">{b.people_count}</td>
                      <td className="py-3.5 text-right">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                          b.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' :
                          b.status === 'Cancelled' ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400' :
                          b.status === 'Completed' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400' :
                          'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                        }`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      No recent bookings registered yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Offer Performance Bar Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm transition-colors flex flex-col justify-between">
          <h3 className="text-md font-bold text-slate-800 dark:text-slate-100 mb-6">Popular Campaigns</h3>
          <div className="h-64 flex-1">
            {charts && charts.offerPerformance && charts.offerPerformance.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.offerPerformance} layout="vertical" margin={{ left: -10, right: 10, top: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis dataKey="name" type="category" width={80} tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 9 }} />
                  <Tooltip />
                  <Bar dataKey="bookings" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                No active offer performance recorded.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
