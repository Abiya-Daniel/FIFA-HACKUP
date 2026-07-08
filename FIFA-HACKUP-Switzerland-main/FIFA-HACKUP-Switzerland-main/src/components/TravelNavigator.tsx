import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  MapPin, 
  Navigation, 
  Clock, 
  TrendingUp, 
  ShieldCheck, 
  Layers, 
  Plus, 
  Minus, 
  RotateCcw, 
  Accessibility, 
  Leaf, 
  Flame,
  Train,
  Car,
  ChevronRight,
  Info,
  HelpCircle,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TravelNavigatorProps {
  userSeatInfo?: string;
}

type StartPointId = 'airport' | 'main-station' | 'downtown' | 'oerlikon-fan';
type TransitMode = 'metro' | 'taxi' | 'ebus' | 'walking';
type IndoorDestId = 'seat' | 'concessions' | 'wc' | 'elevator' | 'vip' | 'medical';

interface StartPoint {
  id: StartPointId;
  name: string;
  description: string;
  distance: number; // in km
  baseEta: number; // in mins
  co2Savings: number; // kg saved vs fuel car
  coordinates: { x: number; y: number };
}

interface IndoorDestination {
  id: IndoorDestId;
  name: string;
  level: 1 | 2 | 3;
  description: string;
  gate: string;
  walkingTime: string;
  coordinates: { x: number; y: number };
}

