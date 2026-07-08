import React, { useState, useEffect } from 'react';
import { 
  QrCode, 
  Ticket, 
  MapPin, 
  Compass, 
  Navigation, 
  ArrowRight, 
  CheckCircle, 
  LogOut, 
  Star, 
  Utensils, 
  ShieldAlert, 
  Award, 
  Download, 
  Clock, 
  Activity, 
  Share2,
  Sliders,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { RegisteredUser, FoodOrder } from '../types';

interface MatchdayHubProps {
  currentUser: RegisteredUser | null;
  userTicketId: string;
  setUserTicketId?: (id: string) => void;
  userSeatInfo: string;
  setUserSeatInfo?: (info: string) => void;
  foodOrders: FoodOrder[];
  onCheckInStatusChange?: (ticketId: string, checkedIn: boolean, checkedOut: boolean, gate?: string, seat?: string) => void;
  onNavigateToTab?: (tab: string) => void;
  checkInRecords?: any[];
  matchState?: any;
}

export default function MatchdayHub({
  currentUser,
  userTicketId,
  setUserTicketId,
  userSeatInfo,
  setUserSeatInfo,
  foodOrders,
  onCheckInStatusChange,
  onNavigateToTab,
  checkInRecords = [],
  matchState = {
    kickoffTimer: '45:00',
    attendance: 42000,
    gatesOpen: true,
    bookingsPaused: false,
    emergencyMode: false,
    announcementText: '',
    announcementsList: [
      { id: '1', text: 'All visitors please check in tickets at S-Bahn Turnstiles', time: '08:15 AM' },
      { id: '2', text: 'F&B stalls in East Wing are now fully stocked', time: '08:22 AM' }
    ]
  }
}: MatchdayHubProps) {
  // Find current spectator record from global checkInRecords to determine real-time state
  const activeTicketId = userTicketId || 'FIFA-SA-E3-9842';
  
  const record = checkInRecords.find(r => 
    r.ticketId === activeTicketId || 
    (currentUser && r.id === currentUser.id)
  );

  const isUserCheckedIn = record ? record.checkedIn : false;
  const isUserCheckedOut = record ? record.checkedOut : false;

  // Secondary sub-state for post-checkout ratings/keepsakes
  const [internalState, setInternalState] = useState<'FEEDBACK' | 'KEEPSAKE' | null>(null);

  // Derive hubState purely as a read-only stream of global status
  const hubState = isUserCheckedOut 
    ? (internalState || 'CHECKED_OUT') 
    : (isUserCheckedIn ? 'CHECKED_IN' : 'NOT_CHECKED_IN');

  const activeSeatInfo = userSeatInfo || (record ? record.seatInfo : 'East Stand Row 3 Seat 12');
  const activeGate = activeSeatInfo.toLowerCase().includes('vip') ? 'VIP Gate West' : 
                     activeSeatInfo.toLowerCase().includes('north') ? 'Gate North Corridor 2' :
                     activeSeatInfo.toLowerCase().includes('south') ? 'Gate South Corridor 4' :
                     activeSeatInfo.toLowerCase().includes('west') ? 'Gate West Concourse' : 'Gate East Terminal';

  // Entry waypoint highlights (for wayfinder map)
  const [activeWaypoint, setActiveWaypoint] = useState<'GATE' | 'SECURITY' | 'SEAT' | 'RESTROOM' | 'FOOD' | 'EXIT'>('GATE');

  // Feedback scores
  const [feedback, setFeedback] = useState({
    stadium: 5,
    seat: 5,
    food: 5,
    navigation: 5,
    crowd: 5,
    cleanliness: 5,
    overall: 5,
    comments: ''
  });
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // Keep-alive timer count to kickoff
  const [countdown, setCountdown] = useState('02:45:12');

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const target = new Date();
      target.setHours(20, 45, 0); // 20:45 match kickoff
      
      let diff = target.getTime() - now.getTime();
      if (diff < 0) {
        setCountdown('MATCH LIVE');
      } else {
        const h = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, '0');
        const m = String(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
        const s = String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, '0');
        setCountdown(`${h}:${m}:${s}`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackSubmitted(true);
    setTimeout(() => {
      setInternalState('KEEPSAKE');
      setFeedbackSubmitted(false);
    }, 2000);
  };

  // Stats derived from foodOrders
  const deliveredSnacks = foodOrders.filter(o => o.status === 'Delivered').length;
  const snacksListText = foodOrders.filter(o => o.status === 'Delivered')
    .map(o => o.items.map(i => `${i.quantity}x ${i.name}`).join(', '))
    .join(', ') || '1x Switzerland Premium Bratwurst Combo';

  const handleShareDemo = (platform: string) => {
    alert(`Keepsake Shared! Post successfully formatted and dispatched to ${platform}.`);
  };

  return (
    <div className="space-y-6 text-left">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-black text-slate-800 dark:text-white font-sans uppercase flex items-center gap-2">
            🏟️ Matchday Gate Hub
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
            Real-time stadium access monitor, live broadcasts, and smart indoor pathfinding navigation.
          </p>
        </div>

        {/* Dynamic Countdown Ribbon */}
        <div className="flex items-center gap-3 bg-rose-500/10 text-rose-600 dark:text-rose-400 px-4 py-2 rounded-2xl border border-rose-500/25">
          <Clock className="w-4 h-4 animate-pulse" />
          <div className="text-xs">
            <span className="font-bold block text-[9px] uppercase tracking-widest text-rose-500">Kickoff Countdown</span>
            <span className="font-mono font-black text-sm">{countdown}</span>
          </div>
        </div>
      </div>

      {/* MONITORING STATUS RIBBON */}
      <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-850 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl flex items-center justify-center ${
            isUserCheckedOut 
              ? 'bg-slate-250 dark:bg-slate-800 text-slate-500' 
              : (isUserCheckedIn ? 'bg-emerald-500/10 text-emerald-600' : 'bg-blue-500/10 text-blue-500')
          }`}>
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest block">Live Synchronization Status</span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {isUserCheckedOut ? (
                <span>🏁 Session Concluded (Departed / Checkout Verified)</span>
              ) : isUserCheckedIn ? (
                <span className="text-emerald-600 dark:text-emerald-400">🟢 Checked In & Inside SwissArena (Active Session)</span>
              ) : (
                <span className="text-blue-600 dark:text-blue-400">🔵 Pending Entry Verification (NFC / Barcode Ready)</span>
              )}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-mono px-2.5 py-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-500">
            Node ID: Zurich_Gate_OS_Active
          </span>
        </div>
      </div>

      {/* MAIN EXPERIENCE WINDOW */}
      <AnimatePresence mode="wait">
        
        {/* STATE 1: NOT CHECKED IN */}
        {hubState === 'NOT_CHECKED_IN' && (
          <motion.div 
            key="not-checked-in"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Digital Ticket Presentation */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
                    <Ticket className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-black text-emerald-500 uppercase tracking-widest block">MATCHDAY SESSION TICKET</span>
                    <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase">Switzerland vs Italy</h4>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-mono bg-slate-100 dark:bg-slate-900 px-2.5 py-1 rounded-md font-bold text-slate-500 dark:text-slate-400">
                    ID: {activeTicketId}
                  </span>
                </div>
              </div>

              {/* Match Particulars */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-150 dark:border-slate-800/60 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block">Venue Stadium</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200">SwissArena, Zurich</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block">Date & Time</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200">Jul 12, 2026 • 20:45</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block">Assigned Seat</span>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">{activeSeatInfo}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block">Access Gate</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200">{activeGate}</span>
                </div>
              </div>

              {/* Ticket Holder info */}
              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase tracking-wider font-bold block">PATRON / HOLDER</span>
                  <span className="text-xs font-black text-slate-700 dark:text-slate-300">
                    {currentUser ? currentUser.fullName : 'Reto Gasser'}
                  </span>
                  <span className="text-[10px] text-slate-400 block font-semibold">{currentUser ? currentUser.email : 'reto.gasser@zuerich.ch'}</span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wider font-bold block">TICKET STATUS</span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-black text-amber-500 bg-amber-500/15 px-3 py-1 rounded-full border border-amber-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    Pending Entry
                  </span>
                </div>
              </div>

              {/* Digital Tear-Off Stubs */}
              <div className="relative border-t-2 border-dashed border-slate-200 dark:border-slate-800 pt-6">
                <div className="absolute -left-8 -top-3.5 w-6 h-6 bg-slate-100 dark:bg-slate-950 rounded-full" />
                <div className="absolute -right-8 -top-3.5 w-6 h-6 bg-slate-100 dark:bg-slate-950 rounded-full" />
                
                <div className="flex flex-col items-center justify-center space-y-3">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">PRESENT THIS QR CODE AT DESIGNATED ACCESS GATE TURNSTILE</p>
                  
                  {/* Micro vector QR Code */}
                  <div className="bg-white p-3 rounded-2xl border border-slate-200 inline-block shadow-sm">
                    <QrCode className="w-28 h-28 text-slate-900" />
                  </div>
                </div>
              </div>
            </div>

            {/* Read-Only Live Monitoring dashboard instead of Active Scanner */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              
              {/* Central Operations Announcements Monitor */}
              <div className="bg-white dark:bg-slate-950 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3">
                    <span className="text-[10px] font-mono text-blue-500 font-black uppercase tracking-widest flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                      Central Broadcast Stream
                    </span>
                    <span className="text-[9px] text-slate-400 font-mono">LIVE_FEED</span>
                  </div>
                  
                  <div className="space-y-3 mt-3 max-h-48 overflow-y-auto pr-1">
                    {matchState.announcementsList && matchState.announcementsList.length > 0 ? (
                      matchState.announcementsList.map((ann: any) => (
                        <div key={ann.id} className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-150 dark:border-slate-850 space-y-1">
                          <p className="text-xs font-semibold text-slate-700 dark:text-slate-350">{ann.text}</p>
                          <span className="text-[9px] text-slate-400 font-mono block">Broadcasted: {ann.time}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">No announcements broadcasted recently.</p>
                    )}
                  </div>
                </div>

                <div className="p-3 bg-blue-500/5 rounded-xl border border-blue-500/10 text-xs text-slate-500 font-medium">
                  💡 <strong>Steward Note:</strong> Present this screen to a venue steward at your designated gate <strong>{activeGate}</strong>. Once they check you in, this terminal will unlock immediately.
                </div>
              </div>

              {/* Entrance Gates Traffic & Velocity Monitor */}
              <div className="bg-slate-950 text-white rounded-3xl p-5 border border-slate-800 space-y-3">
                <span className="text-[9px] font-mono text-emerald-400 font-black uppercase tracking-widest block">
                  🏟️ Stadium Gate Load Indicators
                </span>
                <div className="grid grid-cols-2 gap-2 text-2xs font-bold font-mono">
                  <div className="p-2 bg-slate-900/60 rounded-lg border border-slate-800 space-y-1">
                    <p className="text-slate-400">Gate East Terminal</p>
                    <p className="text-emerald-400 font-black">Optimal (no queues)</p>
                  </div>
                  <div className="p-2 bg-slate-900/60 rounded-lg border border-slate-800 space-y-1">
                    <p className="text-slate-400">Gate West Concourse</p>
                    <p className="text-amber-400 font-black">Moderate (2m wait)</p>
                  </div>
                  <div className="p-2 bg-slate-900/60 rounded-lg border border-slate-800 space-y-1">
                    <p className="text-slate-400">VIP Gate West</p>
                    <p className="text-blue-400 font-black">Smooth (0m wait)</p>
                  </div>
                  <div className="p-2 bg-slate-900/60 rounded-lg border border-slate-800 space-y-1">
                    <p className="text-slate-400">Gate South Corridor 4</p>
                    <p className="text-emerald-400 font-black">Optimal (no queues)</p>
                  </div>
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* STATE 2: CHECKED IN & SMART INDOOR NAVIGATION GUIDE */}
        {hubState === 'CHECKED_IN' && (
          <motion.div 
            key="checked-in-guide"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* SUCCESS WELCOME CARD */}
            <div className="bg-emerald-500 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-center gap-4">
                <div className="p-3.5 bg-white/20 rounded-2xl">
                  <CheckCircle className="w-8 h-8 animate-bounce text-white" />
                </div>
                <div className="text-left">
                  <span className="text-[9px] font-mono bg-white/25 text-white px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider">Turnstile Auth Confirmed</span>
                  <h3 className="text-xl font-black uppercase tracking-tight mt-1">Welcome to the Stadium! Enjoy the Match.</h3>
                  <p className="text-xs text-white/80 font-semibold">Your ticket ID <span className="font-mono font-bold text-white underline">{activeTicketId}</span> is officially checked in. Access validated.</p>
                </div>
              </div>
              
              <div className="shrink-0 flex gap-2">
                <span className="px-4 py-2 bg-white/15 backdrop-blur-md rounded-2xl text-xs font-black border border-white/20 text-white flex items-center gap-1.5">
                  🟢 ACTIVE PASS (INSIDE)
                </span>
              </div>
            </div>

            {/* DUAL COLUMN METRICS: Live Wayfinding vs Stadium Telemetry */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* WAYFINDING PANEL */}
              <div className="lg:col-span-8 bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
                <div>
                  <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-[#2E7D32]" /> Dynamic Indoor Wayfinder & Route Planner
                  </h4>
                  <p className="text-xs text-slate-400 font-semibold">Real-time vector telemetry from SwissArena indoor beacon array mapping coordinates directly to your seat.</p>
                </div>

                {/* Waypoint Interactive Tabs */}
                <div className="flex flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  {[
                    { id: 'GATE', label: '1. Access Gate', desc: activeGate, activeColor: 'bg-emerald-500 text-white' },
                    { id: 'SECURITY', label: '2. Security Post', desc: 'Secure Zone Delta', activeColor: 'bg-indigo-500 text-white' },
                    { id: 'SEAT', label: '3. Your Seat', desc: activeSeatInfo, activeColor: 'bg-[#2E7D32] text-white' },
                    { id: 'RESTROOM', label: 'WC / Restrooms', desc: '35m in concourse', activeColor: 'bg-sky-500 text-white' },
                    { id: 'FOOD', label: 'Food Court', desc: 'East Concessions', activeColor: 'bg-amber-500 text-white' },
                    { id: 'EXIT', label: 'Emergency Exit', desc: 'Sector Door G-4', activeColor: 'bg-rose-500 text-white' },
                  ].map((wp) => (
                    <button
                      key={wp.id}
                      onClick={() => setActiveWaypoint(wp.id as any)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold text-left transition duration-200 flex-1 min-w-[120px] border cursor-pointer ${
                        activeWaypoint === wp.id 
                          ? `${wp.activeColor} border-transparent shadow-sm scale-102` 
                          : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <span className="block text-[8px] font-mono tracking-widest uppercase opacity-75">{wp.label}</span>
                      <span className="block font-black truncate text-[11px] mt-0.5">{wp.desc}</span>
                    </button>
                  ))}
                </div>

                {/* MAP SIMULATOR VISUAL */}
                <div className="h-64 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 relative overflow-hidden flex items-center justify-center">
                  
                  {/* Decorative Field Grid lines */}
                  <div className="absolute inset-4 border border-dashed border-slate-300 dark:border-slate-800 rounded-xl flex items-center justify-center pointer-events-none">
                    <div className="w-1/2 h-full border-r border-dashed border-slate-300 dark:border-slate-800" />
                    <div className="absolute w-24 h-24 border border-dashed border-slate-300 dark:border-slate-800 rounded-full" />
                  </div>

                  {/* Waypoint Markers */}
                  {/* Gate West */}
                  <div className="absolute left-10 top-1/2 -translate-y-1/2 flex flex-col items-center">
                    <div className={`p-2 rounded-full border-2 border-white dark:border-slate-950 shadow-md ${activeWaypoint === 'GATE' ? 'bg-emerald-500 text-white scale-125 animate-pulse' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                      <MapPin className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[8px] font-black text-slate-400 uppercase mt-1">Gate</span>
                  </div>

                  {/* Security Zone */}
                  <div className="absolute left-1/3 top-1/3 flex flex-col items-center">
                    <div className={`p-2 rounded-full border-2 border-white dark:border-slate-950 shadow-md ${activeWaypoint === 'SECURITY' ? 'bg-indigo-500 text-white scale-125 animate-pulse' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                      <Activity className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[8px] font-black text-slate-400 uppercase mt-1">Security</span>
                  </div>

                  {/* Restroom */}
                  <div className="absolute left-1/2 bottom-12 flex flex-col items-center">
                    <div className={`p-2 rounded-full border-2 border-white dark:border-slate-950 shadow-md ${activeWaypoint === 'RESTROOM' ? 'bg-sky-500 text-white scale-125 animate-pulse' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                      <Compass className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[8px] font-black text-slate-400 uppercase mt-1">Restroom</span>
                  </div>

                  {/* Food Court */}
                  <div className="absolute right-1/3 top-10 flex flex-col items-center">
                    <div className={`p-2 rounded-full border-2 border-white dark:border-slate-950 shadow-md ${activeWaypoint === 'FOOD' ? 'bg-amber-500 text-white scale-125 animate-pulse' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                      <Utensils className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[8px] font-black text-slate-400 uppercase mt-1">Snacks</span>
                  </div>

                  {/* Target Seat */}
                  <div className="absolute right-12 top-1/2 -translate-y-1/2 flex flex-col items-center">
                    <div className={`p-2 rounded-full border-2 border-white dark:border-slate-950 shadow-lg ${activeWaypoint === 'SEAT' ? 'bg-[#2E7D32] text-white scale-130 animate-ping' : 'bg-emerald-500/10 text-[#2E7D32]'}`}>
                      <Award className="w-4 h-4" />
                    </div>
                    <span className="text-[8px] font-black text-emerald-500 uppercase mt-1">Seat {activeSeatInfo.split(' ').pop()}</span>
                  </div>

                  {/* Emergency exit */}
                  <div className="absolute right-1/4 bottom-8 flex flex-col items-center">
                    <div className={`p-2 rounded-full border-2 border-white dark:border-slate-950 shadow-md ${activeWaypoint === 'EXIT' ? 'bg-rose-500 text-white scale-125 animate-pulse' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                      <ShieldAlert className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[8px] font-black text-slate-400 uppercase mt-1">Evac Exit</span>
                  </div>

                  {/* Routing Connection line (animated dots) */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none">
                    {activeWaypoint === 'GATE' && (
                      <line x1="12%" y1="50%" x2="35%" y2="35%" stroke="#10b981" strokeWidth="2.5" strokeDasharray="6,4" className="animate-pulse" />
                    )}
                    {activeWaypoint === 'SECURITY' && (
                      <line x1="35%" y1="35%" x2="68%" y2="15%" stroke="#6366f1" strokeWidth="2.5" strokeDasharray="6,4" className="animate-pulse" />
                    )}
                    {activeWaypoint === 'SEAT' && (
                      <path d="M 12%,50% Q 35%,30% 68%,15% T 88%,50%" fill="none" stroke="#16a34a" strokeWidth="3.5" strokeDasharray="8,5" />
                    )}
                  </svg>

                  {/* Floating directions card */}
                  <div className="absolute bottom-3 left-3 bg-white dark:bg-slate-950 rounded-xl px-3 py-2 border border-slate-200 dark:border-slate-800 text-[10px] space-y-1 max-w-[200px] text-left">
                    <span className="font-bold uppercase text-[#2E7D32] block">Navigation Instruction</span>
                    <p className="text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                      {activeWaypoint === 'GATE' && 'Access verified! Stand on the left lane toward Sector Entrance East Turnstiles.'}
                      {activeWaypoint === 'SECURITY' && 'Proceed to Delta checkpoint. Ensure metal objects are removed from pockets.'}
                      {activeWaypoint === 'SEAT' && `Enter tribunes via Entrance Staircase 3A, row up directly. Your seat is in premium Row 3.`}
                      {activeWaypoint === 'RESTROOM' && 'Restrooms located behind Section B. Single occupancies and wheelchair cabins available.'}
                      {activeWaypoint === 'FOOD' && 'Concession point offering warm Gladiator Burgers and chilled beverages. Skip queuing via local food ordering.'}
                      {activeWaypoint === 'EXIT' && 'In case of fire/evacuation, walk steadily toward Exit Gate G-4 directly behind East Concourse.'}
                    </p>
                  </div>
                </div>

                {/* Waypoint details breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/60">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Suggested Entry Milestones</span>
                    <div className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                      <span className="font-black text-emerald-500">✓</span>
                      <span>Turnstile Security Entry: <strong>Completed</strong></span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                      <span className="font-black text-slate-400">•</span>
                      <span>Ticket Validation Checkpoint: <strong>Verified</strong></span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                      <span className="font-black text-slate-400">•</span>
                      <span>Target Seat Location: <strong>Arrive in 4 mins</strong></span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Proximity Alerts</span>
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>Nearby Washroom: <strong className="text-slate-800 dark:text-slate-200">Sector East Block A (35m)</strong></span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      <span>F&B concessions: <strong className="text-amber-600">Pre-orders open in Food tab</strong></span>
                    </div>
                  </div>
                </div>
              </div>

              {/* STADIUM TELEMETRY INFOBAR */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* MATCH DAY TIMETABLE CARD */}
                <div className="bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
                  <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-wider">🗓️ Matchday Schedule Info</h4>
                  
                  <div className="space-y-3.5 text-xs">
                    <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-950 pb-2">
                      <span className="text-slate-400 font-bold">18:00</span>
                      <span className="text-slate-800 dark:text-slate-200 font-extrabold text-right">Gates Officially Open</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-950 pb-2">
                      <span className="text-slate-400 font-bold">18:30</span>
                      <span className="text-emerald-500 font-black text-right flex items-center gap-1">
                        Checked-In Period (Active)
                      </span>
                    </div>
                    <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-950 pb-2">
                      <span className="text-slate-400 font-bold">20:00</span>
                      <span className="text-slate-800 dark:text-slate-200 font-extrabold text-right">Team Warm-Up Ceremony</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-950 pb-2">
                      <span className="text-slate-400 font-bold">20:45</span>
                      <span className="text-rose-500 font-black text-right font-mono">KICK-OFF</span>
                    </div>
                    <div className="flex justify-between items-center pb-1">
                      <span className="text-slate-400 font-bold">22:30</span>
                      <span className="text-slate-800 dark:text-slate-200 font-extrabold text-right">Exit / Checkout Window</span>
                    </div>
                  </div>
                </div>

                {/* CENTRAL BROADCAST BROADCAST BAR */}
                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/80 pb-2">
                    <span className="text-[10px] font-black uppercase text-blue-500 tracking-wider">📢 Broadcast Board</span>
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                  </div>
                  <div className="space-y-3.5 max-h-40 overflow-y-auto pr-1">
                    {matchState.announcementsList && matchState.announcementsList.length > 0 ? (
                      matchState.announcementsList.slice(0, 3).map((ann: any) => (
                        <div key={ann.id} className="space-y-0.5">
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-350">{ann.text}</p>
                          <span className="text-[9px] text-slate-400 font-mono block">Time: {ann.time}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 italic">No recent central operations updates.</p>
                    )}
                  </div>
                </div>

                {/* EMERGENCY BROADCAST */}
                <div className="bg-rose-500/10 text-rose-600 dark:text-rose-400 p-6 rounded-3xl border border-rose-500/25 space-y-3">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 animate-pulse" />
                    <h4 className="text-xs font-black uppercase tracking-widest">Operations Safe-Guide</h4>
                  </div>
                  <p className="text-2xs font-semibold leading-relaxed">
                    Always respect safety lines, steward signs, and emergency directions. Stewards and Medical personnel are stationed at the base of every staircase. Standard emergency assembly points are marked on the visual map above.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* STATE 3: CHECK OUT STATUS */}
        {hubState === 'CHECKED_OUT' && (
          <motion.div 
            key="checked-out"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6"
          >
            <div className="text-center max-w-xl mx-auto space-y-4 py-6">
              <div className="inline-flex p-3 bg-rose-500/10 text-rose-500 rounded-full">
                <LogOut className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase">Thank You for Visiting SwissArena!</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                We hope you enjoyed the FIFA World Cup action. Your check-out ticket is cleared and saved. Below is a summary of your session history and dynamic stats.
              </p>
            </div>

            {/* MATCH SUMMARY DATA */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-100 dark:border-slate-900">
              
              <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 space-y-3">
                <span className="text-[10px] text-[#2E7D32] font-black uppercase tracking-wider block">⚽ Match Summary</span>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-bold">Teams:</span>
                    <span className="text-slate-800 dark:text-slate-200 font-extrabold">Switzerland vs Italy</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-bold">Final Score:</span>
                    <span className="text-[#2E7D32] font-black font-mono">Switzerland 2 – 1 Italy</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-bold">Attendance:</span>
                    <span className="text-slate-800 dark:text-slate-200 font-extrabold font-mono">42,000 Seats (100% capacity)</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 space-y-3">
                <span className="text-[10px] text-amber-500 font-black uppercase tracking-wider block">🍿 Order & Concessions History</span>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-bold">Food Delivered:</span>
                    <span className="text-slate-800 dark:text-slate-200 font-extrabold font-mono">{deliveredSnacks || 1} Orders</span>
                  </div>
                  <div className="text-2xs text-slate-500 font-bold truncate">
                    {snacksListText}
                  </div>
                  <div className="flex justify-between text-xs border-t border-slate-200/30 pt-1">
                    <span className="text-slate-400 font-bold">Loyalty Points:</span>
                    <span className="text-amber-500 font-black">+150 Swiss Fans Points</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 space-y-3">
                <span className="text-[10px] text-indigo-500 font-black uppercase tracking-wider block">⌚ Session Timeline</span>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-bold">Total Time Spent:</span>
                    <span className="text-slate-800 dark:text-slate-200 font-extrabold font-mono">3h 45m</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-bold">Checked In:</span>
                    <span className="text-slate-800 dark:text-slate-200 font-extrabold font-mono">{record?.entryTime || '18:32 PM'}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-bold">Checked Out:</span>
                    <span className="text-slate-800 dark:text-slate-200 font-extrabold font-mono">{record?.exitTime || '22:15 PM'}</span>
                  </div>
                </div>
              </div>

            </div>

            <div className="flex justify-center pt-6">
              <button
                onClick={() => setInternalState('FEEDBACK')}
                className="px-6 py-3 bg-[#2E7D32] hover:bg-emerald-600 text-white font-black uppercase tracking-wider rounded-2xl shadow-lg transition flex items-center gap-2 cursor-pointer text-xs"
              >
                Provide Matchday Feedback <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STATE 4: POST-MATCH FEEDBACK STAR MATRIX */}
        {hubState === 'FEEDBACK' && (
          <motion.div 
            key="feedback"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6 max-w-2xl mx-auto"
          >
            <div>
              <h4 className="text-base font-black text-slate-800 dark:text-white uppercase tracking-tight text-center">
                📊 Rate Your SwissArena Experience
              </h4>
              <p className="text-2xs text-slate-400 font-semibold text-center mt-1">Help us calibrate stadium crowd management and amenities by providing real-time satisfaction parameters.</p>
            </div>

            {feedbackSubmitted ? (
              <div className="text-center py-12 space-y-4 animate-pulse">
                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950 text-emerald-500 rounded-full flex items-center justify-center mx-auto text-2xl font-black">
                  ✓
                </div>
                <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase">Feedback Submitted Successfully!</h4>
                <p className="text-2xs text-slate-400 font-bold">Fusing rating parameters into AI operations matrix...</p>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                
                {/* 7 Star Matrices */}
                <div className="space-y-3.5">
                  {[
                    { key: 'stadium' as const, label: 'Stadium Experience', desc: 'Seat accessibility and general venue design' },
                    { key: 'seat' as const, label: 'Seat Comfort', desc: 'Cushion padding quality and game sighting' },
                    { key: 'food' as const, label: 'Food & Beverage Quality', desc: 'Snack preparation speed and pricing' },
                    { key: 'navigation' as const, label: 'Navigation Experience', desc: 'Wayfinding clarity on live vector map' },
                    { key: 'crowd' as const, label: 'Crowd Management', desc: 'Turnstile wait times and pedestrian flow' },
                    { key: 'cleanliness' as const, label: 'Arena Cleanliness', desc: 'Concourse hygiene and restroom upkeep' },
                    { key: 'overall' as const, label: 'Overall Matchday Satisfaction', desc: 'Ultimate SwissArena OS satisfaction score' },
                  ].map((field) => (
                    <div key={field.key} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-150 dark:border-slate-900/60 text-xs">
                      <div>
                        <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 block">{field.label}</span>
                        <span className="text-[10px] text-slate-400 font-bold block">{field.desc}</span>
                      </div>
                      
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => {
                          const value = i + 1;
                          const active = feedback[field.key] >= value;
                          return (
                            <button
                              type="button"
                              key={i}
                              onClick={() => setFeedback(prev => ({ ...prev, [field.key]: value }))}
                              className="p-1 text-amber-400 hover:scale-110 transition cursor-pointer"
                            >
                              <Star className={`w-4 h-4 ${active ? 'fill-current text-amber-500' : 'text-slate-300 dark:text-slate-750'}`} />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Optional Comments Box */}
                <div className="space-y-1">
                  <label className="text-2xs font-black text-slate-400 uppercase tracking-wider block">Additional Suggestions / Comments</label>
                  <textarea
                    value={feedback.comments}
                    onChange={(e) => setFeedback(prev => ({ ...prev, comments: e.target.value }))}
                    placeholder="Provide optional feedback about stewards, lines, or S-Bahn integration..."
                    className="w-full px-4 py-2.5 text-xs bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800 focus:border-[#2E7D32] text-slate-800 dark:text-slate-200 placeholder-slate-400 outline-none h-20 resize-none font-semibold"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#2E7D32] hover:bg-emerald-600 text-white font-black uppercase rounded-2xl text-xs flex items-center gap-1.5 shadow-md transition cursor-pointer"
                  >
                    Submit Satisfaction Report <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        )}

        {/* STATE 5: DIGITAL KEEPSAKE SOUVENIR */}
        {hubState === 'KEEPSAKE' && (
          <motion.div 
            key="keepsake"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6 max-w-xl mx-auto"
          >
            {/* Download Keepsake Certificate Wrapper */}
            <div className="bg-gradient-to-br from-slate-950 via-[#0A0F0D] to-slate-900 border-4 border-amber-500/20 text-white rounded-3xl p-6 shadow-2xl relative overflow-hidden space-y-6">
              
              <div className="absolute inset-2 border border-amber-500/10 pointer-events-none rounded-2xl" />
              
              <div className="text-center space-y-2 relative">
                <span className="text-[10px] font-mono font-black text-amber-500 uppercase tracking-widest block flex items-center justify-center gap-1">
                  <Award className="w-3.5 h-3.5 animate-pulse text-amber-400" /> DIGITAL KEEPSAKE CERTIFICATE
                </span>
                <h3 className="text-2xl font-black uppercase font-sans tracking-tight">FIFA World Cup Zurich 2026</h3>
                <div className="w-12 h-1 bg-amber-500/50 mx-auto rounded-full" />
              </div>

              {/* Certified text */}
              <div className="text-center space-y-4 py-3">
                <p className="text-[11px] text-slate-400 font-mono italic">This certifies that football supporter</p>
                <p className="text-xl font-black text-amber-400 tracking-tight uppercase">
                  {currentUser ? currentUser.fullName : 'Reto Gasser'}
                </p>
                <p className="text-[11px] text-slate-300 max-w-sm mx-auto font-semibold leading-relaxed">
                  Was present live at the magnificent <strong>SwissArena Stadium</strong> to witness the historic fixture of Switzerland vs Italy.
                </p>
              </div>

              {/* Grid with ticket metrics */}
              <div className="grid grid-cols-2 gap-4 bg-white/5 p-4 rounded-2xl border border-white/5 text-xs text-left">
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-400 block font-bold">MATCHDAY FIXTURE</span>
                  <span className="font-extrabold text-slate-100 block">Switzerland 2 – 1 Italy</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-400 block font-bold">OFFICIAL ATTENDANCE</span>
                  <span className="font-extrabold text-slate-100 block">42,000 Fans Seated</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-400 block font-bold">YOUR SEAT COORDINATES</span>
                  <span className="font-mono font-black text-emerald-400 block">{activeSeatInfo}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-400 block font-bold">TICKET LEVEL</span>
                  <span className="font-extrabold text-amber-400 block">
                    🌟 VIP / Premium Pass
                  </span>
                </div>
              </div>

              {/* Certificate Bottom */}
              <div className="flex items-center justify-between border-t border-white/5 pt-4">
                <div className="text-left">
                  <span className="text-[8px] text-slate-400 block">MATCH DATE</span>
                  <span className="text-2xs font-bold text-slate-200">July 12, 2026</span>
                </div>

                <div className="border-2 border-amber-500/25 text-amber-500/60 p-1.5 rounded-full text-[9px] font-black uppercase font-mono tracking-wider rotate-[-12deg]">
                  SwissArena Official
                </div>

                <div className="text-right">
                  <span className="text-[8px] text-slate-400 block">UNIQUE REGISTRATION</span>
                  <span className="text-2xs font-mono text-slate-300 font-bold">{activeTicketId}</span>
                </div>
              </div>
            </div>

            {/* ACTION TRIGGERS */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={() => alert("Certificate downloaded to device files! Check your Download folder.")}
                className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black uppercase text-xs rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Download className="w-4 h-4" /> Download Certificate
              </button>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleShareDemo('X / Twitter')}
                  className="p-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-2xl transition cursor-pointer"
                  title="Share on Twitter"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => alert("Link copied to clipboard!")}
                  className="p-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-2xl transition cursor-pointer"
                  title="Copy link"
                >
                  <Ticket className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
