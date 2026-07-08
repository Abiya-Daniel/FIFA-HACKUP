import React, { useState } from 'react';
import { Seat, FoodOrder, EmergencyTicket, RegisteredUser, EmergencyStatus } from '../types';
import { 
  CheckCircle, 
  XCircle, 
  Search, 
  AlertTriangle, 
  Activity, 
  Users, 
  MapPin, 
  Utensils, 
  QrCode, 
  Clock, 
  ArrowRight,
  ShieldAlert,
  LogOut,
  Sliders,
  ChevronRight,
  Eye,
  AlertCircle,
  Undo2,
  Lock,
  Send,
  HelpCircle,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, Cell } from 'recharts';

interface CoAdminConsoleProps {
  seats: Seat[];
  onSeatsUpdate: (updatedSeats: Seat[]) => void;
  foodOrders: FoodOrder[];
  onUpdateOrderStatus: (orderId: string, status: FoodOrder['status']) => void;
  emergencies: EmergencyTicket[];
  onUpdateEmergencyStatus: (ticketId: string, status: EmergencyTicket['status'], staff: string) => void;
  onAddEmergency: (
    type: 'Medical' | 'Security' | 'Lost Child' | 'Lost Item' | 'Suspicious Activity',
    description: string,
    section: string,
    row: number,
    seat: number
  ) => void;
  users: RegisteredUser[];
  checkInRecords: any[];
  onCheckInStatusChange: (ticketId: string, checkedIn: boolean, checkedOut: boolean, gate?: string, seat?: string) => void;
  matchState: {
    kickoffTimer: string;
    attendance: number;
    gatesOpen: boolean;
    bookingsPaused: boolean;
    emergencyMode: boolean;
    announcementText: string;
    announcementsList: { id: string; text: string; time: string }[];
  };
  onMatchStateUpdate: (updated: any) => void;
  resetHistory?: any[];
  onResetCheckIn?: (ticketId: string, reason: string, notes: string, coAdminName: string) => void;
  onResetCheckOut?: (ticketId: string, reason: string, notes: string, coAdminName: string) => void;
}

