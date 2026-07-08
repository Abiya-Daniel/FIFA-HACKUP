import React, { useState } from 'react';
import { 
  Sparkles, 
  Eye, 
  Columns, 
  MapPin, 
  Beer, 
  ShieldCheck, 
  Navigation, 
  Heart,
  ChevronRight,
  Info,
  Layers,
  Baby,
  Activity,
  Flame,
  Award
} from 'lucide-react';

interface SeatBookingEnhancementsProps {
  selectedStand: string;
  onSelectStand: (standId: string) => void;
}

const RECOMMENDATIONS = [
  {
    id: 'VIP',
    type: 'Premium Choice',
    label: 'VIP Club Deck',
    reason: 'Padded leather seats, priority security lanes, and unlimited gourmet catering lounge access.',
    occupancy: '94% Booked',
    badge: 'LUXURY TIER',
    icon: Award,
    color: 'border-rose-500/30 bg-rose-500/5 text-rose-500'
  },
  {
    id: 'North',
    type: 'Acoustic Support',
    label: 'North Stand Curve',
    reason: 'Home of the Zurich fan club choreographies and highest local vocal chanting volume.',
    occupancy: '98% Booked',
    badge: 'FANS HEART',
    icon: Flame,
    color: 'border-amber-500/30 bg-amber-500/5 text-amber-500'
  },
  {
    id: 'South',
    type: 'Family Atmosphere',
    label: 'South Curve',
    reason: 'Smoke-free family zone with child-friendly game guides, playgrounds, and mild crowds.',
    occupancy: '87% Booked',
    badge: 'FAMILY SWEET',
    icon: Baby,
    color: 'border-violet-500/30 bg-violet-500/5 text-violet-500'
  },
  {
    id: 'Accessible',
    type: 'Best Value / ADA',
    label: 'Accessible Deck',
    reason: 'Elevator-connected flat platforms with outstanding direct eye-level field coordinates.',
    occupancy: '62% Booked',
    badge: 'ADA EXCELLENT',
    icon: Activity,
    color: 'border-pink-500/30 bg-pink-500/5 text-pink-500'
  }
];

const PREVIEWS: Record<string, { img: string; desc: string; focus: string }> = {
  VIP: {
    img: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800',
    desc: 'Unmatched central height-angle line looking directly onto the team benches and executive presentation balcony.',
    focus: 'Executive Hub Zenith • 0m Parallel Offset'
  },
  East: {
    img: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&q=80&w=800',
    desc: 'Outstanding sidelines close-up viewpoint to experience players sprinting, standard broadcasts, and coaches yelling.',
    focus: 'Eastern Sideline Tribune • Row D Close-Up'
  },
  West: {
    img: 'https://images.unsplash.com/photo-1504156083047-0cd5c594806e?auto=format&fit=crop&q=80&w=800',
    desc: 'Optimal camera elevation sightlines overlooking tactical play formations and match broadcasts.',
    focus: 'Western Broadcast Angle • 12m Elevation'
  },
  North: {
    img: 'https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&q=80&w=800',
    desc: 'Located directly behind the goal. High energy, flag banners, safe standing, and ultimate vocal chants.',
    focus: 'Supporter Goalmouth Curve • Stand G'
  },
  South: {
    img: 'https://images.unsplash.com/photo-1577223625856-7455800a5a41?auto=format&fit=crop&q=80&w=800',
    desc: 'Excellent clear view of the field. Extremely clean, modern, and popular for groups with children.',
    focus: 'Southern Family Curve • Section L'
  },
  Accessible: {
    img: 'https://images.unsplash.com/photo-1556056504-5c7696c4c28d?auto=format&fit=crop&q=80&w=800',
    desc: 'Completely step-free wide flat bays located directly adjacent to food terminals and elevator banks.',
    focus: 'ADA Level-2 Balcony • Gate 5 Entrance'
  }
};

const AMENITIES: Record<string, string[]> = {
  VIP: ['🏆 Executive VIP Cigar Lounge', '🍾 Moët & Chandon Champagne bar', '🥩 Wagyu grill catering point', '🚪 Priority fast-track gate terminal'],
  East: ['🍺 Swiss Draft Beer tap station', '🌭 Classic bratwurst grill kiosk', '🚾 Premium restrooms level 1', '♿ Wheelchair platform elevator 1'],
  West: ['🍔 Double-patty burger concessions', '🍦 Mövenpick Swiss ice cream cart', '🚾 Premium restrooms level 2', '👕 Official FIFA fan shop booth'],
  North: ['🔥 Supporter flag & scarf stand', '🍺 Fast-flow double draft beer terminal', '🍕 Wood-fired pizza slices cart', '🚨 Safety steward main base 2'],
  South: ['🥤 Child mocktail & shake slushies', '🥨 Salted soft pretzels concession', '🎈 Kid face-painting & playground', '🚾 Family washrooms (diaper desks)'],
  Accessible: ['♿ Priority elevator shafts 1 & 2', '🚾 Dedicated wide ADA washrooms', '🔋 Free electronic wheelchair chargers', '🚨 Assistance steward help desk 4']
};

