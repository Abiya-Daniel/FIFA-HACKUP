import React, { useState, useEffect, useCallback } from 'react';
import { 
  Heart, 
  Maximize2, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Play, 
  Pause, 
  Compass, 
  Camera, 
  Clock, 
  MapPin, 
  Download, 
  Share2, 
  Search, 
  Info,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GalleryItem {
  id: string;
  title: string;
  category: 'Exterior' | 'Interior' | 'Atmosphere' | 'VIP' | 'BehindTheScenes' | 'Infrastructure';
  categoryLabel: string; // the precise name requested by user
  url: string;
  metadata: {
    camera: string;
    timestamp: string;
    location: string;
    tags: string[];
  };
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-01',
    title: 'Stadium Exterior (Day)',
    category: 'Exterior',
    categoryLabel: 'Stadium Exterior (Day)',
    url: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Sony Alpha • 24mm f/2.8', timestamp: 'Matchday -4h', location: 'Gate Entrance East Plaza', tags: ['day', 'exterior', 'plaza'] }
  },
  {
    id: 'gal-02',
    title: 'Stadium Exterior (Night)',
    category: 'Exterior',
    categoryLabel: 'Stadium Exterior (Night)',
    url: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Nikon Z9 • 35mm f/1.4', timestamp: 'Matchday +1h', location: 'West Boulevard Access', tags: ['night', 'lights', 'exterior'] }
  },
  {
    id: 'gal-03',
    title: 'Aerial Drone View',
    category: 'Exterior',
    categoryLabel: 'Aerial Drone View',
    url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'DJI Inspire 3 Cine', timestamp: 'Pre-show -1.5h', location: '150m Zenit Axis', tags: ['aerial', 'drone', 'roof'] }
  },
  {
    id: 'gal-04',
    title: 'Full Stadium Panorama',
    category: 'Exterior',
    categoryLabel: 'Full Stadium Panorama',
    url: 'https://images.unsplash.com/photo-1540747737956-378724044600?auto=format&fit=crop&q=80&w=1200',
    metadata: { camera: 'Hasselblad H6D', timestamp: 'Opening Kickoff', location: 'Press Gantry Center', tags: ['panorama', 'wide-angle', 'pitch'] }
  },
  {
    id: 'gal-05',
    title: 'Stadium Interior',
    category: 'Interior',
    categoryLabel: 'Stadium Interior',
    url: 'https://images.unsplash.com/photo-1556056504-5c7696c4c28d?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Leica M11 M-Lens', timestamp: 'Matchday -6h', location: 'Midfield Sidelines', tags: ['interior', 'seats', 'turf'] }
  },
  {
    id: 'gal-06',
    title: 'Match Day Atmosphere',
    category: 'Atmosphere',
    categoryLabel: 'Match Day Atmosphere',
    url: 'https://images.unsplash.com/photo-1504156083047-0cd5c594806e?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Canon EOS R3', timestamp: '34th Minute Play', location: 'Goalmouth East Stand', tags: ['match', 'action', 'play'] }
  },
  {
    id: 'gal-07',
    title: 'Packed Crowd',
    category: 'Atmosphere',
    categoryLabel: 'Packed Crowd',
    url: 'https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Fujifilm GFX 100S', timestamp: 'National Anthem', location: 'Supporters Curve South', tags: ['crowd', 'fans', 'full'] }
  },
  {
    id: 'gal-08',
    title: 'Goal Celebration',
    category: 'Atmosphere',
    categoryLabel: 'Goal Celebration',
    url: 'https://images.unsplash.com/photo-1517927033932-b3d18e61fb3a?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Sony A1 • 400mm f/2.8', timestamp: '78th Minute Goal', location: 'Pitch Perimeter North', tags: ['goal', 'players', 'celebration'] }
  },
  {
    id: 'gal-09',
    title: 'Fans Cheering',
    category: 'Atmosphere',
    categoryLabel: 'Fans Cheering',
    url: 'https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Nikon Z8 • 70-200mm', timestamp: 'Second Half Start', location: 'East Stand Tier 2', tags: ['cheering', 'fans', 'passion'] }
  },
  {
    id: 'gal-10',
    title: 'VIP Lounge',
    category: 'VIP',
    categoryLabel: 'VIP Lounge',
    url: 'https://images.unsplash.com/photo-1560624052-449f5ddf0c31?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Sony A7R V • Wide-lens', timestamp: 'Pre-show Buffet', location: 'Level 2 Presidential Wing', tags: ['vip', 'lounge', 'luxury'] }
  },
  {
    id: 'gal-11',
    title: 'Premium Hospitality Area',
    category: 'VIP',
    categoryLabel: 'Premium Hospitality Area',
    url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Hasselblad X2D', timestamp: 'Half-time catering', location: 'East Executive Deck', tags: ['hospitality', 'food', 'lounge'] }
  },
  {
    id: 'gal-12',
    title: 'Player Tunnel',
    category: 'BehindTheScenes',
    categoryLabel: 'Player Tunnel',
    url: 'https://images.unsplash.com/photo-1489945052260-4f21c52268b9?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Sony A7S III', timestamp: 'Matchday -10m Lineup', location: 'Underground Concourse B', tags: ['tunnel', 'players', 'entry'] }
  },
  {
    id: 'gal-13',
    title: 'Dressing Room',
    category: 'BehindTheScenes',
    categoryLabel: 'Dressing Room',
    url: 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Leica Q3 • 28mm f/1.7', timestamp: 'Matchday -3h Gear Setup', location: 'Switzerland Locker Room', tags: ['dressing', 'locker', 'jersey'] }
  },
  {
    id: 'gal-14',
    title: 'Locker Room',
    category: 'BehindTheScenes',
    categoryLabel: 'Locker Room',
    url: 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Canon EOS R5', timestamp: 'Tactics briefing', location: 'Away Dressing Room', tags: ['locker', 'players', 'tactics'] }
  },
  {
    id: 'gal-15',
    title: 'Warm-up Area',
    category: 'BehindTheScenes',
    categoryLabel: 'Warm-up Area',
    url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Sony A9 III', timestamp: 'Matchday -45m', location: 'Substitutes Running Strip', tags: ['warmup', 'players', 'turf'] }
  },
  {
    id: 'gal-16',
    title: 'Pitch Side View',
    category: 'Interior',
    categoryLabel: 'Pitch Side View',
    url: 'https://images.unsplash.com/photo-1560272564-c83b66b1ad12?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Nikon Z9 • Ultra Wide', timestamp: 'Morning inspection', location: 'Corner Flag East', tags: ['pitch', 'turf', 'sideline'] }
  },
  {
    id: 'gal-17',
    title: 'Corner Flag View',
    category: 'Interior',
    categoryLabel: 'Corner Flag View',
    url: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Sony Alpha • Macro', timestamp: 'Pre-game layout', location: 'Corner Flag North', tags: ['flag', 'pitch', 'corner'] }
  },
  {
    id: 'gal-18',
    title: 'Media Room',
    category: 'BehindTheScenes',
    categoryLabel: 'Media Room',
    url: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Sony A7 IV', timestamp: 'Matchday -1h Briefing', location: 'Media Deck A', tags: ['media', 'press', 'cameras'] }
  },
  {
    id: 'gal-19',
    title: 'Press Conference Hall',
    category: 'BehindTheScenes',
    categoryLabel: 'Press Conference Hall',
    url: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Panasonic S5IIX', timestamp: 'Post-match Briefing', location: 'Interviews Auditorium', tags: ['press', 'briefing', 'interview'] }
  },
  {
    id: 'gal-20',
    title: 'Trophy Gallery',
    category: 'VIP',
    categoryLabel: 'Trophy Gallery',
    url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Hasselblad X1D', timestamp: 'Museum Tour -3h', location: 'FIFA Hall of Fame', tags: ['trophy', 'museum', 'gold'] }
  },
  {
    id: 'gal-21',
    title: 'FIFA Historic Moments',
    category: 'VIP',
    categoryLabel: 'FIFA Historic Moments',
    url: 'https://images.unsplash.com/photo-1431324155629-1a6edd1dec1d?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Fujifilm X-T5', timestamp: 'Matchday -5h', location: 'Atrium Exhibition Center', tags: ['exhibit', 'history', 'retro'] }
  },
  {
    id: 'gal-22',
    title: 'Fan Zone',
    category: 'Atmosphere',
    categoryLabel: 'Fan Zone',
    url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Sony A7R IV', timestamp: 'Festivities -3h', location: 'Outer Ingress Boulevard', tags: ['fanzone', 'music', 'stage'] }
  },
  {
    id: 'gal-23',
    title: 'Merchandise Store',
    category: 'Infrastructure',
    categoryLabel: 'Merchandise Store',
    url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Sony A7 III', timestamp: 'Opening -4h', location: 'Atrium Level 1', tags: ['store', 'merch', 'shopping'] }
  },
  {
    id: 'gal-24',
    title: 'Food Court',
    category: 'Infrastructure',
    categoryLabel: 'Food Court',
    url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Leica SL2', timestamp: 'Half-time rush', location: 'East Concourse Food Deck', tags: ['food', 'concessions', 'dining'] }
  },
  {
    id: 'gal-25',
    title: 'Museum',
    category: 'VIP',
    categoryLabel: 'Museum',
    url: 'https://images.unsplash.com/photo-1566121318599-7009087cf2a5?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Canon EOS R6', timestamp: 'Tour session A', location: 'Level 1 Museum Hall', tags: ['museum', 'exhibit', 'artifacts'] }
  },
  {
    id: 'gal-26',
    title: 'Architecture Details',
    category: 'Infrastructure',
    categoryLabel: 'Architecture Details',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Nikon Z7II', timestamp: 'Morning Sunrise', location: 'Symmetrical Steel Pillars', tags: ['architecture', 'concrete', 'design'] }
  },
  {
    id: 'gal-27',
    title: 'Roof Structure',
    category: 'Infrastructure',
    categoryLabel: 'Roof Structure',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Fujifilm GFX', timestamp: 'Noon sky alignment', location: 'Roof Zenith Ring', tags: ['roof', 'canopy', 'sky'] }
  },
  {
    id: 'gal-28',
    title: 'Stadium Construction Timeline',
    category: 'Infrastructure',
    categoryLabel: 'Stadium Construction Timeline',
    url: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Phase One Medium Format', timestamp: 'Archive Log 2024', location: 'Main Pillar Girders', tags: ['construction', 'history', 'steel'] }
  },
  {
    id: 'gal-29',
    title: 'Sustainability Features',
    category: 'Infrastructure',
    categoryLabel: 'Sustainability Features',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Hasselblad X1D', timestamp: 'Solar Cell Audit', location: 'Roof Solar Panelling', tags: ['green', 'eco', 'solar'] }
  },
  {
    id: 'gal-30',
    title: 'Accessibility Facilities',
    category: 'Infrastructure',
    categoryLabel: 'Accessibility Facilities',
    url: 'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Nikon Z8', timestamp: 'Matchday -4h', location: 'Level 2 Lift Lobby', tags: ['accessible', 'elevator', 'braille'] }
  },
  {
    id: 'gal-31',
    title: 'Parking Areas',
    category: 'Infrastructure',
    categoryLabel: 'Parking Areas',
    url: 'https://images.unsplash.com/photo-1506521788723-8681148d29b0?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Canon R5', timestamp: 'Matchday -2h', location: 'Sub-level Underground P-East', tags: ['parking', 'security', 'ev'] }
  },
  {
    id: 'gal-32',
    title: 'Entry Gates',
    category: 'Infrastructure',
    categoryLabel: 'Entry Gates',
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Sony A7R V', timestamp: 'Matchday -2.5h', location: 'East Turnstiles Zone', tags: ['gates', 'security', 'ingress'] }
  },
  {
    id: 'gal-33',
    title: 'Security Checkpoints',
    category: 'Infrastructure',
    categoryLabel: 'Security Checkpoints',
    url: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Leica M11', timestamp: 'Steward briefing', location: 'Gate Entrance West Delta', tags: ['security', 'checkpoint', 'stewards'] }
  },
  {
    id: 'gal-34',
    title: 'Behind the Scenes',
    category: 'BehindTheScenes',
    categoryLabel: 'Behind the Scenes',
    url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Sony FX3 Cine', timestamp: 'Halftime preparation', location: 'Security Control Hub', tags: ['system', 'backstage', 'telemetry'] }
  },
  {
    id: 'gal-35',
    title: 'Stadium at Sunset',
    category: 'Exterior',
    categoryLabel: 'Stadium at Sunset',
    url: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Fujifilm GFX 100S', timestamp: 'Matchday -30m', location: 'North-East Ridge Point', tags: ['sunset', 'dusk', 'scenery'] }
  },
  {
    id: 'gal-36',
    title: 'Stadium Under Floodlights',
    category: 'Exterior',
    categoryLabel: 'Stadium Under Floodlights',
    url: 'https://images.unsplash.com/photo-1533928298208-27ff66555d8d?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Leica SL2', timestamp: 'Full Time Kickoff', location: 'Zenith Axis', tags: ['floodlights', 'lights', 'night'] }
  },
  {
    id: 'gal-37',
    title: 'Training Ground',
    category: 'BehindTheScenes',
    categoryLabel: 'Training Ground',
    url: 'https://images.unsplash.com/photo-1518604666860-9ed391f76460?auto=format&fit=crop&q=80&w=800',
    metadata: { camera: 'Canon EOS R3', timestamp: 'Matchday -1 day', location: 'Training Ground West Side', tags: ['training', 'drill', 'field'] }
  }
];