export default function TravelNavigator({ userSeatInfo }: TravelNavigatorProps) {
  // Navigation mode: local Zurich transit or Indoor stadium navigation
  const [navScope, setNavScope] = useState<'outdoor' | 'indoor'>('outdoor');
  
  // Outdoor selection state
  const [selectedStart, setSelectedStart] = useState<StartPointId>('main-station');
  const [activeTransit, setActiveTransit] = useState<TransitMode>('metro');
  const [showAccessibleOnly, setShowAccessibleOnly] = useState(false);
  const [prioritizeGreen, setPrioritizeGreen] = useState(false);
  const [isLiveTracking, setIsLiveTracking] = useState(false);
  const [savedRoutes, setSavedRoutes] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Indoor selection state
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3>(1);
  const [selectedIndoorDest, setSelectedIndoorDest] = useState<IndoorDestId>('seat');

  // Trigger brief alert toasts
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Load saved routes from localStorage on mount
  useEffect(() => {
    const cached = localStorage.getItem('swissarena_saved_routes');
    if (cached) {
      try {
        setSavedRoutes(JSON.parse(cached));
      } catch (e) {
        console.error('Failed to parse saved routes', e);
      }
    }
  }, []);

  const handleSaveRoute = () => {
    const routeString = `${selectedStart.toUpperCase()} to SwissArena via ${activeTransit.toUpperCase()}`;
    if (savedRoutes.includes(routeString)) {
      showToast('Route is already in your saved itineraries.');
      return;
    }
    const updated = [...savedRoutes, routeString];
    setSavedRoutes(updated);
    localStorage.setItem('swissarena_saved_routes', JSON.stringify(updated));
    showToast('🏆 Itinerary saved to local storage!');
  };

  const handleClearSavedRoutes = () => {
    setSavedRoutes([]);
    localStorage.removeItem('swissarena_saved_routes');
    showToast('Saved routes cleared.');
  };

  // Simulated Start points
  const startPoints: StartPoint[] = [
    { 
      id: 'airport', 
      name: 'Zurich Airport (ZRH)', 
      description: 'Terminal departures to North portal', 
      distance: 9.8, 
      baseEta: 12, 
      co2Savings: 2.4,
      coordinates: { x: 180, y: 70 } 
    },
    { 
      id: 'main-station', 
      name: 'Zurich Hauptbahnhof (HB)', 
      description: 'City center express platforms', 
      distance: 12.4, 
      baseEta: 15, 
      co2Savings: 3.1,
      coordinates: { x: 140, y: 380 } 
    },
    { 
      id: 'downtown', 
      name: 'Limmatquai Old Town', 
      description: 'Scenic lakeside fan meeting zone', 
      distance: 14.1, 
      baseEta: 18, 
      co2Savings: 3.6,
      coordinates: { x: 280, y: 440 } 
    },
    { 
      id: 'oerlikon-fan', 
      name: 'Oerlikon Fan Zone Arena', 
      description: 'High-density supporter screening hub', 
      distance: 4.5, 
      baseEta: 8, 
      co2Savings: 1.1,
      coordinates: { x: 380, y: 260 } 
    }
  ];

  // Indoor destinations
  const indoorDestinations: IndoorDestination[] = [
    { 
      id: 'seat', 
      name: userSeatInfo ? `Your Assigned Seat (${userSeatInfo})` : 'Assigned Seat Section D (Row 12)', 
      level: 2, 
      description: 'Your premium seat with high-angle tactical view access.', 
      gate: 'Gate 3', 
      walkingTime: '3 mins',
      coordinates: { x: 500, y: 220 } 
    },
    { 
      id: 'concessions', 
      name: 'Swiss Gourmet Food Court', 
      level: 1, 
      description: 'Concession stalls serving Alpine raclette burgers and local premium beverages.', 
      gate: 'Gate 1', 
      walkingTime: '1.5 mins',
      coordinates: { x: 320, y: 380 } 
    },
    { 
      id: 'wc', 
      name: 'South Wing WC Blocks', 
      level: 1, 
      description: 'Sanitized modern restrooms with active zero-wait indicators.', 
      gate: 'Gate 2', 
      walkingTime: '1 min',
      coordinates: { x: 680, y: 380 } 
    },
    { 
      id: 'elevator', 
      name: 'Priority Accessible Elevator 4', 
      level: 1, 
      description: 'Ramp-connected zero-step priority elevator for accessible mobility.', 
      gate: 'Gate 4', 
      walkingTime: '2 mins',
      coordinates: { x: 680, y: 150 } 
    },
    { 
      id: 'vip', 
      name: 'VIP Skybox Club Lounge', 
      level: 3, 
      description: 'Exclusive lounge catering to Elite category tickets & delegates.', 
      gate: 'VIP West Entrance', 
      walkingTime: '4 mins',
      coordinates: { x: 320, y: 150 } 
    },
    { 
      id: 'medical', 
      name: 'First-Aid Medical Sanctuary', 
      level: 1, 
      description: 'Fully equipped stadium first aid station staffed by Zurich paramedics.', 
      gate: 'Gate B Outpost', 
      walkingTime: '2.5 mins',
      coordinates: { x: 500, y: 430 } 
    }
  ];

  const startInfo = startPoints.find(p => p.id === selectedStart) || startPoints[1];
  const indoorInfo = indoorDestinations.find(d => d.id === selectedIndoorDest) || indoorDestinations[0];

  // Helper factors to adjust ETA and distance dynamically
  const getSpeedMultiplier = () => {
    if (activeTransit === 'metro') return 1.0;
    if (activeTransit === 'taxi') return 1.4; // Taxis are faster but subject to traffic
    if (activeTransit === 'ebus') return 1.15;
    return 3.5; // Walking speed
  };

  const getCO2Factor = () => {
    if (activeTransit === 'metro') return startInfo.co2Savings * 1.25;
    if (activeTransit === 'ebus') return startInfo.co2Savings * 1.1;
    if (activeTransit === 'taxi') return startInfo.co2Savings * 0.15; // lower savings for single car
    return startInfo.co2Savings * 1.5; // Walking has perfect savings
  };

  const currentEta = Math.round(startInfo.baseEta * getSpeedMultiplier() * (showAccessibleOnly ? 1.1 : 1.0));
  const currentDistance = parseFloat((startInfo.distance * (prioritizeGreen ? 0.95 : 1.0)).toFixed(1));
  const currentCO2 = parseFloat((getCO2Factor()).toFixed(1));
  const expectedCost = activeTransit === 'walking' ? 0 : activeTransit === 'taxi' ? Math.round(currentDistance * 3.5) : 5;

  return (
    <div className="w-full space-y-6">
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-slate-900 border border-emerald-500/30 text-emerald-400 text-xs font-black uppercase tracking-wider rounded-xl shadow-2xl flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Panel */}
      <div className="glass-panel rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-slate-200/10 dark:border-slate-800/10 text-left">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-indigo-500/20 mb-2">
            🧭 Swiss Navigation OS v2.1
          </span>
          <h2 className="text-2xl font-black text-slate-850 dark:text-white uppercase tracking-tight">
            Visual Travel Companion
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time visual route mapping from Airport & Swiss transport lines directly to your seating block.
          </p>
        </div>

        {/* Tab Scopes Switch */}
        <div className="flex bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200/50 dark:border-slate-800/80 w-full md:w-auto">
          <button
            onClick={() => setNavScope('outdoor')}
            className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer ${
              navScope === 'outdoor'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Train className="w-3.5 h-3.5" />
            Zurich Transit
          </button>
          <button
            onClick={() => {
              setNavScope('indoor');
              // Automatically match level to current destination
              setSelectedLevel(indoorInfo.level);
            }}
            className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer ${
              navScope === 'indoor'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Indoor Arena Path
          </button>
        </div>
      </div>

      {/* Main Grid content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Column: Route Setup & Filters */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          
          <div className="glass-panel rounded-3xl p-6 border-slate-200/10 dark:border-slate-800/10 space-y-5 text-left">
            {navScope === 'outdoor' ? (
              <>
                {/* START POINT PICKER */}
                <div className="space-y-2">
                  <label htmlFor="start-station-select" className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
                    1. Select Departure Station
                  </label>
                  <div className="grid grid-cols-1 gap-2.5">
                    {startPoints.map((pt) => (
                      <button
                        key={pt.id}
                        id={`start-pt-${pt.id}`}
                        onClick={() => setSelectedStart(pt.id)}
                        className={`w-full p-3.5 rounded-2xl border text-left transition relative overflow-hidden flex items-start gap-3 cursor-pointer ${
                          selectedStart === pt.id
                            ? 'bg-indigo-600/10 border-indigo-500/80 shadow-[0_0_15px_rgba(79,70,229,0.1)]'
                            : 'bg-white dark:bg-slate-950/60 border-slate-200/60 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-white/5'
                        }`}
                      >
                        {selectedStart === pt.id && (
                          <div className="absolute right-3 top-3 w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                        )}
                        <span className="text-lg mt-0.5">🇨🇭</span>
                        <div>
                          <h4 className={`text-xs font-black ${selectedStart === pt.id ? 'text-indigo-500' : 'text-slate-800 dark:text-white'}`}>
                            {pt.name}
                          </h4>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium leading-tight">
                            {pt.description}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* TRANSIT MODE TOGGLES */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
                    2. Choose Transit Mode
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: 'metro', label: 'S-Bahn', icon: '🚅' },
                      { id: 'ebus', label: 'eBus', icon: '🚌' },
                      { id: 'taxi', label: 'Tesla Cab', icon: '🚕' },
                      { id: 'walking', label: 'Walk', icon: '🏃' }
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        onClick={() => setActiveTransit(mode.id as TransitMode)}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition cursor-pointer ${
                          activeTransit === mode.id
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                            : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <span className="text-base mb-1">{mode.icon}</span>
                        <span className="text-[9px] font-black uppercase tracking-wider">{mode.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* TOGGLE FILTERS */}
                <div className="space-y-2.5 border-t border-slate-200/10 dark:border-slate-800/20 pt-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
                    3. Routing Refinements
                  </label>
                  <div className="space-y-2">
                    <button
                      onClick={() => setShowAccessibleOnly(!showAccessibleOnly)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border transition cursor-pointer text-left ${
                        showAccessibleOnly 
                          ? 'bg-blue-600/10 border-blue-500/50 text-blue-400' 
                          : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Accessibility className={`w-4 h-4 ${showAccessibleOnly ? 'text-blue-400' : 'text-slate-400'}`} />
                        <span className="text-xs font-semibold">Priority Accessible Ramps Only</span>
                      </div>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold font-mono ${showAccessibleOnly ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                        {showAccessibleOnly ? 'ENABLED' : 'OFF'}
                      </span>
                    </button>

                    <button
                      onClick={() => setPrioritizeGreen(!prioritizeGreen)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border transition cursor-pointer text-left ${
                        prioritizeGreen 
                          ? 'bg-emerald-600/10 border-emerald-500/50 text-emerald-400' 
                          : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Leaf className={`w-4 h-4 ${prioritizeGreen ? 'text-emerald-400' : 'text-slate-400'}`} />
                        <span className="text-xs font-semibold">Prioritize 100% Green Transit</span>
                      </div>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold font-mono ${prioritizeGreen ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                        {prioritizeGreen ? 'ACTIVE' : 'OFF'}
                      </span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* STADIUM INTERIOR LEVEL SELECTOR */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
                    1. Arena Deck Level
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { lvl: 1, label: 'L1 Atrium' },
                      { lvl: 2, label: 'L2 Concourse' },
                      { lvl: 3, label: 'L3 VIP Deck' }
                    ].map((item) => (
                      <button
                        key={item.lvl}
                        onClick={() => setSelectedLevel(item.lvl as any)}
                        className={`py-2 rounded-xl border text-center transition text-xs font-bold uppercase tracking-wider cursor-pointer ${
                          selectedLevel === item.lvl
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* DESTINATION SELECTION */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
                    2. Select Destination Point
                  </label>
                  <div className="grid grid-cols-1 gap-2 max-h-[290px] overflow-y-auto pr-1">
                    {indoorDestinations.map((dest) => (
                      <button
                        key={dest.id}
                        id={`dest-pt-${dest.id}`}
                        onClick={() => {
                          setSelectedIndoorDest(dest.id);
                          setSelectedLevel(dest.level);
                        }}
                        className={`w-full p-3 rounded-xl border text-left transition flex items-start gap-3 relative cursor-pointer ${
                          selectedIndoorDest === dest.id
                            ? 'bg-indigo-600/10 border-indigo-500/80'
                            : 'bg-white dark:bg-slate-950/40 border-slate-200/60 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-white/5'
                        }`}
                      >
                        <span className="text-base mt-0.5">
                          {dest.id === 'seat' ? '🎟️' : dest.id === 'concessions' ? '🍔' : dest.id === 'wc' ? '🚽' : dest.id === 'elevator' ? '♿' : dest.id === 'vip' ? '👑' : '🚑'}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className={`text-xs font-black truncate ${selectedIndoorDest === dest.id ? 'text-indigo-500' : 'text-slate-800 dark:text-white'}`}>
                              {dest.name}
                            </h4>
                            <span className="text-[9px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded ml-1 select-none">
                              LVL {dest.level}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 truncate font-semibold">
                            {dest.description}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* NEAREST FACILITIES QUICK STATS */}
                <div className="bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800/80 space-y-1.5">
                  <h4 className="text-[9px] font-black uppercase tracking-wider text-slate-400">Indoor Landmark Access Info</h4>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="bg-white/5 p-2 rounded-lg">
                      <span className="text-slate-400 block text-[8px] uppercase font-bold">Closest Gate</span>
                      <span className="font-extrabold text-slate-850 dark:text-white">{indoorInfo.gate}</span>
                    </div>
                    <div className="bg-white/5 p-2 rounded-lg">
                      <span className="text-slate-400 block text-[8px] uppercase font-bold">Expected Queue</span>
                      <span className="font-extrabold text-emerald-400">⚡ Fast Track (&lt; 2 mins)</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Saved Routes Panel */}
          <div className="glass-panel rounded-3xl p-5 border-slate-200/10 dark:border-slate-800/10 space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-slate-200/10 dark:border-slate-800/20 pb-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-850 dark:text-white">💾 Saved Matchday Itineraries</h4>
              {savedRoutes.length > 0 && (
                <button 
                  onClick={handleClearSavedRoutes} 
                  className="text-[9px] font-bold text-red-500 hover:underline cursor-pointer uppercase"
                >
                  Clear
                </button>
              )}
            </div>

            {savedRoutes.length > 0 ? (
              <div className="space-y-2 max-h-[110px] overflow-y-auto">
                {savedRoutes.map((route, idx) => (
                  <div key={idx} className="bg-slate-50 dark:bg-white/5 p-2.5 rounded-xl border border-slate-200/40 dark:border-slate-800/40 flex items-center justify-between text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                    <span className="truncate">{route}</span>
                    <span className="text-emerald-500 font-mono font-bold select-none text-[9px] bg-emerald-500/15 px-1.5 py-0.5 rounded-full">ACTIVE</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[10px] text-slate-500 leading-normal">
                No custom routes saved. Select a departure station, choose your transit, and click "Save Itinerary" below to pin it.
              </p>
            )}
          </div>

        </div>

        {/* Right Column: Dynamic Route map visualization */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          
          <div className="glass-panel rounded-3xl p-6 border-slate-200/10 dark:border-slate-800/10 flex flex-col justify-between h-full relative overflow-hidden text-left min-h-[460px]">
            
            {/* Header Telemetry stats */}
            <div className="flex flex-wrap items-center justify-between gap-4 z-10 border-b border-slate-200/10 dark:border-slate-800/20 pb-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20`}>
                  <Compass className="w-5 h-5 animate-spin" style={{ animationDuration: '8s' }} />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-850 dark:text-white">
                    {navScope === 'outdoor' ? 'Live GPS Route Telemetry' : 'Indoor Level Mapping'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium">
                    {navScope === 'outdoor' 
                      ? `Starting: ${startInfo.name}`
                      : `Destination: ${indoorInfo.name}`
                    }
                  </p>
                </div>
              </div>

              {/* LIVE RECALCULATE STATE OVERLAY */}
              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[9px] font-mono font-black text-slate-800 dark:text-slate-300">AUTO-SYNC ACTIVE</span>
              </div>
            </div>

            {/* VECTOR MAP CANVAS STAGE */}
            <div className="relative my-6 w-full h-[280px] bg-slate-100 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center">
              
              {navScope === 'outdoor' ? (
                /* OUTDOOR ZURICH MAP */
                <svg className="w-full h-full" viewBox="0 0 600 500" fill="none">
                  {/* Grid Lines for technical styling */}
                  <defs>
                    <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(148, 163, 184, 0.05)" strokeWidth="1" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />

                  {/* Main Zurich Lake Contour */}
                  <path d="M 120 450 Q 220 480 290 420 T 360 480" stroke="rgba(14, 165, 233, 0.2)" strokeWidth="48" strokeLinecap="round" strokeLinejoin="round" />
                  <text x="210" y="475" className="text-[9px] font-black tracking-widest text-sky-500/40 font-mono" fill="currentColor">LAKE ZURICH</text>

                  {/* Transit Routes Paths */}
                  {/* Airport Route Line */}
                  <path d="M 180 70 L 250 150 L 320 200 L 400 250" stroke={selectedStart === 'airport' ? '#6366f1' : 'rgba(148, 163, 184, 0.15)'} strokeWidth={selectedStart === 'airport' ? '4' : '2'} strokeDasharray={selectedStart === 'airport' ? '0' : '4,4'} strokeLinecap="round" className={selectedStart === 'airport' ? 'animate-pulse' : ''} />
                  
                  {/* Main Station Route Line */}
                  <path d="M 140 380 L 220 300 L 320 240 L 400 250" stroke={selectedStart === 'main-station' ? '#6366f1' : 'rgba(148, 163, 184, 0.15)'} strokeWidth={selectedStart === 'main-station' ? '4' : '2'} strokeDasharray={selectedStart === 'main-station' ? '0' : '4,4'} strokeLinecap="round" />

                  {/* Downtown Route Line */}
                  <path d="M 280 440 L 300 340 L 350 290 L 400 250" stroke={selectedStart === 'downtown' ? '#6366f1' : 'rgba(148, 163, 184, 0.15)'} strokeWidth={selectedStart === 'downtown' ? '4' : '2'} strokeDasharray={selectedStart === 'downtown' ? '0' : '4,4'} strokeLinecap="round" />

                  {/* Oerlikon Route Line */}
                  <path d="M 380 260 L 400 250" stroke={selectedStart === 'oerlikon-fan' ? '#6366f1' : 'rgba(148, 163, 184, 0.15)'} strokeWidth={selectedStart === 'oerlikon-fan' ? '4' : '2'} strokeDasharray={selectedStart === 'oerlikon-fan' ? '0' : '4,4'} strokeLinecap="round" />

                  {/* Active animated stroke for active path */}
                  {selectedStart && (
                    <motion.path
                      d={
                        selectedStart === 'airport' ? "M 180 70 L 250 150 L 320 200 L 400 250" :
                        selectedStart === 'main-station' ? "M 140 380 L 220 300 L 320 240 L 400 250" :
                        selectedStart === 'downtown' ? "M 280 440 L 300 340 L 350 290 L 400 250" :
                        "M 380 260 L 400 250"
                      }
                      stroke="#f59e0b"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeDasharray="8,12"
                      initial={{ strokeDashoffset: 100 }}
                      animate={{ strokeDashoffset: 0 }}
                      transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                    />
                  )}

                  {/* Map Node Dots */}
                  {startPoints.map((pt) => (
                    <g key={pt.id} className="cursor-pointer" onClick={() => setSelectedStart(pt.id)}>
                      <circle 
                        cx={pt.coordinates.x} 
                        cy={pt.coordinates.y} 
                        r={selectedStart === pt.id ? '10' : '6'} 
                        fill={selectedStart === pt.id ? 'rgba(99, 102, 241, 0.2)' : 'rgba(148, 163, 184, 0.3)'} 
                        className="transition-all"
                      />
                      <circle 
                        cx={pt.coordinates.x} 
                        cy={pt.coordinates.y} 
                        r="4" 
                        fill={selectedStart === pt.id ? '#6366f1' : '#94a3b8'} 
                        className="transition-all"
                      />
                      <text 
                        x={pt.coordinates.x - 20} 
                        y={pt.coordinates.y - 12} 
                        className="text-[9px] font-black text-slate-700 dark:text-slate-300 bg-slate-900 font-sans" 
                        fill="currentColor"
                      >
                        {pt.name.split(' ')[0]}
                      </text>
                    </g>
                  ))}

                  {/* SwissArena Venue Landmark Destination Pin */}
                  <g>
                    {/* Ripple outer waves */}
                    <circle cx="400" cy="250" r="22" fill="none" stroke="rgba(239, 68, 68, 0.15)" strokeWidth="1">
                      <animate attributeName="r" values="10;32;10" dur="3s" repeatCount="indefinite" />
                    </circle>
                    <circle cx="400" cy="250" r="14" fill="rgba(239, 68, 68, 0.2)" />
                    <circle cx="400" cy="250" r="7" fill="#ef4444" />
                    <text x="365" y="222" className="text-[10px] font-black text-red-500 tracking-wider font-mono bg-red-500/10 px-1 rounded" fill="currentColor">🏟️ SWISSARENA</text>
                  </g>
                </svg>
              ) : (
                /* INDOOR ARENA SHIELD SCHEMATIC MAP */
                <svg className="w-full h-full" viewBox="0 0 1000 600" fill="none">
                  {/* Stadium Outer Ring Contour */}
                  <rect x="250" y="80" width="500" height="420" rx="210" stroke="rgba(148, 163, 184, 0.15)" strokeWidth="30" />
                  <rect x="250" y="80" width="500" height="420" rx="210" stroke="#475569" strokeWidth="2" />

                  {/* Playing Pitch Center field */}
                  <rect x="360" y="190" width="280" height="180" rx="8" fill="rgba(16, 185, 129, 0.1)" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="3" />
                  {/* Field line markings */}
                  <circle cx="500" cy="280" r="35" stroke="rgba(16, 185, 129, 0.2)" strokeWidth="2" fill="none" />
                  <line x1="500" y1="190" x2="500" y2="370" stroke="rgba(16, 185, 129, 0.2)" strokeWidth="2" />

                  {/* Gate entrances dotted pathways starting from Gate 1 */}
                  {/* Gate 1 to concessions (bottom-left) */}
                  <path d="M 320 460 Q 300 410 320 380" stroke="rgba(148, 163, 184, 0.2)" strokeWidth="3" strokeDasharray="4,4" />
                  {/* Gate 3 to Seat (top-right) */}
                  <path d="M 500 110 Q 510 160 500 220" stroke="rgba(148, 163, 184, 0.2)" strokeWidth="3" strokeDasharray="4,4" />
                  {/* Gate 2 to Restroom (bottom-right) */}
                  <path d="M 680 460 Q 700 410 680 380" stroke="rgba(148, 163, 184, 0.2)" strokeWidth="3" strokeDasharray="4,4" />

                  {/* Dynamic active visual walking vector line leading to currently selected indoor destination */}
                  {selectedIndoorDest && (
                    <motion.path
                      d={
                        selectedIndoorDest === 'seat' ? "M 500 110 Q 510 160 500 220" :
                        selectedIndoorDest === 'concessions' ? "M 320 460 Q 300 410 320 380" :
                        selectedIndoorDest === 'wc' ? "M 680 460 Q 700 410 680 380" :
                        selectedIndoorDest === 'elevator' ? "M 680 110 Q 690 130 680 150" :
                        selectedIndoorDest === 'vip' ? "M 320 110 Q 300 130 320 150" :
                        "M 500 460 L 500 430"
                      }
                      stroke="#f59e0b"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray="6,8"
                      initial={{ strokeDashoffset: 50 }}
                      animate={{ strokeDashoffset: 0 }}
                      transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
                    />
                  )}

                  {/* Indoor Node Markers */}
                  {indoorDestinations.map((dest) => (
                    <g 
                      key={dest.id} 
                      className="cursor-pointer" 
                      onClick={() => {
                        setSelectedIndoorDest(dest.id);
                        setSelectedLevel(dest.level);
                      }}
                    >
                      <circle 
                        cx={dest.coordinates.x} 
                        cy={dest.coordinates.y} 
                        r={selectedIndoorDest === dest.id ? '12' : '8'} 
                        fill={selectedIndoorDest === dest.id ? 'rgba(245, 158, 11, 0.2)' : 'rgba(148, 163, 184, 0.15)'} 
                        stroke={selectedIndoorDest === dest.id ? '#f59e0b' : '#64748b'}
                        strokeWidth="1.5"
                      />
                      <text 
                        x={dest.coordinates.x - 30} 
                        y={dest.coordinates.y - 16} 
                        className="text-[12px] font-black text-slate-800 dark:text-slate-300 font-mono" 
                        fill="currentColor"
                      >
                        {dest.id === 'seat' ? '🎟️' : dest.id === 'concessions' ? '🍔' : dest.id === 'wc' ? '🚽' : dest.id === 'elevator' ? '♿' : dest.id === 'vip' ? '👑' : '🚑'}
                      </text>
                    </g>
                  ))}

                  {/* Gate Entrances Labels around Outer perimeter */}
                  <text x="300" y="495" className="text-[12px] font-bold text-slate-400" fill="currentColor">Gate 1</text>
                  <text x="660" y="495" className="text-[12px] font-bold text-slate-400" fill="currentColor">Gate 2</text>
                  <text x="475" y="65" className="text-[12px] font-bold text-slate-400" fill="currentColor">Gate 3</text>
                  <text x="660" y="65" className="text-[12px] font-bold text-slate-400" fill="currentColor">Gate 4</text>
                </svg>
              )}

              {/* Floating Map Zoom Tools */}
              <div className="absolute bottom-3 right-3 flex flex-col gap-1.5">
                <button 
                  onClick={() => showToast('In-App Vector Zoom Level Auto-Optimized 🚀')}
                  className="p-2 rounded-xl bg-white/90 dark:bg-slate-950/80 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 transition shadow-lg text-xs font-black uppercase tracking-wider"
                >
                  🔍 FIT
                </button>
              </div>

              {/* Mode Specific Legend Card */}
              <div className="absolute top-3 left-3 bg-white/95 dark:bg-slate-950/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-md">
                <span className="text-[8px] font-black tracking-widest text-slate-400 uppercase block">Map Legend</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                  <span className="text-[9px] font-mono text-slate-700 dark:text-slate-300">
                    {navScope === 'outdoor' ? 'Flashing Route Line' : 'Dotted Walking Vector'}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Telemetry HUD panel */}
            <div className="grid grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800/80 z-10">
              <div className="space-y-0.5 text-center">
                <span className="text-slate-400 text-[8px] uppercase font-black block tracking-widest">
                  {navScope === 'outdoor' ? 'TRAVEL ETA' : 'WALKING TIMING'}
                </span>
                <span className="text-lg md:text-xl font-black text-indigo-500 font-mono">
                  {navScope === 'outdoor' ? `${currentEta} mins` : indoorInfo.walkingTime}
                </span>
              </div>
              <div className="space-y-0.5 text-center border-x border-slate-200/15 dark:border-slate-800/15">
                <span className="text-slate-400 text-[8px] uppercase font-black block tracking-widest">
                  {navScope === 'outdoor' ? 'TOTAL DISTANCE' : 'QUEUE SPEED'}
                </span>
                <span className="text-lg md:text-xl font-black text-slate-800 dark:text-white font-mono">
                  {navScope === 'outdoor' ? `${currentDistance} km` : '⏱️ < 1 min'}
                </span>
              </div>
              <div className="space-y-0.5 text-center">
                <span className="text-slate-400 text-[8px] uppercase font-black block tracking-widest">
                  {navScope === 'outdoor' ? 'ECO OFFSET' : 'CLEAN STATUS'}
                </span>
                <span className="text-lg md:text-xl font-black text-emerald-400 font-mono">
                  {navScope === 'outdoor' ? `-${currentCO2} kg` : '✅ 100% CLEAN'}
                </span>
              </div>
            </div>

          </div>

          {/* Stepped walkthrough directives and action button */}
          <div className="glass-panel rounded-3xl p-6 border-slate-200/10 dark:border-slate-800/10 space-y-4 flex flex-col md:flex-row items-center justify-between gap-4 text-left">
            <div className="flex-1 min-w-0">
              <span className="text-[8px] font-black uppercase tracking-widest text-amber-500 block">Matches Zurich S-Bahn Schedule</span>
              <h4 className="text-xs font-black uppercase text-slate-800 dark:text-white mt-1 leading-normal">
                {navScope === 'outdoor' 
                  ? `Depart ${startInfo.name} via platform 3 or regional eBus. Headways run every 4 mins.`
                  : `Enter SwissArena via ${indoorInfo.gate}. Elevators and stewards are stationed right past the ticket terminal.`
                }
              </h4>
            </div>

            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              <button
                onClick={handleSaveRoute}
                className="flex-1 md:flex-none px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-xl transition shadow-lg shadow-indigo-950/20 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>💾 Save Itinerary</span>
              </button>
              <button
                onClick={() => {
                  setIsLiveTracking(!isLiveTracking);
                  showToast(isLiveTracking ? 'Live tracking paused' : '📡 Connected to Zurich public S-Bahn live telemetry API');
                }}
                className={`flex-1 md:flex-none px-5 py-3 border text-xs font-black uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  isLiveTracking 
                    ? 'bg-emerald-600 text-white border-emerald-500' 
                    : 'bg-transparent border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isLiveTracking ? 'bg-white animate-ping' : 'bg-slate-400'}`} />
                <span>{isLiveTracking ? 'TRACKING LIVE' : 'CONNECT GPS'}</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