export default function SeatBookingEnhancements({
  selectedStand,
  onSelectStand
}: SeatBookingEnhancementsProps) {
  const [activeTab, setActiveTab] = useState<'AI' | 'Preview' | 'Compare' | 'Amenities'>('AI');
  const [favoriteSeats, setFavoriteSeats] = useState<string[]>(() => {
    const saved = localStorage.getItem('swiss_arena_fav_seats');
    return saved ? JSON.parse(saved) : ['VIP-RowA-Seat12', 'North-RowD-Seat24'];
  });

  const toggleFavSeat = (id: string) => {
    setFavoriteSeats(prev => {
      const updated = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      localStorage.setItem('swiss_arena_fav_seats', JSON.stringify(updated));
      return updated;
    });
  };

  const currentPreview = PREVIEWS[selectedStand] || PREVIEWS.East;
  const currentAmenities = AMENITIES[selectedStand] || AMENITIES.East;

  return (
    <div className="bg-white/60 dark:bg-slate-950/40 backdrop-blur-md rounded-3xl border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm space-y-6 text-left">
      
      {/* Tab Selectors */}
      <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
        <span className="text-xs font-black uppercase tracking-widest text-slate-400">
          ⭐ SMART SEATING SUITE
        </span>

        <div className="flex bg-slate-100 dark:bg-slate-900 p-0.5 rounded-xl border border-slate-200/25">
          {[
            { id: 'AI', label: 'AI Tips', icon: Sparkles },
            { id: 'Preview', label: 'View Preview', icon: Eye },
            { id: 'Compare', label: 'Compare', icon: Columns },
            { id: 'Amenities', label: 'Amenities', icon: MapPin }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-3xs font-black uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 ${
                  activeTab === tab.id
                    ? 'bg-[#2E7D32] text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB CONTENT 1: AI SUGGESTIONS */}
      {activeTab === 'AI' && (
        <div className="space-y-4 animate-fade-in text-xs">
          <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/20 text-[#2E7D32] dark:text-[#66BB6A] rounded-2xl flex items-start gap-2.5">
            <Sparkles className="w-4.5 h-4.5 flex-shrink-0 animate-pulse mt-0.5" />
            <div>
              <h4 className="font-extrabold uppercase text-[10px]">AI Matchday Seat Recommendation Engine</h4>
              <p className="text-[11px] leading-normal mt-0.5 font-medium text-slate-600 dark:text-slate-350">
                Our model maps stadium audio levels, child restrictions, and budget bounds to find your perfect coordinate. Select a card to auto-apply.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {RECOMMENDATIONS.map((rec) => {
              const Icon = rec.icon;
              return (
                <div
                  key={rec.id}
                  onClick={() => onSelectStand(rec.id)}
                  className={`p-4 rounded-2xl border transition duration-200 cursor-pointer text-left relative flex flex-col justify-between ${
                    selectedStand === rec.id
                      ? 'border-[#2E7D32] bg-emerald-500/5 ring-1 ring-[#2E7D32]'
                      : 'border-slate-150 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black uppercase text-slate-400">{rec.type}</span>
                      <span className="text-[8px] font-black bg-[#2E7D32]/10 text-[#2E7D32] dark:text-[#66BB6A] px-1.5 py-0.5 rounded uppercase">
                        {rec.badge}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h4 className="font-extrabold text-slate-900 dark:text-white uppercase text-[11px]">{rec.label}</h4>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal font-semibold">
                      {rec.reason}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800/60 pt-2.5 mt-3 flex justify-between items-center text-3xs font-black uppercase text-slate-400">
                    <span>SEAT DEMAND</span>
                    <span className="text-red-500">{rec.occupancy}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: VIEW-FROM-SEAT PHOTO PREVIEW */}
      {activeTab === 'Preview' && (
        <div className="space-y-4 animate-fade-in text-xs">
          <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-between text-3xs font-bold text-slate-400 uppercase">
            <span>Stand coordinates: {selectedStand}</span>
            <span className="text-[#2E7D32] flex items-center gap-1">● Photorealistic Preview Verified</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Left Preview image frame */}
            <div className="md:col-span-7 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-md relative h-48 bg-slate-150 dark:bg-slate-900">
              <img
                src={currentPreview.img}
                alt={`View from ${selectedStand}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                <span className="text-3xs text-emerald-400 font-mono font-black uppercase tracking-widest block">CAMERA SIGHTLINE NODE</span>
                <p className="text-xs font-black uppercase tracking-tight">{currentPreview.focus}</p>
              </div>
            </div>

            {/* Right Information detail */}
            <div className="md:col-span-5 space-y-3">
              <h4 className="font-extrabold text-slate-900 dark:text-white uppercase text-xs">Aesthetic Sightlines Description</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                {currentPreview.desc}
              </p>
              <div className="bg-[#2E7D32]/5 border border-[#2E7D32]/25 rounded-xl p-3 flex items-start gap-2 text-3xs font-bold text-[#2E7D32] dark:text-[#66BB6A]">
                <Info className="w-4 h-4 flex-shrink-0" />
                <p className="leading-snug">
                  High-demand matchday multipliers are dynamically computed for premium stands during high crowd congestion intervals.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: STAND COMPARE MATRIX */}
      {activeTab === 'Compare' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 animate-fade-in">
          <table className="w-full text-xs text-left text-slate-600 dark:text-slate-350 font-semibold border-collapse">
            <thead className="text-[10px] uppercase font-black tracking-wider bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="p-3">Section</th>
                <th className="p-3">Rate (CHF)</th>
                <th className="p-3">Sightline View Rating</th>
                <th className="p-3">Amenities Highlights</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
              {[
                { id: 'VIP', label: 'VIP Club Deck', price: 480, rating: '5.0 / 5.0 (Zenith)', extra: 'Gourmet Lounge, Fast Pass' },
                { id: 'East', label: 'East Premium', price: 220, rating: '4.8 / 5.0 (Sidelines)', extra: 'Team Benches close' },
                { id: 'West', label: 'West Premium', price: 220, rating: '4.8 / 5.0 (Broadcast)', extra: 'TV Camera elevations' },
                { id: 'North', label: 'North Supporter', price: 75, rating: '4.4 / 5.0 (Goal Curve)', extra: 'Fan pyro and chanting' },
                { id: 'South', label: 'South Family', price: 55, rating: '4.3 / 5.0 (Goal Curve)', extra: 'Smoke-free kids curves' },
                { id: 'Accessible', label: 'ADA accessible', price: 45, rating: '4.7 / 5.0 (Elevators)', extra: 'Dedicated flat platforms' }
              ].map((row) => (
                <tr 
                  key={row.id}
                  className={`transition ${selectedStand === row.id ? 'bg-emerald-500/5 text-slate-900 dark:text-white' : 'hover:bg-slate-50/50 dark:hover:bg-slate-900/30'}`}
                >
                  <td className="p-3 font-extrabold text-slate-800 dark:text-white">{row.label}</td>
                  <td className="p-3 font-mono font-bold text-emerald-500">CHF {row.price}</td>
                  <td className="p-3 text-amber-500 font-bold">★ {row.rating}</td>
                  <td className="p-3 text-slate-400 text-3xs truncate max-w-[150px]">{row.extra}</td>
                  <td className="p-3">
                    <button
                      onClick={() => onSelectStand(row.id)}
                      className="px-2.5 py-1 bg-slate-900 dark:bg-slate-800 text-white rounded-lg text-3xs uppercase font-black tracking-wider transition cursor-pointer"
                    >
                      {selectedStand === row.id ? 'Active' : 'Apply'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB CONTENT 4: NEARBY AMENITIES */}
      {activeTab === 'Amenities' && (
        <div className="space-y-4 animate-fade-in text-xs">
          <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center justify-between text-3xs font-black uppercase tracking-wider text-slate-400">
            <span>Stand Area: {selectedStand} tribunes</span>
            <span className="text-emerald-500 flex items-center gap-1">● Live Ingress GPS coordinates map</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-extrabold text-slate-900 dark:text-white uppercase text-xs">Closest Service Points Checklist</h4>
              <div className="space-y-1.5 font-semibold text-slate-600 dark:text-slate-400">
                {currentAmenities.map((am, index) => (
                  <div key={index} className="flex gap-2.5 items-center p-2.5 bg-white dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-900">
                    <span className="w-5 h-5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-black text-3xs">
                      {index + 1}
                    </span>
                    <span className="text-[11px] text-slate-700 dark:text-slate-350">{am}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 flex flex-col justify-between border border-slate-200/40 dark:border-slate-800/40">
              <div className="space-y-1.5">
                <h4 className="font-black text-[10px] text-slate-400 uppercase tracking-widest block">MATCHDAY EXITS ROUTE</h4>
                <p className="text-xs font-bold leading-normal text-slate-600 dark:text-slate-350">
                  In compliance with Swiss safety codes, evacuation gate paths are dynamically highlighted in red on our S-Bahn travel companion widget.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-850 p-3 rounded-xl mt-3 flex items-center justify-between text-3xs font-black uppercase text-slate-400">
                <span>Concessions runner dispatch</span>
                <span className="text-emerald-500">● 5 Runners On Duty</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