export default function StadiumGallery() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Exterior' | 'Interior' | 'Atmosphere' | 'VIP' | 'BehindTheScenes' | 'Infrastructure'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadingImages, setLoadingImages] = useState<Record<string, boolean>>({});
  
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('swiss_arena_gallery_favorites_new');
    return saved ? JSON.parse(saved) : [];
  });

  // Handle saving favorites
  useEffect(() => {
    localStorage.setItem('swiss_arena_gallery_favorites_new', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const filteredItems = GALLERY_ITEMS.filter(item => {
    const matchesCategory = selectedCategory === 'All' ? true : item.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.metadata.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.metadata.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesCategory && matchesSearch;
  });

  const handlePrev = useCallback(() => {
    if (lightboxIndex === null) return;
    setLightboxIndex(prev => (prev === 0 ? filteredItems.length - 1 : prev! - 1));
  }, [lightboxIndex, filteredItems.length]);

  const handleNext = useCallback(() => {
    if (lightboxIndex === null) return;
    setLightboxIndex(prev => (prev === filteredItems.length - 1 ? 0 : prev! + 1));
  }, [lightboxIndex, filteredItems.length]);

  // Slideshow play mode
  useEffect(() => {
    let interval: any;
    if (isPlaying && lightboxIndex !== null) {
      interval = setInterval(() => {
        handleNext();
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, lightboxIndex, handleNext]);

  // Keyboards navigation support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        setIsPlaying(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, handleNext, handlePrev]);

  // Download Simulation
  const triggerDownload = (item: GalleryItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    alert(`Starting download simulation for: "${item.title}" [High-Res JPG format]`);
  };

  // Share Simulation
  const triggerShare = (item: GalleryItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    alert(`Media Link Copied! Send it to your group to share: "${item.title}"`);
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-black text-slate-800 dark:text-white font-sans uppercase flex items-center gap-2">
            📸 SwissArena Immersive Virtual Tour
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Immerse yourself in our premier 3D virtual stadium tour. Filter 37 custom high-definition venue nodes, player locker rooms, and match day atmosphere highlights.
          </p>
        </div>

        {/* Dynamic total count */}
        <div className="flex items-center gap-2 bg-[#2E7D32]/10 text-[#2E7D32] dark:text-emerald-400 px-4 py-2 rounded-2xl border border-[#2E7D32]/25 font-bold text-xs shrink-0 select-none">
          <Sparkles className="w-4 h-4 animate-spin-slow" />
          <span>37 Arena Media Nodes</span>
        </div>
      </div>

      {/* FILTER BUTTONS & SEARCH BAR ROW */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-slate-50 dark:bg-slate-900/30 p-4 rounded-3xl border border-slate-150 dark:border-slate-800/80">
        
        {/* Horizontal Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 max-w-full overflow-x-auto no-scrollbar py-1">
          {[
            { id: 'All', label: 'All Sights' },
            { id: 'Exterior', label: 'Exterior & Panorama' },
            { id: 'Interior', label: 'Inside & Pitch' },
            { id: 'Atmosphere', label: 'Fans & Atmosphere' },
            { id: 'VIP', label: 'VIP & Luxury' },
            { id: 'BehindTheScenes', label: 'Behind Scenes' },
            { id: 'Infrastructure', label: 'Infrastructure & Gates' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id as any);
                setLightboxIndex(null);
              }}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-tight transition cursor-pointer whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-[#2E7D32] text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white border border-transparent dark:border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Title/Location Search Bar */}
        <div className="relative min-w-[200px] md:min-w-[280px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search titles, tags, camera specs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-white dark:bg-slate-950 rounded-full border border-slate-200 dark:border-slate-800 focus:border-[#2E7D32] text-slate-800 dark:text-white placeholder-slate-400 outline-none font-bold"
          />
        </div>
      </div>

      {/* MASONRY GRID LAYOUT */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-fade-in">
          {filteredItems.map((item, idx) => {
            const isFav = favorites.includes(item.id);
            const isImageLoaded = loadingImages[item.id] !== false; // default true so placeholder doesn't flash if loaded instantly
            
            return (
              <div
                key={item.id}
                onClick={() => setLightboxIndex(idx)}
                className="group bg-white dark:bg-slate-950 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition duration-300 cursor-pointer relative flex flex-col justify-between"
              >
                <div className="h-52 overflow-hidden relative bg-slate-100 dark:bg-slate-900">
                  {/* SKELETON LOADER PLACEHOLDER */}
                  {!isImageLoaded && (
                    <div className="absolute inset-0 bg-slate-200 dark:bg-slate-800 animate-pulse flex items-center justify-center">
                      <Camera className="w-8 h-8 text-slate-400" />
                    </div>
                  )}

                  {/* Image Layer with Hover Zoom & Lazy Loading */}
                  <img
                    src={item.url}
                    alt={item.title}
                    loading="lazy"
                    onLoad={() => setLoadingImages(prev => ({ ...prev, [item.id]: true }))}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-106"
                  />

                  {/* Action overlays (Favorite, Download, Share) */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                    <button
                      onClick={(e) => toggleFavorite(item.id, e)}
                      className={`p-2 rounded-full backdrop-blur-md transition cursor-pointer ${
                        isFav 
                          ? 'bg-rose-500 text-white shadow-md' 
                          : 'bg-black/40 text-white/80 hover:bg-black/60 hover:text-white'
                      }`}
                      title={isFav ? "Remove from Favorites" : "Mark as Favorite"}
                    >
                      <Heart className={`w-3 h-3 ${isFav ? 'fill-current animate-bounce' : ''}`} />
                    </button>

                    <button
                      onClick={(e) => triggerDownload(item, e)}
                      className="p-2 rounded-full bg-black/40 text-white/80 hover:bg-black/60 hover:text-white backdrop-blur-md transition cursor-pointer"
                      title="Download image"
                    >
                      <Download className="w-3 h-3" />
                    </button>
                    
                    <button
                      onClick={(e) => triggerShare(item, e)}
                      className="p-2 rounded-full bg-black/40 text-white/80 hover:bg-black/60 hover:text-white backdrop-blur-md transition cursor-pointer"
                      title="Share media"
                    >
                      <Share2 className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Category Pill Tag */}
                  <span className="absolute bottom-3 left-3 px-2 py-0.5 bg-black/55 backdrop-blur-sm text-white text-[8px] font-black uppercase tracking-wider rounded-md">
                    {item.categoryLabel}
                  </span>

                  {/* Immersive Hover Action Overlay */}
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="p-2.5 bg-[#2E7D32]/90 rounded-2xl text-white shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                      <Maximize2 className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Text Info footer */}
                <div className="p-4 space-y-1">
                  <h4 className="text-xs font-black text-slate-800 dark:text-white truncate uppercase">{item.title}</h4>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {item.metadata.location}
                    </span>
                    <span className="text-[9px] font-mono text-slate-400 font-bold">{item.metadata.timestamp}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/20 rounded-3xl border border-slate-150 dark:border-slate-800">
          <Info className="w-10 h-10 text-slate-350 mx-auto" />
          <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase mt-2">No matching nodes found</h4>
          <p className="text-xs text-slate-400 font-semibold max-w-xs mx-auto mt-1">We couldn't locate any stadium images matching your title or filter settings. Try relaxing your filters.</p>
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX PORTAL */}
      {lightboxIndex !== null && filteredItems[lightboxIndex] && (
        <div className="fixed inset-0 z-50 bg-black/98 backdrop-blur-md flex flex-col justify-between p-4 md:p-6 text-white select-none animate-fade-in text-left">
          
          {/* Lightbox Header Controls */}
          <div className="flex justify-between items-center z-10">
            <div>
              <span className="text-3xs uppercase tracking-widest text-emerald-400 font-black font-mono">SWISSARENA IMMERSIVE LIGHTBOX PORTAL</span>
              <h4 className="text-sm font-black uppercase tracking-tight">{filteredItems[lightboxIndex].title}</h4>
            </div>

            <div className="flex items-center gap-2">
              {/* Image index counter indicator */}
              <span className="px-3 py-1.5 text-xs bg-white/10 rounded-xl font-mono font-bold tracking-widest">
                {lightboxIndex + 1} / {filteredItems.length}
              </span>

              {/* Slideshow button */}
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase flex items-center gap-1.5 transition cursor-pointer ${isPlaying ? 'bg-amber-500 text-black' : 'bg-white/10 hover:bg-white/20'}`}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause Slideshow' : 'Autoplay'}
              </button>

              {/* Favorite toggle inside lightbox */}
              <button
                onClick={() => toggleFavorite(filteredItems[lightboxIndex].id)}
                className={`p-2.5 rounded-xl transition cursor-pointer ${favorites.includes(filteredItems[lightboxIndex].id) ? 'bg-rose-500 text-white shadow-lg' : 'bg-white/10 hover:bg-white/20'}`}
              >
                <Heart className={`w-4 h-4 ${favorites.includes(filteredItems[lightboxIndex].id) ? 'fill-current' : ''}`} />
              </button>

              {/* Close Button */}
              <button
                onClick={() => { setLightboxIndex(null); setIsPlaying(false); }}
                className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Central Image and Slide Navigation triggers */}
          <div className="relative flex-1 flex items-center justify-center max-h-[75vh]">
            
            {/* Left Trigger Button */}
            <button
              onClick={handlePrev}
              className="absolute left-2 md:left-4 p-3 bg-black/60 hover:bg-black/90 rounded-2xl backdrop-blur-sm border border-white/10 transition z-10 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </button>

            {/* Main high resolution image frame with Swipe/Drag animation */}
            <div className="max-w-4xl max-h-full rounded-2xl overflow-hidden shadow-2xl border border-white/10 relative">
              <img
                src={filteredItems[lightboxIndex].url}
                alt={filteredItems[lightboxIndex].title}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>

            {/* Right Trigger Button */}
            <button
              onClick={handleNext}
              className="absolute right-2 md:right-4 p-3 bg-black/60 hover:bg-black/90 rounded-2xl backdrop-blur-sm border border-white/10 transition z-10 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Bottom Telemetry Information Board */}
          <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 border border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4 text-left font-sans max-w-4xl mx-auto w-full z-10">
            <div className="space-y-1">
              <span className="text-[9px] text-emerald-400 font-mono font-black uppercase tracking-widest flex items-center gap-1">
                <Camera className="w-3.5 h-3.5" /> Camera Optic Specs
              </span>
              <p className="text-2xs font-extrabold text-slate-100">{filteredItems[lightboxIndex].metadata.camera}</p>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] text-emerald-400 font-mono font-black uppercase tracking-widest flex items-center gap-1">
                <Compass className="w-3.5 h-3.5" /> Wayfinding Tags
              </span>
              <p className="text-2xs font-extrabold text-slate-100 uppercase tracking-tight">
                {filteredItems[lightboxIndex].metadata.tags.join(', ')}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] text-emerald-400 font-mono font-black uppercase tracking-widest flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Timestamp Log
              </span>
              <p className="text-2xs font-extrabold text-slate-100">{filteredItems[lightboxIndex].metadata.timestamp}</p>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] text-emerald-400 font-mono font-black uppercase tracking-widest flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Arena Zone Node
              </span>
              <p className="text-2xs font-extrabold text-slate-100">{filteredItems[lightboxIndex].metadata.location}</p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
