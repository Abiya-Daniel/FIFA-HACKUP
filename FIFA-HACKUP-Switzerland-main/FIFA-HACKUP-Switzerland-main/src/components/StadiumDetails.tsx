import React, { useState, useEffect } from 'react';
import { MapPin, Calendar, Users, CloudSun, Wind, Droplets, Heart, Info, ShieldCheck, Cpu, Zap, Star, Clock, Compass, Award, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function StadiumDetails() {
  const [activeZone, setActiveZone] = useState<string>('Pitch');
  const [isFavorited, setIsFavorited] = useState<boolean>(false);
  const [favoriteMessage, setFavoriteMessage] = useState<string | null>(null);
  const [activeSpot, setActiveSpot] = useState<number>(0);

  // Load favorite status from Local Storage
  useEffect(() => {
    const fav = localStorage.getItem('fav-swissarena');
    if (fav === 'true') {
      setIsFavorited(true);
    }
  }, []);

  const handleToggleFavorite = () => {
    const nextState = !isFavorited;
    setIsFavorited(nextState);
    localStorage.setItem('fav-swissarena', String(nextState));
    
    if (nextState) {
      setFavoriteMessage('SwissArena added to your Favorite Stadiums! ❤️');
    } else {
      setFavoriteMessage('Removed SwissArena from your Favorite Stadiums.');
    }
    setTimeout(() => setFavoriteMessage(null), 3000);
  };

  // Weather Widget states (sample data for match day in Zurich)
  const weatherData = {
    temp: '21°C',
    condition: 'Partly Cloudy',
    humidity: '62%',
    wind: '14 km/h',
    uvIndex: 'Low',
    roofStatus: 'Open (Retractable roof parked)',
    advice: 'Perfect cool football evening. Perfect playing pitch conditions. No rain forecast.'
  };

  // Detailed facts about stadium zones
  const zoneInfo: Record<string, { title: string; capacity: string; highlights: string[]; desc: string; icon: string }> = {
    Pitch: {
      title: 'Hybrid Grass Field (The Pitch)',
      capacity: 'N/A',
      highlights: ['Desso GrassMaster hybrid turf system', 'Sub-soil aeration and ventilation fans', 'Integrated underground thermal heaters'],
      desc: 'The sacred green ground of SwissArena. Employs fully recyclable modern hybrid grass designed to withstand severe European winters and dry summer matchdays.',
      icon: '⚽'
    },
    VIP: {
      title: 'Alpine Sky Boxes & VIP Suites',
      capacity: '2,500 seats',
      highlights: ['Heated outdoor leather armchairs', 'Private gourmet catering & lounge access', 'Full-height glass front facades'],
      desc: 'Positioned at the upper center terrace. Offers a pristine, panoramic view of the action alongside Michelin-star dining and fast-track VIP access.',
      icon: '💎'
    },
    EastStand: {
      title: 'East Premium Tribunes',
      capacity: '12,500 seats',
      highlights: ['Directly behind team benches', 'Adaptive acoustic resonance paneling', 'Accessible low-incline seating'],
      desc: 'Home of high-profile spectators. Offers unparalleled sidelines sights and proximity to player tunnels and technical areas.',
      icon: '🔥'
    },
    WestStand: {
      title: 'West Broadcast & Media Terrace',
      capacity: '11,000 seats',
      highlights: ['Ultra-fast Wi-Fi 6E infrastructure', 'Press conference and mixed zone access', 'Executive TV studio cabins'],
      desc: 'Primary broadcast hub. Standard zone for major global television networks, telemetry operations, and real-time operations command centers.',
      icon: '🎥'
    },
    NorthStand: {
      title: 'North Supporter Curve',
      capacity: '11,000 seats',
      highlights: ['Safe standing rail seat convertible', 'Fan choreography overhead cables', 'Acoustic amplifiers'],
      desc: 'The heartbeat of the arena. Where the most vocal local supporters gather, creating an immersive wall of sound and vibrant banners.',
      icon: '📣'
    },
    SouthStand: {
      title: 'South Family & Kids Sector',
      capacity: '11,000 seats',
      highlights: ['Stroller parking zones', 'F&B kids-combo kiosk lanes', 'Play areas & mascot selfie terminals'],
      desc: 'Safe, smoke-free family environment with specialized stewards, accessibility ramps, and interactive soccer video-game hubs.',
      icon: '👪'
    }
  };

  return (
    <div className="space-y-12 text-slate-800 dark:text-slate-100 pb-12">
      {/* FULL-WIDTH HERO BANNER */}
      <div className="relative overflow-hidden rounded-[32px] border border-slate-200/10 dark:border-slate-800/80 shadow-2xl bg-slate-950 text-white min-h-[420px] flex flex-col justify-end">
        {/* Dynamic Stadium Photography */}
        <div 
          className="absolute inset-0 bg-cover bg-center filter brightness-60 transition-transform duration-700 hover:scale-102"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=1600')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        
        <div className="relative z-10 p-8 md:p-12 space-y-4 max-w-4xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 backdrop-blur-md text-white text-xs font-bold tracking-wide rounded-full border border-white/20">
              🇨🇭 Zurich, Switzerland
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 backdrop-blur-md text-emerald-300 text-xs font-bold tracking-wide rounded-full border border-emerald-500/30">
              🌿 Carbon Neutral Venue
            </span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-none uppercase">
                SwissArena
              </h1>
              <p className="text-slate-300 text-sm md:text-base mt-2 font-medium max-w-2xl">
                A marvel of alpine timber engineering and smart operations, seamlessly blending green architecture with a world-class digital fan experience.
              </p>
            </div>

            {/* Favorite Stadium Button */}
            <button
              onClick={handleToggleFavorite}
              className={`flex items-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider shadow-lg transition-all duration-300 cursor-pointer ${
                isFavorited 
                  ? 'bg-rose-600 text-white hover:bg-rose-700' 
                  : 'bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current text-white animate-pulse' : ''}`} />
              {isFavorited ? 'Stadium Favorited' : 'Bookmark Stadium'}
            </button>
          </div>
        </div>

        {/* Favorite Status Toast Notification */}
        <AnimatePresence>
          {favoriteMessage && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-4 right-4 z-50 bg-slate-900/90 dark:bg-white/95 text-white dark:text-slate-900 text-xs font-bold py-3 px-5 rounded-xl shadow-xl backdrop-blur-md border border-white/10 flex items-center gap-2"
            >
              <Star className="w-4 h-4 text-amber-400 fill-current" />
              {favoriteMessage}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* QUICK FACTS & WEATHER COMPOSITE WIDGET */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* FAST FACTS GRID */}
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { icon: <Users className="w-5 h-5 text-emerald-500" />, title: 'Total Seating Capacity', value: '48,000 Spectators', detail: 'Fully modular tiers with premium ergonomic sightlines' },
            { icon: <Calendar className="w-5 h-5 text-blue-500" />, title: 'Inauguration Year', value: 'Built in 2024', detail: 'Hosted historic UEFA Champions League final qualifiers' },
            { icon: <Zap className="w-5 h-5 text-amber-500" />, title: 'Alpine Retractable Roof', value: '100% Self-Powered Solar Skin', detail: 'Timber-girders retract in under 9 minutes' },
            { icon: <Cpu className="w-5 h-5 text-indigo-500" />, title: 'IoT Connected Systems', value: 'High Density Wi-Fi 6E', detail: 'In-seat concessions and immediate medical dispatch ready' },
          ].map((fact, idx) => (
            <div 
              key={idx}
              className="bg-white/65 dark:bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex gap-4 transition-all duration-300 hover:shadow-md"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                {fact.icon}
              </div>
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">{fact.title}</span>
                <p className="text-base font-extrabold text-slate-900 dark:text-white">{fact.value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-normal">{fact.detail}</p>
              </div>
            </div>
          ))}
        </div>

        {/* WEATHER WIDGET CARD */}
        <div className="lg:col-span-4 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-3">
              <div className="flex items-center gap-2">
                <CloudSun className="w-5 h-5 text-indigo-500" />
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">Stadium Weather</h4>
              </div>
              <span className="text-[9px] font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-md uppercase">
                Live Zurich
              </span>
            </div>

            <div className="flex items-center justify-between py-2">
              <div className="space-y-1">
                <p className="text-4xl font-black text-slate-900 dark:text-white leading-none font-mono">{weatherData.temp}</p>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{weatherData.condition}</p>
              </div>
              <div className="text-4xl">🌤️</div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-2xs font-semibold py-2 border-t border-b border-slate-100 dark:border-slate-800/50">
              <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <Wind className="w-3.5 h-3.5 text-slate-400" />
                <span>Wind: <strong className="text-slate-700 dark:text-slate-250 font-bold">{weatherData.wind}</strong></span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <Droplets className="w-3.5 h-3.5 text-slate-400" />
                <span>Humidity: <strong className="text-slate-700 dark:text-slate-250 font-bold">{weatherData.humidity}</strong></span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-100 dark:border-slate-850">
            <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider mb-1">Retractable Roof</span>
            <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300">{weatherData.roofStatus}</p>
            <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider mt-2.5 mb-1">AI Recommendation</span>
            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 italic">"{weatherData.advice}"</p>
          </div>
        </div>
      </div>

      {/* INTERACTIVE STADIUM MAP AND BLUEPRINT EXPLORER */}
      <div className="bg-white/65 dark:bg-slate-900/50 backdrop-blur-md rounded-[32px] p-6 md:p-8 border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-6">
        <div className="max-w-2xl">
          <span className="text-xs font-black uppercase tracking-wider text-emerald-500 block">
            INTERACTIVE EXPERIENCE
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none uppercase mt-1">
            Stadium Architecture Explorer
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-2">
            Click different sectors of the high-fidelity stadium diagram below to explore modular specifications, accessible entrances, and seat counts.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* INTERACTIVE VECTOR DIAGRAM */}
          <div className="lg:col-span-7 flex justify-center py-6 bg-slate-50 dark:bg-slate-950/40 rounded-3xl border border-slate-200/40 dark:border-slate-850/60 relative overflow-hidden group">
            {/* Ambient glows */}
            <div className="absolute inset-0 bg-radial-gradient(circle_at_center,_var(--tw-gradient-stops)) from-emerald-500/5 via-transparent to-transparent opacity-50" />
            
            <svg 
              viewBox="0 0 500 320" 
              className="w-full max-w-[460px] h-auto drop-shadow-lg relative z-10"
            >
              {/* Pitch */}
              <rect 
                x="160" 
                y="115" 
                width="180" 
                height="90" 
                rx="6" 
                fill="#2E7D32" 
                stroke="#FFFFFF" 
                strokeWidth="2.5" 
                className={`cursor-pointer transition-all duration-300 hover:fill-[#25632a] ${
                  activeZone === 'Pitch' ? 'fill-[#1b5e20] filter brightness-110 drop-shadow-[0_0_8px_rgba(46,125,50,0.5)]' : ''
                }`}
                onClick={() => setActiveZone('Pitch')}
              />
              
              {/* Pitch inner line */}
              <line x1="250" y1="115" x2="250" y2="205" stroke="white" strokeWidth="2" />
              <circle cx="250" cy="160" r="24" fill="none" stroke="white" strokeWidth="2" />
              <circle cx="250" cy="160" r="3" fill="white" />
              <rect x="160" y="145" width="12" height="30" fill="none" stroke="white" strokeWidth="1.5" />
              <rect x="328" y="145" width="12" height="30" fill="none" stroke="white" strokeWidth="1.5" />

              {/* VIP Stand (Top center suite deck) */}
              <path 
                d="M 170 88 Q 250 55 330 88" 
                fill="none" 
                stroke={activeZone === 'VIP' ? '#F43F5E' : '#FDA4AF'} 
                strokeWidth={activeZone === 'VIP' ? '24' : '16'} 
                strokeLinecap="round"
                className="cursor-pointer transition-all duration-300 hover:stroke-rose-500 hover:scale-102"
                onClick={() => setActiveZone('VIP')}
              />
              <text x="250" y="50" textAnchor="middle" fill={activeZone === 'VIP' ? '#F43F5E' : '#F43F5E'} className="text-[10px] font-black font-sans uppercase tracking-widest select-none">
                VIP SKY DECK
              </text>

              {/* East Stand (Premium sideline) */}
              <path 
                d="M 120 120 Q 95 160 120 200" 
                fill="none" 
                stroke={activeZone === 'EastStand' ? '#10B981' : '#6EE7B7'} 
                strokeWidth={activeZone === 'EastStand' ? '24' : '16'} 
                strokeLinecap="round"
                className="cursor-pointer transition-all duration-300 hover:stroke-emerald-500"
                onClick={() => setActiveZone('EastStand')}
              />
              <text x="75" y="164" textAnchor="middle" fill="#10B981" className="text-[10px] font-black font-sans uppercase tracking-widest select-none">
                EAST PREMIUM
              </text>

              {/* West Stand (Premium broadcast sideline) */}
              <path 
                d="M 380 120 Q 405 160 380 200" 
                fill="none" 
                stroke={activeZone === 'WestStand' ? '#3B82F6' : '#93C5FD'} 
                strokeWidth={activeZone === 'WestStand' ? '24' : '16'} 
                strokeLinecap="round"
                className="cursor-pointer transition-all duration-300 hover:stroke-blue-500"
                onClick={() => setActiveZone('WestStand')}
              />
              <text x="425" y="164" textAnchor="middle" fill="#3B82F6" className="text-[10px] font-black font-sans uppercase tracking-widest select-none">
                WEST MEDIA
              </text>

              {/* North Stand (Supporter curve) */}
              <path 
                d="M 170 232 Q 250 265 330 232" 
                fill="none" 
                stroke={activeZone === 'NorthStand' ? '#F59E0B' : '#FCD34D'} 
                strokeWidth={activeZone === 'NorthStand' ? '24' : '16'} 
                strokeLinecap="round"
                className="cursor-pointer transition-all duration-300 hover:stroke-amber-500"
                onClick={() => setActiveZone('NorthStand')}
              />
              <text x="250" y="280" textAnchor="middle" fill="#F59E0B" className="text-[10px] font-black font-sans uppercase tracking-widest select-none">
                NORTH SUPPORTERS
              </text>

              {/* South Stand (Family curve) */}
              <path 
                d="M 130 216 A 155 105 0 0 0 370 216" 
                fill="none" 
                stroke={activeZone === 'SouthStand' ? '#8B5CF6' : '#C4B5FD'} 
                strokeWidth={activeZone === 'SouthStand' ? '12' : '6'} 
                strokeLinecap="round"
                className="cursor-pointer transition-all duration-300 hover:stroke-violet-500"
                onClick={() => setActiveZone('SouthStand')}
              />
              <text x="250" y="305" textAnchor="middle" fill="#8B5CF6" className="text-[9px] font-black font-sans uppercase tracking-widest select-none">
                SOUTH FAMILY TIER
              </text>
            </svg>
          </div>

          {/* ZONE DETAILS COMPONENT PANEL */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-slate-950 p-6 rounded-3xl border border-slate-150 dark:border-slate-850 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{zoneInfo[activeZone].icon}</span>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                    {zoneInfo[activeZone].title}
                  </h3>
                  <p className="text-[10px] font-mono font-bold uppercase text-slate-400">
                    Seating Cap: {zoneInfo[activeZone].capacity}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                {zoneInfo[activeZone].desc}
              </p>

              <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">Stand Features & Tech</span>
                <ul className="space-y-2">
                  {zoneInfo[activeZone].highlights.map((highlight, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl p-3 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                <span>To reserve matching seating tiers, navigate directly to the ticket booking system.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PREMIUM TOUR GALLERY OF SPECIAL HOTSPOTS */}
      <div className="bg-white/65 dark:bg-slate-900/50 backdrop-blur-md rounded-[32px] p-6 md:p-8 border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-6">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-indigo-500 block">
            IMMERSIVE MEDIA
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase mt-1">
            Stadium Spots Tour Gallery
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Take a 3D visual preview of key areas within SwissArena’s legendary architecture.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Interactive List */}
          <div className="lg:col-span-5 space-y-3">
            {[
              { title: 'The Alpine Sky Lounge', desc: 'Indulge in Michelin-star local gastronomy and premium heated leather armchairs high above the halfway line.', icon: '🥂' },
              { title: 'S-Bahn Express Transit', desc: 'Step directly from the rapid-rail metro platform onto the smart-gate turnstile concourse in under 2 minutes.', icon: '🚇' },
              { title: 'Sustainable Timber Canopy', desc: 'Engineered entirely from Swiss pine timber, supporting massive acoustic resonance grids and solar-cells.', icon: '🪵' },
              { title: 'The Players’ Tunnel', desc: 'Stand at the threshold where international legends emerge onto the sub-soil heated hybrid turf pitch.', icon: '🏃‍♂️' }
            ].map((spot, idx) => (
              <button
                key={idx}
                onClick={() => setActiveSpot(idx)}
                className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer flex items-start gap-4 ${
                  activeSpot === idx
                    ? 'bg-indigo-500/10 border-indigo-500/40 text-slate-900 dark:text-white'
                    : 'bg-white/50 dark:bg-slate-900/40 border-slate-200/50 dark:border-slate-800/50 text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900'
                }`}
              >
                <span className="text-2xl p-1 bg-white dark:bg-slate-800 rounded-xl shadow-xs">{spot.icon}</span>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold">{spot.title}</h4>
                  <p className="text-2xs leading-relaxed opacity-90">{spot.desc}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Right: Rich Image Display */}
          <div className="lg:col-span-7 rounded-3xl overflow-hidden relative min-h-[300px] border border-slate-250 dark:border-slate-800/80 bg-slate-950 flex items-end">
            <AnimatePresence mode="wait">
              {activeSpot === 0 && (
                <motion.div
                  key="spot-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 bg-cover bg-center filter brightness-75"
                  style={{ backgroundImage: `url('https://images.unsplash.com/photo-1577223625856-7455800a5a41?auto=format&fit=crop&q=80&w=800')` }}
                />
              )}
              {activeSpot === 1 && (
                <motion.div
                  key="spot-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 bg-cover bg-center filter brightness-75"
                  style={{ backgroundImage: `url('https://images.unsplash.com/photo-1541417904950-b855846fe074?auto=format&fit=crop&q=80&w=800')` }}
                />
              )}
              {activeSpot === 2 && (
                <motion.div
                  key="spot-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 bg-cover bg-center filter brightness-75"
                  style={{ backgroundImage: `url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800')` }}
                />
              )}
              {activeSpot === 3 && (
                <motion.div
                  key="spot-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 bg-cover bg-center filter brightness-75"
                  style={{ backgroundImage: `url('https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800')` }}
                />
              )}
            </AnimatePresence>

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
            <div className="relative z-10 p-6 md:p-8 space-y-1 text-white">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">SWISSARENA ATTRACTION SPOT</span>
              <h3 className="text-xl font-black uppercase">
                {[
                  'The Alpine Sky Lounge',
                  'S-Bahn Express Transit Platform',
                  'Acoustical Timber Roof Structure',
                  'The Players’ Tunnel Entry'
                ][activeSpot]}
              </h3>
              <p className="text-xs text-slate-300">Zurich FIFA Smart Arena Official Preview Guide</p>
            </div>
          </div>
        </div>
      </div>

      {/* SWISSARENA CHRONOLOGICAL HISTORICAL TIMELINE */}
      <div className="bg-white/65 dark:bg-slate-900/50 backdrop-blur-md rounded-[32px] p-6 md:p-8 border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-black uppercase tracking-wider text-emerald-500 block">
            HISTORICAL CHRONOLOGY
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase mt-1">
            Stadium Evolution Timeline
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Trace SwissArena’s history from groundbreaking timber concepts to high-tech international tournament hosting.
          </p>
        </div>

        <div className="relative border-l-2 border-emerald-500/30 dark:border-emerald-500/20 pl-6 sm:pl-8 space-y-8 max-w-3xl mx-auto py-2">
          {[
            { year: '2021', title: 'Conceptual Design Contest', desc: 'Herzog & de Meuron’s "Swiss Pine Nest" wins the architectural commission, praised for its innovative 100% sustainable structural timber framing.', icon: <Compass className="w-4 h-4 text-emerald-500" /> },
            { year: '2022', title: 'Foundation Groundbreaking', desc: 'Zurich authorities and national athletic delegates lay the foundation stone. Sub-soil pitch ventilation and dynamic drainage excavation begins.', icon: <Clock className="w-4 h-4 text-blue-500" /> },
            { year: '2023', title: 'Timber Structural Assembly', desc: 'Heavy cranes assemble the massive Swiss timber arches. Roof solar-skin tile layer integration proceeds ahead of schedule.', icon: <Layers className="w-4 h-4 text-amber-500" /> },
            { year: '2024', title: 'Sold-Out Grand Opening', desc: 'Switzerland welcomes Brazil for a sold-out opening match of 48,000 spectators. SwissArena is certified as an official Carbon-Neutral venue.', icon: <Award className="w-4 h-4 text-purple-500" /> },
            { year: '2026', title: 'FIFA World Cup Smart Upgrade', desc: 'Full installation of dynamic in-seat concession delivery routing, real-time stadium IoT mesh networks, and the central AI Assistant Orchestrator.', icon: <Zap className="w-4 h-4 text-indigo-500" /> }
          ].map((item, idx) => (
            <div key={idx} className="relative space-y-1 text-left">
              {/* Timeline Bullet Anchor */}
              <div className="absolute -left-[35px] sm:-left-[43px] top-1.5 w-8 h-8 rounded-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-sm z-10">
                {item.icon}
              </div>

              <div className="bg-white/60 dark:bg-slate-900/30 p-5 rounded-2xl border border-slate-150 dark:border-slate-850 shadow-2xs">
                <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 tracking-wider font-mono">{item.year}</span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DETAILED SPECIFICATIONS MATRIX */}
      <div className="bg-white/65 dark:bg-slate-900/50 backdrop-blur-md rounded-[32px] p-6 md:p-8 border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-6">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-amber-500 block">
            TECHNICAL AUDIT
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase mt-1">
            Official Architecture Specs
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Full physical, operational, and engineering parameters verified by Zurich Stadium Inspectors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { section: 'Dimensions & Structure', items: [{ label: 'Total Height', val: '42 meters' }, { label: 'Timber Arches Span', val: '230 meters' }, { label: 'Structural Timber Vol', val: '14,200 m³ Swiss Pine' }, { label: 'Solar Roof Surface', val: '8,500 m² PV Glass' }] },
            { section: 'Playing Field (The Pitch)', items: [{ label: 'Surface System', val: 'Desso GrassMaster Hybrid' }, { label: 'Pitch Dimensions', val: '105m x 68m (FIFA Standard)' }, { label: 'Sub-Soil Heating', val: 'Underground Geothermal Grids' }, { label: 'Aeration Fans', val: '12x High-Volume Turbines' }] },
            { section: 'Operations & Ingress', items: [{ label: 'Total Entrance Gates', val: '12 Smart-RFID Gates' }, { label: 'Max Evacuation Time', val: '6.5 minutes (Structural)' }, { label: 'WiFi Hotspots Mesh', val: '850x IoT Wi-Fi 6E Access Nodes' }, { label: 'Concession Kitchens', val: '4x Centralized Hubs' }] }
          ].map((sec, s_idx) => (
            <div key={s_idx} className="bg-white/50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-200/40 dark:border-slate-850/60 text-left space-y-4">
              <h4 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider border-b border-slate-200/40 dark:border-slate-850 pb-2">
                {sec.section}
              </h4>
              <div className="space-y-2 text-xs font-medium">
                {sec.items.map((it, i_idx) => (
                  <div key={i_idx} className="flex justify-between border-b border-slate-100/50 dark:border-slate-850/30 pb-1 text-2xs font-mono">
                    <span className="text-slate-400">{it.label}:</span>
                    <span className="text-slate-800 dark:text-slate-100 font-bold">{it.val}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