export default function CoAdminConsole({
  seats,
  onSeatsUpdate,
  foodOrders,
  onUpdateOrderStatus,
  emergencies,
  onUpdateEmergencyStatus,
  onAddEmergency,
  users,
  checkInRecords,
  onCheckInStatusChange,
  matchState,
  onMatchStateUpdate,
  resetHistory = [],
  onResetCheckIn,
  onResetCheckOut
}: CoAdminConsoleProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    const saved = localStorage.getItem('coAdminSession');
    if (saved) {
      try {
        return JSON.parse(saved).loggedIn;
      } catch (e) {
        return false;
      }
    }
    return false;
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Sidebar navigation sub-tabs (Exactly matching the 10 requested items in instructions)
  const [activeSubTab, setActiveSubTab] = useState<
    'Dashboard' | 'Verification' | 'CheckOut' | 'ResetCheckIn' | 'ResetCheckOut' | 'Visitors' | 'Gates' | 'Food' | 'Incidents' | 'Announcements'
  >('Dashboard');

  // Interactive Form States
  const [searchTicketQuery, setSearchTicketQuery] = useState('');
  const [scannedTicketResult, setScannedTicketResult] = useState<any | null>(null);
  const [scanningStatus, setScanningStatus] = useState<'idle' | 'scanning' | 'success' | 'error'>('idle');

  // Manual Check-In/Check-Out Forms
  const [manualTicketId, setManualTicketId] = useState('');
  const [selectedGate, setSelectedGate] = useState('Gate East Terminal');
  const [selectedSeat, setSelectedSeat] = useState('East Stand Row 3 Seat 12');

  const [checkoutTicketId, setCheckoutTicketId] = useState('');
  const [checkoutGate, setCheckoutGate] = useState('Gate East Terminal');

  // Emergency Incident reporting form states
  const [incidentType, setIncidentType] = useState<'Medical' | 'Security' | 'Lost Child' | 'Lost Item' | 'Suspicious Activity'>('Medical');
  const [incidentStand, setIncidentStand] = useState('East Stand');
  const [incidentRow, setIncidentRow] = useState<number>(3);
  const [incidentSeat, setIncidentSeat] = useState<number>(12);
  const [incidentDesc, setIncidentDesc] = useState('');
  const [incidentSuccessMsg, setIncidentSuccessMsg] = useState('');

  // Central Broadcast State
  const [newAnnouncement, setNewAnnouncement] = useState('');

  // 1. Reset Check-In States
  const [resetCheckInQuery, setResetCheckInQuery] = useState('');
  const [resetCheckInRecord, setResetCheckInRecord] = useState<any | null>(null);
  const [resetCheckInReason, setResetCheckInReason] = useState('Incorrect Gate Entry');
  const [resetCheckInNotes, setResetCheckInNotes] = useState('');
  const [showResetCheckInConfirmModal, setShowResetCheckInConfirmModal] = useState(false);
  const [resetCheckInSuccessMsg, setResetCheckInSuccessMsg] = useState('');

  // 2. Reset Check-Out States
  const [resetCheckOutQuery, setResetCheckOutQuery] = useState('');
  const [resetCheckOutRecord, setResetCheckOutRecord] = useState<any | null>(null);
  const [resetCheckOutReason, setResetCheckOutReason] = useState('Accidental Exit Scanning');
  const [resetCheckOutNotes, setResetCheckOutNotes] = useState('');
  const [showResetCheckOutConfirmModal, setShowResetCheckOutConfirmModal] = useState(false);
  const [resetCheckOutSuccessMsg, setResetCheckOutSuccessMsg] = useState('');

  // 3. Live Visitors Table Search query
  const [visitorsSearchQuery, setVisitorsSearchQuery] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'stadium_ops' && password === 'operations@123') {
      setIsLoggedIn(true);
      localStorage.setItem('coAdminSession', JSON.stringify({ loggedIn: true, user: 'stadium_ops' }));
      setLoginError('');
    } else {
      setLoginError('Invalid operational credentials. Please verify your terminal security codes.');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('coAdminSession');
  };

  const simulateTicketScan = (ticketId: string) => {
    if (!ticketId.trim()) return;
    setScanningStatus('scanning');
    
    setTimeout(() => {
      // Look up in check-in records first
      const record = checkInRecords.find(r => r.ticketId.toUpperCase() === ticketId.trim().toUpperCase());
      if (record) {
        // Automatically check-in / check-out based on current state!
        if (!record.checkedIn) {
          onCheckInStatusChange(record.ticketId, true, false, selectedGate, record.seatInfo);
          const updated = { ...record, checkedIn: true, gateUsed: selectedGate, entryTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
          setScannedTicketResult(updated);
        } else if (record.checkedIn && !record.checkedOut) {
          onCheckInStatusChange(record.ticketId, true, true, selectedGate, record.seatInfo);
          const updated = { ...record, checkedIn: true, checkedOut: true, exitTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
          setScannedTicketResult(updated);
        } else {
          setScannedTicketResult(record);
        }
        setScanningStatus('success');
      } else {
        // Fallback or create guest record
        const newRecord = {
          id: 'USR' + Math.floor(10000 + Math.random() * 90000),
          fullName: 'Spectator ' + ticketId.toUpperCase(),
          ticketId: ticketId.toUpperCase(),
          seatInfo: selectedSeat,
          checkedIn: true,
          checkedOut: false,
          entryTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          exitTime: '',
          gateUsed: selectedGate
        };
        onCheckInStatusChange(newRecord.ticketId, true, false, selectedGate, selectedSeat);
        setScannedTicketResult(newRecord);
        setScanningStatus('success');
      }
    }, 600);
  };

  const handleManualCheckInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTicketId.trim()) return;
    onCheckInStatusChange(manualTicketId.toUpperCase(), true, false, selectedGate, selectedSeat);
    simulateTicketScan(manualTicketId);
    alert(`Operational Node: Registered Entry Validation for Ticket [${manualTicketId.toUpperCase()}] at [${selectedGate}].`);
  };

  const handleManualCheckOutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutTicketId.trim()) return;
    onCheckInStatusChange(checkoutTicketId.toUpperCase(), true, true, checkoutGate);
    simulateTicketScan(checkoutTicketId);
    alert(`Operational Node: Registered Departure Check-Out for Ticket [${checkoutTicketId.toUpperCase()}] at [${checkoutGate}].`);
  };

  const handleIncidentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentDesc.trim()) return;
    onAddEmergency(incidentType, incidentDesc, incidentStand, incidentRow, incidentSeat);
    setIncidentSuccessMsg('Incident dispatched to match-day responders successfully.');
    setIncidentDesc('');
    setTimeout(() => setIncidentSuccessMsg(''), 4000);
  };

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnouncement.trim()) return;
    
    const nextAnnounce = {
      id: String(Date.now()),
      text: newAnnouncement,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    onMatchStateUpdate((prev: any) => ({
      ...prev,
      announcementsList: [nextAnnounce, ...prev.announcementsList]
    }));

    setNewAnnouncement('');
    alert('Match-day announcement published to all active spectator interface terminals!');
  };

  // Perform Reset Check-In
  const executeResetCheckIn = () => {
    if (!resetCheckInRecord || !onResetCheckIn) return;
    onResetCheckIn(resetCheckInRecord.ticketId, resetCheckInReason, resetCheckInNotes, 'stadium_ops');
    setResetCheckInSuccessMsg(`SUCCESS: Entry status reset completed for ticket [${resetCheckInRecord.ticketId}]. Ticket is now eligible for re-entry.`);
    setResetCheckInRecord(null);
    setResetCheckInNotes('');
    setShowResetCheckInConfirmModal(false);
    setTimeout(() => setResetCheckInSuccessMsg(''), 5000);
  };

  // Perform Reset Check-Out
  const executeResetCheckOut = () => {
    if (!resetCheckOutRecord || !onResetCheckOut) return;
    onResetCheckOut(resetCheckOutRecord.ticketId, resetCheckOutReason, resetCheckOutNotes, 'stadium_ops');
    setResetCheckOutSuccessMsg(`SUCCESS: Departure status reset completed for ticket [${resetCheckOutRecord.ticketId}]. Visitor has been returned to inside the venue.`);
    setResetCheckOutRecord(null);
    setResetCheckOutNotes('');
    setShowResetCheckOutConfirmModal(false);
    setTimeout(() => setResetCheckOutSuccessMsg(''), 5000);
  };

  // Calculate statistics
  const insideCount = checkInRecords.filter(r => r.checkedIn && !r.checkedOut).length;
  const outsideCount = checkInRecords.filter(r => !r.checkedIn).length;
  const checkoutCount = checkInRecords.filter(r => r.checkedOut).length;
  const activeEmergencies = emergencies.filter(e => e.status !== 'Resolved' && e.status !== 'Cancelled').length;

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto my-12 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-[32px] p-8 shadow-2xl text-left relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl pointer-events-none rounded-full" />
        
        <div className="space-y-2 pb-6 border-b border-slate-100 dark:border-slate-900">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black mb-2 shadow-md">
            🏟
          </div>
          <span className="text-[10px] font-mono font-bold uppercase text-blue-500 tracking-wider block">Co-Admin Headquarters</span>
          <h2 className="text-xl font-black text-slate-950 dark:text-white uppercase tracking-tight">Match Operations Login</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Secure workspace for field operational teams and venue stewards.
          </p>
        </div>

        <form onSubmit={handleLoginSubmit} className="space-y-4 pt-6">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Co-Admin Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. stadium_ops"
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Operational Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {loginError && (
            <p className="text-2xs text-red-500 font-bold leading-relaxed">{loginError}</p>
          )}

          <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-150 dark:border-slate-850 space-y-1">
            <p className="text-[10px] text-slate-400 uppercase font-black">Demo Operational Access</p>
            <p className="text-2xs text-slate-500 leading-normal font-semibold">
              Click the autofill button below to explore the dashboard immediately.
            </p>
            <button
              type="button"
              onClick={() => {
                setUsername('stadium_ops');
                setPassword('operations@123');
              }}
              className="mt-2 text-2xs font-extrabold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Autofill demo credentials
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-widest rounded-xl shadow-lg transition cursor-pointer"
          >
            Authenticate Node
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px] text-left animate-fade-in relative">
      
      {/* PROFESSIONAL SIDEBAR (Strictly containing the 10 requested sub-modules) */}
      <aside className="lg:col-span-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 flex flex-col justify-between space-y-6 shadow-sm">
        <div className="space-y-6">
          
          {/* Header */}
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[9px] font-mono font-bold text-blue-500 tracking-wider uppercase block">Match Operations</span>
              <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight leading-none mt-0.5">SwissArena CO-OS</h4>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {[
              { id: 'Dashboard', label: '🏠 Dashboard' },
              { id: 'Verification', label: '🎟 QR Verification' },
              { id: 'CheckOut', label: '🚪 Check-Out' },
              { id: 'ResetCheckIn', label: '🔄 Reset Check-In' },
              { id: 'ResetCheckOut', label: '🔄 Reset Check-Out' },
              { id: 'Visitors', label: '👥 Live Visitors' },
              { id: 'Gates', label: '📍 Gate Operations' },
              { id: 'Food', label: '🍔 Food Delivery' },
              { id: 'Incidents', label: '🚨 Incident Reports' },
              { id: 'Announcements', label: '📢 Announcements' }
            ].map((subTab) => (
              <button
                key={subTab.id}
                onClick={() => setActiveSubTab(subTab.id as any)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold tracking-tight transition-all flex items-center justify-between cursor-pointer ${
                  activeSubTab === subTab.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>{subTab.label}</span>
                {activeSubTab === subTab.id && <ChevronRight className="w-3.5 h-3.5 text-white" />}
              </button>
            ))}
          </nav>
        </div>

        {/* Co-Admin Account Footer */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-xs font-black text-slate-700 dark:text-slate-300">
              CO
            </div>
            <div>
              <p className="text-2xs font-extrabold text-slate-800 dark:text-slate-200 leading-none">stadium_ops</p>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">Sector East Guard</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 font-black text-2xs uppercase tracking-widest rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3 h-3" />
            <span>Terminate Session</span>
          </button>
        </div>
      </aside>

      {/* DASHBOARD CONTENT CANVAS */}
      <main className="lg:col-span-9 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 shadow-sm space-y-6">
        
        {/* SUBTAB 1: OVERVIEW DASHBOARD */}
        {activeSubTab === 'Dashboard' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center border-b border-slate-150 dark:border-slate-850 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase text-blue-500 tracking-wider block">Operational Summary</span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">SwissArena Matchday Real-time Stream</h3>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono bg-blue-500/10 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full border border-blue-500/20 animate-pulse">
                <span className="w-2 h-2 bg-blue-500 rounded-full" />
                <span>Timer: {matchState.kickoffTimer}</span>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Inside SwissArena', value: insideCount, desc: 'Active spectator count', icon: Users, color: 'text-blue-500 bg-blue-500/10' },
                { label: 'Checked Out', value: checkoutCount, desc: 'Departures processed', icon: CheckCircle, color: 'text-emerald-500 bg-emerald-500/10' },
                { label: 'Outside Gates', value: outsideCount, desc: 'Awaiting entry validation', icon: Clock, color: 'text-amber-500 bg-amber-500/10' },
                { label: 'Active Incidents', value: activeEmergencies, desc: 'Requires dispatch', icon: AlertTriangle, color: 'text-red-500 bg-red-500/10' }
              ].map((card, i) => {
                const Icon = card.icon;
                return (
                  <div key={i} className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/80 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{card.label}</span>
                      <div className={`p-1.5 rounded-lg ${card.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white">{card.value}</p>
                    <p className="text-[10px] text-slate-400 font-semibold leading-none">{card.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Ingress Rate Visual Chart */}
              <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800 p-4 rounded-2xl space-y-3">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">📈 Live Inflow Velocity</h4>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[
                      { time: '17:30', rate: 140 },
                      { time: '18:00', rate: 420 },
                      { time: '18:30', rate: 890 },
                      { time: '19:00', rate: 1250 },
                      { time: '19:30', rate: 1600 },
                      { time: '20:00', rate: 950 },
                      { time: '20:30', rate: 210 }
                    ]}>
                      <defs>
                        <linearGradient id="rateColor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563EB" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="time" stroke="#94A3B8" fontSize={9} />
                      <YAxis stroke="#94A3B8" fontSize={9} />
                      <Tooltip />
                      <Area type="monotone" dataKey="rate" stroke="#2563EB" fillOpacity={1} fill="url(#rateColor)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Quick Action Toggles */}
              <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800 p-4 rounded-2xl space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">⚙️ Master Control Toggles</h4>
                
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      onMatchStateUpdate((prev: any) => ({ ...prev, gatesOpen: !prev.gatesOpen }));
                      alert(`Turnstiles status changed: Turnstiles are now ${!matchState.gatesOpen ? 'OPEN' : 'CLOSED'}`);
                    }}
                    className={`w-full py-2.5 text-xs font-black uppercase rounded-xl border transition flex items-center justify-between px-4 cursor-pointer ${
                      matchState.gatesOpen
                        ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/30'
                        : 'bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/30'
                    }`}
                  >
                    <span>🚪 Toggle Turnstiles Status</span>
                    <span>{matchState.gatesOpen ? 'ACTIVE (Gates Open)' : 'HALTED (Gates Closed)'}</span>
                  </button>

                  <button
                    onClick={() => {
                      onMatchStateUpdate((prev: any) => ({ ...prev, bookingsPaused: !prev.bookingsPaused }));
                      alert(`Ticket Booking Relay updated: booking is now [${!matchState.bookingsPaused ? 'PAUSED' : 'RESUMED'}]`);
                    }}
                    className={`w-full py-2.5 text-xs font-black uppercase rounded-xl border transition flex items-center justify-between px-4 cursor-pointer ${
                      matchState.bookingsPaused
                        ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/30'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-350 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <span>🎟 Live Ticket Booking Relay</span>
                    <span>{matchState.bookingsPaused ? 'PAUSED' : 'ONLINE'}</span>
                  </button>

                  <button
                    onClick={() => {
                      onMatchStateUpdate((prev: any) => ({ ...prev, emergencyMode: !prev.emergencyMode }));
                    }}
                    className={`w-full py-2.5 text-xs font-black uppercase rounded-xl border transition flex items-center justify-between px-4 cursor-pointer ${
                      matchState.emergencyMode
                        ? 'bg-red-600 text-white border-red-700 hover:bg-red-700 shadow-md animate-pulse'
                        : 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20 hover:bg-red-500/25'
                    }`}
                  >
                    <span>🚨 MASTER EVACUATION STATE</span>
                    <span>{matchState.emergencyMode ? 'TRIGGERED (Evac)' : 'STANDBY'}</span>
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* SUBTAB 2: TICKET VERIFICATION */}
        {activeSubTab === 'Verification' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-150 dark:border-slate-850 pb-4">
              <span className="text-[10px] font-black uppercase text-blue-500 tracking-wider block">Turnstile Inspection</span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Active Ticket Validation Center</h3>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800 space-y-4">
              <p className="text-xs text-slate-500 font-semibold">
                Simulate scanning a fan's barcode or NFC ticket. Enter a Ticket ID (e.g., <code className="font-mono bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded text-blue-600">FIFA-SA-E3-9842</code> or search from checked-in list).
              </p>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchTicketQuery}
                    onChange={(e) => setSearchTicketQuery(e.target.value)}
                    placeholder="Enter Ticket ID (e.g. FIFA-SA-E3-9842)"
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:outline-none"
                  />
                </div>
                <button
                  onClick={() => simulateTicketScan(searchTicketQuery)}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
                >
                  Verify Barcode
                </button>
              </div>

              {scanningStatus === 'scanning' && (
                <div className="p-8 text-center text-xs font-mono text-slate-400 flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  Scanning database indices...
                </div>
              )}

              {scanningStatus === 'success' && scannedTicketResult && (
                <div className="p-5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
                  <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-900 pb-3">
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase text-[#2E7D32] bg-emerald-500/10 px-2 py-0.5 rounded-full">
                        ✓ VERIFIED GENUINE
                      </span>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white mt-2">
                        {scannedTicketResult.fullName}
                      </h4>
                    </div>
                    <span className="text-xs font-mono font-black text-slate-400">
                      ID: {scannedTicketResult.ticketId}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1">
                      <span className="text-[9px] text-slate-400 uppercase font-black">Seat Allocation</span>
                      <p className="font-extrabold text-slate-800 dark:text-slate-200">{scannedTicketResult.seatInfo || 'East Stand Row 3 Seat 12'}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-slate-400 uppercase font-black">Gate Assignment</span>
                      <p className="font-extrabold text-slate-800 dark:text-slate-200">
                        {scannedTicketResult.gateUsed || 'Gate East Terminal'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-slate-400 uppercase font-black">Validation State</span>
                      <p className="font-extrabold">
                        {scannedTicketResult.checkedOut ? (
                          <span className="text-slate-400">🚪 DEPARTED</span>
                        ) : scannedTicketResult.checkedIn ? (
                          <span className="text-emerald-500">🟢 INSIDE THE VENUE</span>
                        ) : (
                          <span className="text-blue-500">🔵 NOT YET ENTERED</span>
                        )}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-slate-400 uppercase font-black">Entry Registration Time</span>
                      <p className="font-extrabold text-slate-800 dark:text-slate-200">
                        {scannedTicketResult.entryTime || 'Awaiting entry validation'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUBTAB 3: CHECK-IN CENTER REMOVED - AUTOMATED QR SYSTEM IMPLEMENTED */}

        {/* SUBTAB 4: CHECK-OUT CENTER */}
        {activeSubTab === 'CheckOut' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-150 dark:border-slate-850 pb-4">
              <span className="text-[10px] font-black uppercase text-red-500 tracking-wider block">Access Gate Exit</span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Manual Check-Out & Exit Registration</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Validate Spectator Exit</h4>
                
                <form onSubmit={handleManualCheckOutSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Enter Spectator Ticket ID</label>
                    <input
                      type="text"
                      required
                      value={checkoutTicketId}
                      onChange={(e) => setCheckoutTicketId(e.target.value)}
                      placeholder="e.g. FIFA-SA-E3-9842"
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Exit Gate Used</label>
                    <select
                      value={checkoutGate}
                      onChange={(e) => setCheckoutGate(e.target.value)}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none"
                    >
                      <option value="Gate East Terminal">Gate East Terminal</option>
                      <option value="Gate West Concourse">Gate West Concourse</option>
                      <option value="VIP Gate West">VIP Gate West</option>
                      <option value="Gate South Corridor 4">Gate South Corridor 4</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs uppercase tracking-widest rounded-xl transition cursor-pointer shadow-sm"
                  >
                    Confirm Exit Registration
                  </button>
                </form>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Checked-Out Ratio</h4>
                  <p className="text-3xs text-slate-400 mt-2 font-mono leading-relaxed">
                    Check-out registration terminates the active spectator session, logging exact duration metrics. Ensures real-time tracking of stadium clear-out velocities.
                  </p>
                </div>

                <div className="bg-red-500/10 p-4 rounded-xl border border-red-500/20 text-center space-y-1 mt-4">
                  <span className="text-[9px] uppercase font-mono tracking-widest text-red-500 font-black">Departed Spectators</span>
                  <span className="text-2xl font-black text-red-600 block">
                    {checkoutCount} Departures Verified
                  </span>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* SUBTAB 5: RESET CHECK-IN (NEW!) */}
        {activeSubTab === 'ResetCheckIn' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-150 dark:border-slate-850 pb-4">
              <span className="text-[10px] font-black uppercase text-blue-500 tracking-wider block">Operational Correction Override</span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Check-In Reset Terminal</h3>
            </div>

            {resetCheckInSuccessMsg && (
              <div className="p-4 bg-emerald-500/15 border border-emerald-500/30 rounded-2xl text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {resetCheckInSuccessMsg}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Search visitor card */}
              <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Search Checked-In Visitor</h4>
                
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={resetCheckInQuery}
                      onChange={(e) => setResetCheckInQuery(e.target.value)}
                      placeholder="Ticket ID or Supporter Name"
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                    {checkInRecords
                      .filter(r => r.checkedIn && !r.checkedOut && (
                        r.fullName.toLowerCase().includes(resetCheckInQuery.toLowerCase()) ||
                        r.ticketId.toLowerCase().includes(resetCheckInQuery.toLowerCase())
                      ))
                      .map((visitor) => (
                        <button
                          key={visitor.ticketId}
                          onClick={() => setResetCheckInRecord(visitor)}
                          className={`w-full p-2.5 rounded-xl text-left border text-xs font-semibold block transition ${
                            resetCheckInRecord?.ticketId === visitor.ticketId
                              ? 'bg-blue-600 text-white border-transparent'
                              : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900/60'
                          }`}
                        >
                          <p className="font-extrabold">{visitor.fullName}</p>
                          <div className="flex justify-between text-3xs mt-1 opacity-80">
                            <span>Ticket: {visitor.ticketId}</span>
                            <span>Gate: {visitor.gateUsed}</span>
                          </div>
                        </button>
                      ))}
                    {checkInRecords.filter(r => r.checkedIn && !r.checkedOut).length === 0 && (
                      <p className="text-xs text-slate-400 italic text-center py-4">No active checked-in spectators found.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Reset processing card */}
              <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4">
                {resetCheckInRecord ? (
                  <div className="space-y-4">
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                      <span className="text-[10px] font-mono text-blue-500 font-extrabold uppercase">Target Active Supporter</span>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white mt-1">{resetCheckInRecord.fullName}</h4>
                      <p className="text-3xs font-mono text-slate-400">Seat: {resetCheckInRecord.seatInfo} • Entry Time: {resetCheckInRecord.entryTime}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Reason for Reset</label>
                        <select
                          value={resetCheckInReason}
                          onChange={(e) => setResetCheckInReason(e.target.value)}
                          className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none"
                        >
                          <option value="Incorrect Gate Entry">Incorrect Gate Entry</option>
                          <option value="Ticket Scan Issue">Ticket Scan Issue</option>
                          <option value="Accidental Double Validation">Accidental Double Validation</option>
                          <option value="NFC Badge Glitch">NFC Badge Glitch</option>
                          <option value="Admin Manual Re-entry Request">Admin Manual Re-entry Request</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Current Status</label>
                        <div className="bg-emerald-500/15 border border-emerald-500/20 px-3 py-2 rounded-xl text-emerald-600 dark:text-emerald-400 text-3xs font-black uppercase inline-flex items-center gap-1.5 mt-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Checked In (Inside)
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 block">Operator Notes</label>
                      <textarea
                        value={resetCheckInNotes}
                        onChange={(e) => setResetCheckInNotes(e.target.value)}
                        placeholder="Add additional background regarding this override scan..."
                        className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs outline-none h-20 resize-none font-semibold"
                      />
                    </div>

                    <button
                      onClick={() => setShowResetCheckInConfirmModal(true)}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-widest rounded-xl transition cursor-pointer"
                    >
                      Process Check-In Reset
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-16 text-slate-400 text-xs flex flex-col items-center justify-center space-y-3">
                    <Undo2 className="w-8 h-8 text-slate-350" />
                    <p className="font-semibold">Select a checked-in spectator from the search column to initiate an entry override.</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* SUBTAB 6: RESET CHECK-OUT (NEW!) */}
        {activeSubTab === 'ResetCheckOut' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-150 dark:border-slate-850 pb-4">
              <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider block">Operational Correction Override</span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Check-Out Reset Terminal</h3>
            </div>

            {resetCheckOutSuccessMsg && (
              <div className="p-4 bg-emerald-500/15 border border-emerald-500/30 rounded-2xl text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {resetCheckOutSuccessMsg}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Search visitor card */}
              <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Search Checked-Out Visitor</h4>
                
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={resetCheckOutQuery}
                      onChange={(e) => setResetCheckOutQuery(e.target.value)}
                      placeholder="Ticket ID or Supporter Name"
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                    {checkInRecords
                      .filter(r => r.checkedIn && r.checkedOut && (
                        r.fullName.toLowerCase().includes(resetCheckOutQuery.toLowerCase()) ||
                        r.ticketId.toLowerCase().includes(resetCheckOutQuery.toLowerCase())
                      ))
                      .map((visitor) => (
                        <button
                          key={visitor.ticketId}
                          onClick={() => setResetCheckOutRecord(visitor)}
                          className={`w-full p-2.5 rounded-xl text-left border text-xs font-semibold block transition ${
                            resetCheckOutRecord?.ticketId === visitor.ticketId
                              ? 'bg-blue-600 text-white border-transparent'
                              : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900/60'
                          }`}
                        >
                          <p className="font-extrabold">{visitor.fullName}</p>
                          <div className="flex justify-between text-3xs mt-1 opacity-80">
                            <span>Ticket: {visitor.ticketId}</span>
                            <span>Exit: {visitor.exitTime}</span>
                          </div>
                        </button>
                      ))}
                    {checkInRecords.filter(r => r.checkedIn && r.checkedOut).length === 0 && (
                      <p className="text-xs text-slate-400 italic text-center py-4">No checked-out spectators found.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Reset processing card */}
              <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4">
                {resetCheckOutRecord ? (
                  <div className="space-y-4">
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                      <span className="text-[10px] font-mono text-blue-500 font-extrabold uppercase">Target Departed Supporter</span>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white mt-1">{resetCheckOutRecord.fullName}</h4>
                      <p className="text-3xs font-mono text-slate-400">Seat: {resetCheckOutRecord.seatInfo} • Entry: {resetCheckOutRecord.entryTime} • Exit: {resetCheckOutRecord.exitTime}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Reason for Reset</label>
                        <select
                          value={resetCheckOutReason}
                          onChange={(e) => setResetCheckOutReason(e.target.value)}
                          className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none"
                        >
                          <option value="Accidental Exit Scanning">Accidental Exit Scanning</option>
                          <option value="Re-entry Request (Strap Issue)">Re-entry Request (Strap Issue)</option>
                          <option value="Visitor Lost Belongings">Visitor Lost Belongings</option>
                          <option value="Medical Escort Return">Medical Escort Return</option>
                          <option value="Security Manual Override">Security Manual Override</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Current Status</label>
                        <div className="bg-amber-500/15 border border-amber-500/20 px-3 py-2 rounded-xl text-amber-600 dark:text-amber-400 text-3xs font-black uppercase inline-flex items-center gap-1.5 mt-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          Checked Out (Departed)
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400 block">Operator Notes</label>
                      <textarea
                        value={resetCheckOutNotes}
                        onChange={(e) => setResetCheckOutNotes(e.target.value)}
                        placeholder="Add details regarding why this supporter is returning to the stadium interior..."
                        className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs outline-none h-20 resize-none font-semibold"
                      />
                    </div>

                    <button
                      onClick={() => setShowResetCheckOutConfirmModal(true)}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-widest rounded-xl transition cursor-pointer"
                    >
                      Process Check-Out Reset
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-16 text-slate-400 text-xs flex flex-col items-center justify-center space-y-3">
                    <Undo2 className="w-8 h-8 text-slate-350" />
                    <p className="font-semibold">Select a checked-out spectator from the search column to initiate an exit override.</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* SUBTAB 7: LIVE VISITORS MONITORING */}
        {activeSubTab === 'Visitors' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-150 dark:border-slate-850 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase text-blue-500 tracking-wider block">Live Registry</span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Active Spectator Monitoring</h3>
              </div>
              
              {/* Table search bar */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  value={visitorsSearchQuery}
                  onChange={(e) => setVisitorsSearchQuery(e.target.value)}
                  placeholder="Search spectators..."
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-8 pr-4 py-1.5 text-xs outline-none font-semibold"
                />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    <tr>
                      <th className="px-5 py-3">Spectator Name</th>
                      <th className="px-5 py-3">Ticket ID</th>
                      <th className="px-5 py-3">Seat Coordinates</th>
                      <th className="px-5 py-3">Gate Used</th>
                      <th className="px-5 py-3">Arrival Time</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-900 font-semibold text-slate-700 dark:text-slate-350">
                    {checkInRecords
                      .filter(r => (
                        r.fullName.toLowerCase().includes(visitorsSearchQuery.toLowerCase()) ||
                        r.ticketId.toLowerCase().includes(visitorsSearchQuery.toLowerCase())
                      ))
                      .map((record) => (
                        <tr key={record.ticketId} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                          <td className="px-5 py-3.5 font-extrabold text-slate-900 dark:text-white">{record.fullName}</td>
                          <td className="px-5 py-3.5 font-mono">{record.ticketId}</td>
                          <td className="px-5 py-3.5 font-mono">{record.seatInfo}</td>
                          <td className="px-5 py-3.5">{record.gateUsed || '—'}</td>
                          <td className="px-5 py-3.5 font-mono">{record.entryTime || '—'}</td>
                          <td className="px-5 py-3.5">
                            {record.checkedOut ? (
                              <span className="inline-flex items-center gap-1 bg-red-100 text-red-600 dark:bg-red-950/20 dark:text-red-400 px-2.5 py-0.5 rounded-full text-3xs font-extrabold uppercase">
                                🚪 Checked Out
                              </span>
                            ) : record.checkedIn ? (
                              <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 px-2.5 py-0.5 rounded-full text-3xs font-extrabold uppercase">
                                <span className="w-1 h-1 bg-emerald-500 rounded-full animate-ping" />
                                Checked In
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-500 dark:bg-slate-900 dark:text-slate-400 px-2.5 py-0.5 rounded-full text-3xs font-extrabold uppercase">
                                🔵 Pending
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 8: GATE OPERATIONS */}
        {activeSubTab === 'Gates' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-150 dark:border-slate-850 pb-4">
              <span className="text-[10px] font-black uppercase text-blue-500 tracking-wider block">Access Gate Control</span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Active Gate Ingress Management</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { name: 'Gate East Terminal', rate: '85 validations/min', status: 'Optimal', color: 'border-emerald-500/20 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5' },
                { name: 'Gate West Concourse', rate: '142 validations/min', status: 'Moderate Queues', color: 'border-amber-500/20 text-amber-600 dark:text-amber-400 bg-amber-500/5' },
                { name: 'VIP Gate West', rate: '22 validations/min', status: 'VIP Smooth', color: 'border-blue-500/20 text-blue-600 dark:text-blue-400 bg-blue-500/5' },
                { name: 'Gate South Corridor 4', rate: '0 validations/min', status: 'Restricted Access', color: 'border-red-500/20 text-red-600 dark:text-red-400 bg-red-500/5' }
              ].map((gate, i) => (
                <div key={i} className={`p-4 border rounded-2xl ${gate.color} flex justify-between items-center`}>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-850 dark:text-slate-100">{gate.name}</p>
                    <p className="text-3xs font-mono opacity-80 font-semibold">Ingress Rate: {gate.rate}</p>
                  </div>
                  <span className="text-[10px] font-mono uppercase bg-white dark:bg-slate-950 px-2 py-0.5 rounded border border-current font-bold">
                    {gate.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUBTAB 10: ANNOUNCEMENTS */}
        {activeSubTab === 'Announcements' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-150 dark:border-slate-850 pb-4">
              <span className="text-[10px] font-black uppercase text-blue-500 tracking-wider block">Central Broadcaster</span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">📢 Announcements Center</h3>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800 space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Post Live Broadcast to Spectator Terminals</h4>
              <p className="text-3xs text-slate-400 font-mono">
                Updates typed here sync directly to spectator terminals, warning lights, and main video boards instantly.
              </p>
              <form onSubmit={handlePostAnnouncement} className="space-y-4">
                <textarea
                  required
                  value={newAnnouncement}
                  onChange={(e) => setNewAnnouncement(e.target.value)}
                  placeholder="Type an announcement to broadcast on active spectator maps and gate hubs..."
                  rows={4}
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-widest rounded-xl shadow-md transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Send className="w-4 h-4" /> Broadcast Announcement
                </button>
              </form>
            </div>
          </div>
        )}

        {/* SUBTAB 9: FOOD DELIVERY MONITOR */}
        {activeSubTab === 'Food' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-150 dark:border-slate-850 pb-4">
              <span className="text-[10px] font-black uppercase text-blue-500 tracking-wider block">F&B concessions dispatch</span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Active Spectator Food Delivery</h3>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800 space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Matchday Concession Queue</h4>
              
              <div className="space-y-3.5 max-h-[450px] overflow-y-auto pr-1">
                {foodOrders.length > 0 ? (
                  foodOrders.map((order) => (
                    <div key={order.id} className="p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl flex flex-col md:flex-row justify-between md:items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-white">Order #{order.id}</span>
                          <span className="text-[10px] font-mono text-slate-400">Seat: {order.seatNumber}</span>
                        </div>
                        <div className="text-2xs text-slate-500 font-bold mt-1">
                          {order.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={order.status}
                          onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as any)}
                          className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-3xs font-black uppercase rounded-lg px-2 py-1"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Preparing">Preparing</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                        <span className={`text-3xs font-black px-2.5 py-0.5 rounded-full uppercase ${
                          order.status === 'Delivered' ? 'bg-emerald-100 text-emerald-600' :
                          order.status === 'Out for Delivery' ? 'bg-blue-100 text-blue-600' :
                          order.status === 'Cancelled' ? 'bg-slate-100 text-slate-500' : 'bg-amber-100 text-amber-600'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-slate-400 text-xs">
                    No active match-day concessions orders currently processed.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 10: INCIDENT REPORTS */}
        {activeSubTab === 'Incidents' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-150 dark:border-slate-850 pb-4">
              <span className="text-[10px] font-black uppercase text-blue-500 tracking-wider block">Field Safety dispatch</span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Active Incident reporting center</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Report New Incident */}
              <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Dispatch Field Stewards</h4>
                
                <form onSubmit={handleIncidentSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Incident Type</label>
                      <select
                        value={incidentType}
                        onChange={(e) => setIncidentType(e.target.value as any)}
                        className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs"
                      >
                        <option value="Medical">Medical Urgent</option>
                        <option value="Security">Security Concern</option>
                        <option value="Lost Child">Lost Child</option>
                        <option value="Lost Item">Lost Item</option>
                        <option value="Suspicious Activity">Suspicious Activity</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Stand Sector</label>
                      <input
                        type="text"
                        value={incidentStand}
                        onChange={(e) => setIncidentStand(e.target.value)}
                        placeholder="e.g. East Stand"
                        className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Row</label>
                      <input
                        type="number"
                        value={incidentRow}
                        onChange={(e) => setIncidentRow(Number(e.target.value))}
                        className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Seat Number</label>
                      <input
                        type="number"
                        value={incidentSeat}
                        onChange={(e) => setIncidentSeat(Number(e.target.value))}
                        className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Situational Description</label>
                    <textarea
                      required
                      value={incidentDesc}
                      onChange={(e) => setIncidentDesc(e.target.value)}
                      placeholder="Specify emergency details, physical symptoms or behavioral alerts..."
                      rows={3}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs focus:outline-none"
                    />
                  </div>

                  {incidentSuccessMsg && (
                    <p className="text-2xs text-emerald-600 dark:text-emerald-400 font-extrabold">{incidentSuccessMsg}</p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs uppercase tracking-widest rounded-xl transition cursor-pointer"
                  >
                    Transmit Dispatch Relay
                  </button>
                </form>
              </div>

              {/* Active Incident List */}
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">🚨 Pending Dispatch tickets ({emergencies.length})</h4>
                
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {emergencies.length > 0 ? (
                    emergencies.map((ticket) => (
                      <div key={ticket.id} className="p-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3 text-xs font-semibold">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[9px] font-black uppercase bg-red-500/10 text-red-600 dark:text-red-400 px-2.5 py-0.5 rounded-full border border-red-500/25">
                              {ticket.type}
                            </span>
                            <h5 className="text-xs font-extrabold text-slate-900 dark:text-white mt-1.5">
                              Sector {ticket.section} Row {ticket.row} Seat {ticket.seat}
                            </h5>
                          </div>
                          <span className="text-[9px] font-mono text-slate-400">#{ticket.id}</span>
                        </div>

                        <p className="text-slate-500 leading-relaxed font-semibold">
                          {ticket.description}
                        </p>

                        <div className="flex gap-2 items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                          <span className="text-2xs font-bold text-slate-400">STWD: {ticket.assignedStaff}</span>
                          
                          <select
                            value={ticket.status}
                            onChange={(e) => onUpdateEmergencyStatus(ticket.id, e.target.value as EmergencyStatus, 'Field Steward Sector East')}
                            className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-3xs font-extrabold rounded-lg px-2 py-1 text-slate-800 dark:text-slate-100 outline-none"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Staff Dispatched">Staff Dispatched</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-slate-400 text-xs">
                      No safety incidents reported. SwissArena is secure.
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* 1. VISUAL CONFIRMATION DIALOG FOR RESET CHECK-IN */}
      <AnimatePresence>
        {showResetCheckInConfirmModal && resetCheckInRecord && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full text-left space-y-4 shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl">
                  <Undo2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase text-slate-400">Confirm Operations Correction</h4>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase">Reset Check-In Entry Status</h3>
                </div>
              </div>

              <div className="text-xs space-y-2 text-slate-600 dark:text-slate-300 font-semibold leading-relaxed">
                <p>You are overriding entry parameters for supporter:</p>
                <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-150 dark:border-slate-850 space-y-1">
                  <p className="font-extrabold text-slate-900 dark:text-white">{resetCheckInRecord.fullName}</p>
                  <p className="text-3xs font-mono text-slate-400">Ticket ID: {resetCheckInRecord.ticketId}</p>
                  <p className="text-3xs font-mono text-slate-400">Designated Seat: {resetCheckInRecord.seatInfo}</p>
                </div>
                <p>This action will clear validation timestamps, restore status to <strong className="text-blue-500">Awaiting Entry</strong>, and log this audit trace on central admin dashboard.</p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowResetCheckInConfirmModal(false)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Abort Action
                </button>
                <button
                  onClick={executeResetCheckIn}
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase rounded-xl transition cursor-pointer shadow-sm"
                >
                  Yes, Override Status
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. VISUAL CONFIRMATION DIALOG FOR RESET CHECK-OUT */}
      <AnimatePresence>
        {showResetCheckOutConfirmModal && resetCheckOutRecord && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full text-left space-y-4 shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl">
                  <Undo2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase text-slate-400">Confirm Operations Correction</h4>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase">Reset Check-Out Departure Status</h3>
                </div>
              </div>

              <div className="text-xs space-y-2 text-slate-600 dark:text-slate-300 font-semibold leading-relaxed">
                <p>You are overriding exit parameters for supporter:</p>
                <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-150 dark:border-slate-850 space-y-1">
                  <p className="font-extrabold text-slate-900 dark:text-white">{resetCheckOutRecord.fullName}</p>
                  <p className="text-3xs font-mono text-slate-400">Ticket ID: {resetCheckOutRecord.ticketId}</p>
                  <p className="text-3xs font-mono text-slate-400">Exit gate logged: {resetCheckOutRecord.gateUsed}</p>
                </div>
                <p>This action will clear checkout timestamps, restore status to <strong className="text-emerald-500">Checked In (Inside Stadium)</strong>, and sync this audit log in real-time.</p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowResetCheckOutConfirmModal(false)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Abort Action
                </button>
                <button
                  onClick={executeResetCheckOut}
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase rounded-xl transition cursor-pointer shadow-sm"
                >
                  Yes, Override Status
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
