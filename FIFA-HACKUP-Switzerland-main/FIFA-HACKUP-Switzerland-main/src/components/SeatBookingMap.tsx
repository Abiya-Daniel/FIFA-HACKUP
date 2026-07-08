import React, { useState, useEffect, useRef } from 'react';
import { Seat } from '../types';
import { 
  Check, Info, Star, Users, Award, ShieldAlert, CheckCircle, Mail, Phone, User, 
  MapPin, Heart, AlertTriangle, Calendar, Printer, Download, Sparkles, RefreshCw, 
  ChevronDown, History, Bookmark, ArrowRight, Eye, Sparkle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SeatBookingEnhancements from './SeatBookingEnhancements';

interface SeatBookingMapProps {
  seats: Seat[];
  onBookSeat: (seatId: string, name: string, phone: string, email: string) => void;
  selectedSeatId: string | null;
  onSelectSeat: (seatId: string | null) => void;
}

// Stands and pricing definition
const STANDS_INFO = [
  { id: 'VIP', label: 'VIP Club Deck', price: 480, color: '#f43f5e', desc: 'Top center executive suite deck, premium padded seats & gourmet snacks.', rating: '⭐️ 5.0/5 View Angle' },
  { id: 'East', label: 'East Stand (Premium)', price: 220, color: '#10b981', desc: 'Sidelined premium tribunes, closest sights to team benches.', rating: '⭐️ 4.8/5 View Angle' },
  { id: 'West', label: 'West Stand (Premium)', price: 220, color: '#3b82f6', desc: 'Sidelined premium seats with broadcast-level height sightlines.', rating: '⭐️ 4.8/5 View Angle' },
  { id: 'North', label: 'North Curve (Supporter)', price: 75, color: '#f59e0b', desc: 'Safe standing rail curves, highest acoustic sound & choreography.', rating: '⭐️ 4.4/5 View Angle' },
  { id: 'South', label: 'South Curve (Family)', price: 55, color: '#8b5cf6', desc: 'Smoke-free family zone with child friendly food and guides.', rating: '⭐️ 4.3/5 View Angle' },
  { id: 'Accessible', label: 'Accessible ADA Deck', price: 45, color: '#ec4899', desc: 'Designated level-2 spacious wheelchair bays and elevator lifts.', rating: '⭐️ 4.7/5 View Angle' }
];

// Pure HTML5 Canvas Confetti Component
const ConfettiCanvas = ({ active }: { active: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const colors = ['#f43f5e', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#e11d48', '#fbbf24', '#ec4899'];
    const particles = Array.from({ length: 140 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height - height,
      r: Math.random() * 6 + 4,
      d: Math.random() * height,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.random() * 10 - 5,
      tiltAngleIncremental: Math.random() * 0.07 + 0.02,
      tiltAngle: 0
    }));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p, index) => {
        p.tiltAngle += p.tiltAngleIncremental;
        p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
        p.x += Math.sin(p.tiltAngle);
        p.tilt = Math.sin(p.tiltAngle - index / 3) * 15;

        ctx.beginPath();
        ctx.lineWidth = p.r;
        ctx.strokeStyle = p.color;
        ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
        ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
        ctx.stroke();

        if (p.y > height) {
          particles[index] = {
            x: Math.random() * width,
            y: -20,
            r: p.r,
            d: p.d,
            color: p.color,
            tilt: p.tilt,
            tiltAngleIncremental: p.tiltAngleIncremental,
            tiltAngle: p.tiltAngle
          };
        }
      });
      animationFrameId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [active]);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[100] w-full h-full" />;
};

// High-fidelity vector QR Code Component
const QRComponent = ({ code }: { code: string }) => {
  const size = 130;
  const blocks = 15;
  const blockSize = size / blocks;
  
  const hash = (str: string, index: number) => {
    let sum = 0;
    for (let i = 0; i < str.length; i++) {
      sum += str.charCodeAt(i) * (i + index);
    }
    return sum % 2 === 0;
  };

  const dots = [];
  for (let r = 0; r < blocks; r++) {
    for (let c = 0; c < blocks; c++) {
      const isTopLeft = r < 5 && c < 5;
      const isTopRight = r < 5 && c >= blocks - 5;
      const isBottomLeft = r >= blocks - 5 && c < 5;
      
      if (!isTopLeft && !isTopRight && !isBottomLeft) {
        if (hash(code, r * blocks + c)) {
          dots.push({ r, c });
        }
      }
    }
  }

  return (
    <div className="bg-white p-3 rounded-xl border border-slate-200 dark:border-slate-800 inline-block shadow-xs">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="text-slate-950">
        <rect x="0" y="0" width={size} height={size} fill="white" />
        {/* Locator: Top Left */}
        <g transform="translate(0, 0)">
          <rect x={0} y={0} width={blockSize * 5} height={blockSize * 5} fill="currentColor" rx={blockSize} />
          <rect x={blockSize} y={blockSize} width={blockSize * 3} height={blockSize * 3} fill="white" rx={blockSize * 0.5} />
          <rect x={blockSize * 1.5} y={blockSize * 1.5} width={blockSize * 2} height={blockSize * 2} fill="currentColor" rx={blockSize * 0.2} />
        </g>
        {/* Locator: Top Right */}
        <g transform={`translate(${blockSize * (blocks - 5)}, 0)`}>
          <rect x={0} y={0} width={blockSize * 5} height={blockSize * 5} fill="currentColor" rx={blockSize} />
          <rect x={blockSize} y={blockSize} width={blockSize * 3} height={blockSize * 3} fill="white" rx={blockSize * 0.5} />
          <rect x={blockSize * 1.5} y={blockSize * 1.5} width={blockSize * 2} height={blockSize * 2} fill="currentColor" rx={blockSize * 0.2} />
        </g>
        {/* Locator: Bottom Left */}
        <g transform={`translate(0, ${blockSize * (blocks - 5)})`}>
          <rect x={0} y={0} width={blockSize * 5} height={blockSize * 5} fill="currentColor" rx={blockSize} />
          <rect x={blockSize} y={blockSize} width={blockSize * 3} height={blockSize * 3} fill="white" rx={blockSize * 0.5} />
          <rect x={blockSize * 1.5} y={blockSize * 1.5} width={blockSize * 2} height={blockSize * 2} fill="currentColor" rx={blockSize * 0.2} />
        </g>
        {/* Locators alignment */}
        <g transform={`translate(${blockSize * (blocks - 3)}, ${blockSize * (blocks - 3)})`}>
          <rect x={0} y={0} width={blockSize * 2} height={blockSize * 2} fill="currentColor" rx={blockSize * 0.2} />
          <rect x={blockSize * 0.5} y={blockSize * 0.5} width={blockSize} height={blockSize} fill="white" />
        </g>
        {/* Data points */}
        {dots.map((d, idx) => (
          <rect
            key={idx}
            x={d.c * blockSize}
            y={d.r * blockSize}
            width={blockSize - 0.2}
            height={blockSize - 0.2}
            fill="currentColor"
            rx={blockSize * 0.15}
          />
        ))}
      </svg>
    </div>
  );
};

export default function SeatBookingMap({
  seats,
  onBookSeat,
  selectedSeatId,
  onSelectSeat,
}: SeatBookingMapProps) {
  const [selectedStand, setSelectedStand] = useState<string>('East');
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]); // manual coordinates selected, e.g., ["B-4"]
  
  // Advanced Multi-Tier Passenger Quantities
  const [adultQty, setAdultQty] = useState<number>(1);
  const [childQty, setChildQty] = useState<number>(0);
  const [seniorQty, setSeniorQty] = useState<number>(0);
  
  // Derived total ticket quantity
  const ticketQuantity = adultQty + childQty + seniorQty;
  
  // VIP Upgrade Option
  const [vipUpgrade, setVipUpgrade] = useState<boolean>(false);
  
  // Promo code discounts
  const [promoCode, setPromoCode] = useState<string>('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0); // e.g. 0.15 for 15%
  const [appliedPromoName, setAppliedPromoName] = useState<string>('');
  const [promoError, setPromoError] = useState<string | null>(null);

  const [bookingHistory, setBookingHistory] = useState<any[]>([]);
  const [isFavorited, setIsFavorited] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Loading indicator state during booking
  const [isBookingLoading, setIsBookingLoading] = useState<boolean>(false);

  // Success Confirmation State
  const [showBookingSuccess, setShowBookingSuccess] = useState(false);
  const [recentBooking, setRecentBooking] = useState<any | null>(null);

  // Form states
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Sample weather widget data
  const weatherData = { temp: '21°C', desc: 'Partly Cloudy', wind: '14 km/h', advise: 'Retractable roof parked open.' };

  // Load from local storage
  useEffect(() => {
    const history = localStorage.getItem('stadium_booking_history');
    if (history) {
      try {
        setBookingHistory(JSON.parse(history));
      } catch (e) {
        console.error(e);
      }
    }
    const fav = localStorage.getItem('fav-swissarena');
    if (fav === 'true') {
      setIsFavorited(true);
    }
  }, []);

  const handleToggleFavorite = () => {
    const nextState = !isFavorited;
    setIsFavorited(nextState);
    localStorage.setItem('fav-swissarena', String(nextState));
    triggerToast(nextState ? 'SwissArena added to your favorites! ⭐' : 'Removed from favorites.');
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Safe status hashing matching previous visual
  const getSeatStatus = (rowLetter: string, seatNum: number, standId: string) => {
    const hash = (rowLetter.charCodeAt(0) * 11 + seatNum * 17 + standId.charCodeAt(0)) % 11;
    if (hash === 2 || hash === 5) return 'Booked';
    if (hash === 9) return 'Blocked';
    return 'Available';
  };

  // Calculate live counts of seat availability in the selected stand
  const getAvailabilityCounts = () => {
    let available = 0;
    let booked = 0;
    let blocked = 0;

    ['A', 'B', 'C', 'D', 'E', 'F'].forEach(rowLetter => {
      for (let s = 1; s <= 15; s++) {
        // Sync with block status in global seats state
        const rowIndex = rowLetter.charCodeAt(0) - 64;
        const matchingSeat = seats && seats.find(item => 
          item.section === selectedStand && 
          item.row === rowIndex && 
          item.number === s
        );

        if (matchingSeat) {
          if (matchingSeat.status === 'Blocked') blocked++;
          else if (matchingSeat.status === 'Booked') booked++;
          else available++;
        } else {
          const status = getSeatStatus(rowLetter, s, selectedStand);
          if (status === 'Booked') booked++;
          else if (status === 'Blocked') blocked++;
          else available++;
        }
      }
    });

    return { available, booked, blocked, total: available + booked + blocked };
  };

  const counts = getAvailabilityCounts();

  // Highlight stand action updates stand selection automatically
  const handleStandClick = (standId: string) => {
    setSelectedStand(standId);
    setSelectedSeats([]); // clear individual coordinates
  };

  const handleSeatClick = (rowLetter: string, seatNum: number) => {
    const seatId = `${rowLetter}-${seatNum}`;
    
    // Check if the seat is taken/blocked
    const rowIndex = rowLetter.charCodeAt(0) - 64;
    const matchingSeat = seats && seats.find(item => 
      item.section === selectedStand && 
      item.row === rowIndex && 
      item.number === seatNum
    );

    let status = getSeatStatus(rowLetter, seatNum, selectedStand);
    if (matchingSeat) {
      if (matchingSeat.status === 'Blocked') status = 'Blocked';
      if (matchingSeat.status === 'Booked') status = 'Booked';
    }

    if (status === 'Booked' || status === 'Blocked') return;

    if (selectedSeats.includes(seatId)) {
      const nextSeats = selectedSeats.filter(id => id !== seatId);
      setSelectedSeats(nextSeats);
      setAdultQty(Math.max(1, nextSeats.length));
      setChildQty(0);
      setSeniorQty(0);
    } else {
      if (selectedSeats.length >= 6) {
        alert('You can select a maximum of 6 seats per ticket reservation.');
        return;
      }
      const nextSeats = [...selectedSeats, seatId];
      setSelectedSeats(nextSeats);
      setAdultQty(nextSeats.length);
      setChildQty(0);
      setSeniorQty(0);
    }
  };

  const changeQuantity = (delta: number) => {
    const nextQty = Math.min(6, Math.max(1, ticketQuantity + delta));
    setAdultQty(nextQty);
    setChildQty(0);
    setSeniorQty(0);
    
    if (selectedSeats.length > nextQty) {
      setSelectedSeats(selectedSeats.slice(0, nextQty));
    }
  };

  const adjustTicketTypeQty = (type: 'adult' | 'child' | 'senior', delta: number) => {
    if (type === 'adult') {
      const nextAdult = Math.max(0, adultQty + delta);
      const nextTotal = nextAdult + childQty + seniorQty;
      if (nextTotal <= 6 && nextTotal >= 1) {
        setAdultQty(nextAdult);
        if (selectedSeats.length > nextTotal) {
          setSelectedSeats(selectedSeats.slice(0, nextTotal));
        }
      }
    } else if (type === 'child') {
      const nextChild = Math.max(0, childQty + delta);
      const nextTotal = adultQty + nextChild + seniorQty;
      if (nextTotal <= 6) {
        setChildQty(nextChild);
        if (selectedSeats.length > nextTotal) {
          setSelectedSeats(selectedSeats.slice(0, nextTotal));
        }
      }
    } else if (type === 'senior') {
      const nextSenior = Math.max(0, seniorQty + delta);
      const nextTotal = adultQty + childQty + nextSenior;
      if (nextTotal <= 6) {
        setSeniorQty(nextSenior);
        if (selectedSeats.length > nextTotal) {
          setSelectedSeats(selectedSeats.slice(0, nextTotal));
        }
      }
    }
  };

  const handleApplyPromo = () => {
    setPromoError(null);
    const code = promoCode.trim().toUpperCase();
    if (!code) {
      setAppliedDiscount(0);
      setAppliedPromoName('');
      return;
    }
    if (code === 'FIFA26') {
      setAppliedDiscount(0.15);
      setAppliedPromoName('FIFA26 (15% Off)');
      triggerToast('Promo Code FIFA26 Applied! 🎉 15% discount matches.');
    } else if (code === 'SWISSVIP') {
      setAppliedDiscount(0.20);
      setAppliedPromoName('SWISSVIP (20% Off)');
      triggerToast('Promo Code SWISSVIP Applied! 🏆 20% discount matches.');
    } else if (code === 'HACKUP') {
      setAppliedDiscount(0.10);
      setAppliedPromoName('HACKUP (10% Off)');
      triggerToast('Promo Code HACKUP Applied! 🇨🇭 10% discount matches.');
    } else {
      setPromoError('Invalid coupon code.');
    }
  };

  // Get current stand pricing
  const currentStandObj = STANDS_INFO.find(s => s.id === selectedStand)!;
  
  // Custom multi-tier ticket calculation
  const adultCost = adultQty * currentStandObj.price;
  const childCost = Math.round(childQty * currentStandObj.price * 0.5); // 50% child discount
  const seniorCost = Math.round(seniorQty * currentStandObj.price * 0.75); // 25% senior discount
  const baseTicketCost = adultCost + childCost + seniorCost;
  
  const vipUpgradeCost = vipUpgrade ? ticketQuantity * 150 : 0;
  const subtotalBeforeDiscount = baseTicketCost + vipUpgradeCost;
  
  const discountAmount = Math.round(baseTicketCost * appliedDiscount);
  const baseCost = subtotalBeforeDiscount - discountAmount;
  
  const gstCost = Math.round(baseCost * 0.18);
  const bookingFee = 5; // Swiss admin fee
  const grandTotal = baseCost + gstCost + bookingFee;

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !email) return;

    // Open loading animation state
    setIsCheckoutOpen(false);
    setIsBookingLoading(true);

    // Simulate secure stadium block generator processing
    setTimeout(() => {
      // Finalize seats list
      let seatsAssigned = [...selectedSeats];
      if (seatsAssigned.length === 0) {
        // Auto assign best available seats in the selected stand
        let assignedCount = 0;
        const rows = ['B', 'C', 'D', 'E', 'A', 'F'];
        for (const r of rows) {
          for (let s = 1; s <= 15; s++) {
            if (assignedCount >= ticketQuantity) break;
            const rowIndex = r.charCodeAt(0) - 64;
            const matchingSeat = seats.find(item => item.section === selectedStand && item.row === rowIndex && item.number === s);
            const isTaken = matchingSeat ? (matchingSeat.status === 'Booked' || matchingSeat.status === 'Blocked') : (getSeatStatus(r, s, selectedStand) !== 'Available');
            const alreadySelectedInTurn = seatsAssigned.includes(`${r}-${s}`);
            
            if (!isTaken && !alreadySelectedInTurn) {
              seatsAssigned.push(`${r}-${s}`);
              assignedCount++;
            }
          }
          if (assignedCount >= ticketQuantity) break;
        }
      }

      const ticketId = `FIFA-SA-${selectedStand[0].toUpperCase()}-${Math.floor(Math.random() * 9000 + 1000)}-${Math.floor(Math.random() * 90 + 10)}`;
      
      // Update the main global states inside App.tsx for each booked seat
      seatsAssigned.forEach(coord => {
        const [rowLetter, seatNum] = coord.split('-');
        const rowIndex = rowLetter.charCodeAt(0) - 64;
        // Mock a seat ID standard that App.tsx can intercept or keep in state
        const generatedSeatId = `${selectedStand}-${rowIndex}-${seatNum}`;
        onBookSeat(generatedSeatId, name, phone, email);
      });

      const newBooking = {
        ticketCode: ticketId,
        zoneLabel: currentStandObj.label,
        standId: selectedStand,
        seatCodes: seatsAssigned,
        totalCost: grandTotal,
        baseCost,
        gstCost,
        name,
        phone,
        email,
        createdAt: new Date().toLocaleString(),
      };

      // Save to Local Storage
      const currentHistory = [...bookingHistory];
      const updatedHistory = [newBooking, ...currentHistory];
      setBookingHistory(updatedHistory);
      localStorage.setItem('stadium_booking_history', JSON.stringify(updatedHistory));

      setRecentBooking(newBooking);
      setIsBookingLoading(false);
      setShowBookingSuccess(true);
      
      // Reset inputs
      setSelectedSeats([]);
      setAdultQty(1);
      setChildQty(0);
      setSeniorQty(0);
      setVipUpgrade(false);
      setPromoCode('');
      setAppliedDiscount(0);
      setAppliedPromoName('');
      setPromoError(null);
    }, 1500); // realistic payment spinner delay
  };

  // SVG-based dynamic download function
  const handleDownloadTicket = (booking: any) => {
    const svgContent = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
        <rect x="0" y="0" width="400" height="600" fill="#0f172a" rx="30"/>
        
        <!-- Red Header banner -->
        <path d="M 0 30 C 0 13.4 13.4 0 30 0 L 370 0 C 386.6 0 400 13.4 400 30 L 400 120 L 0 120 Z" fill="#E30613" />
        
        <circle cx="200" cy="50" r="18" fill="white" />
        <text x="200" y="56" font-family="sans-serif" font-weight="900" font-size="18" fill="#E30613" text-anchor="middle">+</text>
        <text x="200" y="90" font-family="sans-serif" font-weight="900" font-size="16" fill="white" text-anchor="middle" letter-spacing="2">SWISSARENA TICKET</text>
        
        <!-- Ticket cutouts -->
        <circle cx="0" cy="400" r="15" fill="#f8fafc" />
        <circle cx="400" cy="400" r="15" fill="#f8fafc" />
        <line x1="15" y1="400" x2="385" y2="400" stroke="#334155" stroke-width="2" stroke-dasharray="8,6" />
        
        <!-- Match details -->
        <text x="40" y="160" font-family="sans-serif" font-weight="bold" font-size="10" fill="#94a3b8" letter-spacing="1">FIFA WORLD CUP Venue</text>
        <text x="40" y="185" font-family="sans-serif" font-weight="900" font-size="22" fill="white">SWITZERLAND vs GERMANY</text>
        <text x="40" y="210" font-family="sans-serif" font-weight="bold" font-size="11" fill="#cbd5e1">Date: Sat, 12 Jul 2026 • 20:45 CET</text>
        
        <!-- Booking Info -->
        <text x="40" y="255" font-family="sans-serif" font-size="9" fill="#94a3b8">SPECTATOR PASSENGER</text>
        <text x="40" y="275" font-family="sans-serif" font-weight="bold" font-size="14" fill="white">${booking.name}</text>
        
        <text x="240" y="255" font-family="sans-serif" font-size="9" fill="#94a3b8">CONTACT PHONE</text>
        <text x="240" y="275" font-family="sans-serif" font-weight="bold" font-size="13" fill="white">${booking.phone}</text>
        
        <text x="40" y="320" font-family="sans-serif" font-size="9" fill="#94a3b8">STADIUM STAND SECTOR</text>
        <text x="40" y="340" font-family="sans-serif" font-weight="bold" font-size="15" fill="#10b981">${booking.zoneLabel}</text>
        
        <text x="240" y="320" font-family="sans-serif" font-size="9" fill="#94a3b8">SEATS ASSIGNED</text>
        <text x="240" y="340" font-family="sans-serif" font-weight="bold" font-size="15" fill="white">${booking.seatCodes.join(', ')}</text>
        
        <!-- Bottom Section -->
        <text x="40" y="445" font-family="sans-serif" font-size="9" fill="#94a3b8">SECURE TICKET BARCODE ID</text>
        <text x="40" y="465" font-family="monospace" font-weight="bold" font-size="13" fill="#f59e0b">${booking.ticketCode}</text>
        
        <text x="40" y="500" font-family="sans-serif" font-size="9" fill="#94a3b8">GRAND TOTAL PAID (GST INCL.)</text>
        <text x="40" y="520" font-family="sans-serif" font-weight="900" font-size="16" fill="white">CHF ${booking.totalCost}</text>
        
        <!-- Swiss Emblem in Footer -->
        <g transform="translate(310, 440)">
          <rect x="0" y="0" width="50" height="50" fill="#E30613" rx="10" />
          <path d="M 25 15 L 25 35 M 15 25 L 35 25" stroke="white" stroke-width="4" stroke-linecap="round" />
        </g>
        
        <text x="200" y="570" font-family="sans-serif" font-size="9" fill="#475569" text-anchor="middle">SwissArena Smart Stadium ticketing • Generated offline</text>
      </svg>
    `;

    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SwissArena-Ticket-${booking.ticketCode}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerToast('Digital SVG vector ticket downloaded! 🎫');
  };

  return (
    <div className="relative space-y-12 text-slate-800 dark:text-slate-100">
      <ConfettiCanvas active={showBookingSuccess} />

      {/* SWISS FLAG TOP HEADER (Glassmorphism Styled) */}
      <div className="bg-white/55 dark:bg-slate-900/40 backdrop-blur-md rounded-3xl p-5 border border-slate-200/60 dark:border-slate-800/80 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 transition-all duration-300">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#E30613] flex items-center justify-center text-white font-extrabold text-xl shadow-md hover:scale-105 transition-transform">
            +
          </div>
          <div className="flex flex-col text-left">
            <h1 className="text-sm font-black tracking-tight text-slate-900 dark:text-white leading-none">SWISSARENA ZURICH</h1>
            <span className="text-[9px] text-slate-400 font-bold tracking-widest uppercase mt-0.5">TICKET PLATFORM</span>
          </div>
        </div>

        {/* Dynamic mini-weather widget on seat booking page */}
        <div className="flex flex-wrap items-center gap-6 text-xs text-slate-500 dark:text-slate-400 font-medium">
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-white/5 px-3 py-1.5 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
            <span className="text-amber-500 font-bold">🌤️ Zurich weather</span>
            <span className="font-mono text-slate-800 dark:text-slate-200 font-bold">{weatherData.temp}</span>
          </div>
          <button 
            onClick={handleToggleFavorite}
            className="flex items-center gap-1.5 hover:text-rose-500 transition cursor-pointer"
          >
            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current text-rose-500 animate-pulse' : 'text-slate-400'}`} />
            <span>{isFavorited ? 'Stadium Favorited' : 'Add to Favorites'}</span>
          </button>
        </div>
      </div>

      {/* PAGE TITLE */}
      <div className="space-y-1 text-left">
        <span className="text-xs font-black uppercase tracking-wider text-[#E30613] block">
          2026 WORLD VENUES
        </span>
        <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-none uppercase">
          Interactive Seating & Tickets
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold pt-1">
          Switzerland vs Germany · Sat, 12 Jul 2026 · Kickoff 20:45 CET · SwissArena
        </p>
      </div>

      {/* COMPOSITE INTERACTIVE LAYOUT PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Map & Seat grid */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* STEP 1: SELECT STAND WITH INTERACTIVE IMAGE */}
          <div className="bg-white/60 dark:bg-slate-950/40 backdrop-blur-md rounded-3xl border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="text-xs font-black uppercase tracking-widest text-slate-400">
                1. SELECT STADIUM STAND
              </span>
              <span className="text-[10px] bg-indigo-500/10 text-indigo-500 font-mono font-bold uppercase rounded px-2 py-0.5">
                Click map stands to filter
              </span>
            </div>

            {/* HIGH-FIDELITY VECTOR STADIUM DIAGRAM */}
            <div className="flex justify-center py-6 bg-slate-50 dark:bg-slate-950/20 rounded-2xl border border-slate-100 dark:border-slate-850 relative overflow-hidden">
              <div className="absolute inset-0 bg-radial-gradient(circle_at_center,_var(--tw-gradient-stops)) from-[#E30613]/5 via-transparent to-transparent opacity-40" />
              
              <svg 
                viewBox="0 0 500 280" 
                className="w-full max-w-[460px] h-auto drop-shadow-md relative z-10"
              >
                {/* Standard Zone base ellipse (North Stand) */}
                <path 
                  d="M 120 220 Q 250 255 380 220" 
                  fill="none" 
                  stroke={selectedStand === 'North' ? '#f59e0b' : '#E2E8F0'} 
                  strokeWidth={selectedStand === 'North' ? '18' : '10'} 
                  strokeLinecap="round"
                  className="cursor-pointer transition-all duration-300 hover:stroke-amber-400"
                  onClick={() => handleStandClick('North')}
                />
                <text x="250" y="262" textAnchor="middle" fill="#f59e0b" className="text-[9px] font-black font-sans uppercase tracking-widest select-none">
                  NORTH STAND
                </text>

                {/* VIP Zone (Top arc) */}
                <path 
                  d="M 150 68 Q 250 35 350 68" 
                  fill="none" 
                  stroke={selectedStand === 'VIP' ? '#f43f5e' : '#fda4af'} 
                  strokeWidth={selectedStand === 'VIP' ? '20' : '12'} 
                  strokeLinecap="round"
                  className="cursor-pointer transition-all duration-300 hover:stroke-rose-500"
                  onClick={() => handleStandClick('VIP')}
                />
                <text x="250" y="28" textAnchor="middle" fill="#f43f5e" className="text-[9px] font-black font-sans uppercase tracking-widest select-none">
                  VIP SUITES
                </text>

                {/* Premium Zone Left arc (East Stand) */}
                <path 
                  d="M 95 105 Q 70 140 95 175" 
                  fill="none" 
                  stroke={selectedStand === 'East' ? '#10b981' : '#6ee7b7'} 
                  strokeWidth={selectedStand === 'East' ? '20' : '12'} 
                  strokeLinecap="round"
                  className="cursor-pointer transition-all duration-300 hover:stroke-emerald-500"
                  onClick={() => handleStandClick('East')}
                />
                <text x="50" y="144" textAnchor="middle" fill="#10b981" className="text-[9px] font-black font-sans uppercase tracking-widest select-none">
                  EAST (PREM)
                </text>

                {/* Premium Zone Right arc (West Stand) */}
                <path 
                  d="M 405 105 Q 430 140 405 175" 
                  fill="none" 
                  stroke={selectedStand === 'West' ? '#3b82f6' : '#93c5fd'} 
                  strokeWidth={selectedStand === 'West' ? '20' : '12'} 
                  strokeLinecap="round"
                  className="cursor-pointer transition-all duration-300 hover:stroke-blue-500"
                  onClick={() => handleStandClick('West')}
                />
                <text x="450" y="144" textAnchor="middle" fill="#3b82f6" className="text-[9px] font-black font-sans uppercase tracking-widest select-none">
                  WEST (PREM)
                </text>

                {/* Family Zone Bottom arc (South Stand) */}
                <path 
                  d="M 120 200 A 155 85 0 0 0 380 200" 
                  fill="none" 
                  stroke={selectedStand === 'South' ? '#8b5cf6' : '#c4b5fd'} 
                  strokeWidth={selectedStand === 'South' ? '18' : '10'} 
                  strokeLinecap="round"
                  className="cursor-pointer transition-all duration-300 hover:stroke-violet-500"
                  onClick={() => handleStandClick('South')}
                />
                <text x="250" y="185" textAnchor="middle" fill="#8b5cf6" className="text-[9px] font-black font-sans uppercase tracking-widest select-none">
                  SOUTH (FAMILY)
                </text>

                {/* Center Grass pitch field */}
                <rect x="155" y="90" width="190" height="95" rx="5" fill="#2E7D32" stroke="white" strokeWidth="2" />
                <line x1="250" y1="90" x2="250" y2="185" stroke="white" strokeWidth="1.5" />
                <circle cx="250" cy="138" r="20" fill="none" stroke="white" strokeWidth="1.5" />
                <circle cx="250" cy="138" r="1.5" fill="white" />
              </svg>
            </div>

            {/* STAND CARD SELECTIONS */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {STANDS_INFO.map((stand) => (
                <button 
                  key={stand.id}
                  onClick={() => handleStandClick(stand.id)}
                  className={`p-3 rounded-2xl border text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs flex flex-col justify-between min-h-[90px] cursor-pointer ${
                    selectedStand === stand.id 
                      ? 'border-[#E30613] bg-[#E30613]/5 ring-1 ring-[#E30613] shadow-sm' 
                      : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: stand.color }} />
                    <span className="text-[10px] font-extrabold text-slate-800 dark:text-slate-100 truncate">{stand.id} Stand</span>
                  </div>
                  <div>
                    <span className="text-2xs text-slate-400 font-bold block leading-none mb-1">PRICE RATE</span>
                    <span className="text-sm font-black text-slate-900 dark:text-white leading-none">CHF {stand.price}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* ADVANCED SEATING SUITE (AI Tips, Views, Amenities, Compare Matrix) */}
          <SeatBookingEnhancements 
            selectedStand={selectedStand}
            onSelectStand={handleStandClick}
          />

          {/* STEP 2: CHOOSE SPECIFIC SEATS FROM GRID */}
          <div className="bg-white/60 dark:bg-slate-950/40 backdrop-blur-md rounded-3xl border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="space-y-0.5">
                <span className="text-xs font-black uppercase tracking-widest text-slate-400">
                  2. SELECT EXACT SEATS (OPTIONAL)
                </span>
                <p className="text-2xs text-slate-400">Selected: <strong className="text-slate-700 dark:text-slate-200 font-bold">{selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None (System will auto-assign)'}</strong></p>
              </div>

              {/* SEAT AVAILABILITY INDICATOR WIDGET */}
              <div className="flex flex-wrap gap-4 text-[10px] font-black tracking-wide">
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700" />
                  <span className="text-slate-500 uppercase">AVAILABLE ({counts.available})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-slate-500" />
                  <span className="text-slate-500 uppercase">TAKEN ({counts.booked})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-red-500/20 border border-red-500/40" />
                  <span className="text-slate-500 uppercase">BLOCKED ({counts.blocked})</span>
                </div>
              </div>
            </div>

            {/* SEATS GRID CONTAINER */}
            <div className="overflow-x-auto py-2 scrollbar-thin">
              <div className="min-w-[500px] space-y-3">
                <div className="w-full text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800/60 pb-1">
                  PITCH FIELD AREA DIRECTION ↑
                </div>

                {['A', 'B', 'C', 'D', 'E', 'F'].map((rowLetter) => (
                  <div key={rowLetter} className="flex items-center gap-4">
                    <span className="text-slate-400 dark:text-slate-500 font-black text-xs w-6 text-center select-none">
                      {rowLetter}
                    </span>

                    <div className="flex items-center justify-between flex-1 gap-1 bg-slate-500/5 dark:bg-slate-900/10 p-1.5 rounded-xl border border-slate-100 dark:border-slate-850">
                      {Array.from({ length: 15 }, (_, i) => i + 1).map((seatNum) => {
                        const seatId = `${rowLetter}-${seatNum}`;
                        
                        const rowIndex = rowLetter.charCodeAt(0) - 64;
                        const matchingSeat = seats && seats.find(item => 
                          item.section === selectedStand && 
                          item.row === rowIndex && 
                          item.number === seatNum
                        );

                        let status = getSeatStatus(rowLetter, seatNum, selectedStand);
                        if (matchingSeat) {
                          if (matchingSeat.status === 'Blocked') status = 'Blocked';
                          else if (matchingSeat.status === 'Booked') status = 'Booked';
                        }

                        const isSelected = selectedSeats.includes(seatId);

                        let circleClass = 'bg-slate-200 dark:bg-slate-800 hover:scale-110 cursor-pointer border border-slate-300 dark:border-slate-700';
                        if (status === 'Booked') {
                          circleClass = 'bg-slate-500 cursor-not-allowed opacity-80';
                        } else if (status === 'Blocked') {
                          circleClass = 'bg-red-500/20 border border-red-500/40 cursor-not-allowed opacity-70';
                        }
                        if (isSelected) {
                          circleClass = 'bg-[#E30613] scale-110 border-white ring-2 ring-[#E30613]/50';
                        }

                        return (
                          <div
                            key={seatNum}
                            onClick={() => handleSeatClick(rowLetter, seatNum)}
                            className={`w-6 h-6 rounded-full transition-all duration-150 flex items-center justify-center text-[8px] font-extrabold ${circleClass}`}
                            title={`Row ${rowLetter} - Seat ${seatNum} (${status})`}
                          >
                            {isSelected ? '✓' : status === 'Blocked' ? '×' : seatNum}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-2xs text-slate-400 font-semibold text-center select-none pt-2">
              ⚽ Row A is closest to the field line sight • Max 6 tickets per checkout
            </p>
          </div>

        </div>

        {/* RIGHT COLUMN: Advanced Booking & Ticket Calculations */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white/60 dark:bg-slate-950/40 backdrop-blur-md rounded-3xl border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-lg space-y-5 sticky top-24">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">
                ADVANCED CHECKOUT
              </h3>
              <span className="text-[10px] bg-red-500/15 text-red-600 dark:text-red-400 font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider">
                Swiss Secured
              </span>
            </div>

            {/* STAND SELECTION DROPDOWN */}
            <div className="space-y-1.5 text-left">
              <label htmlFor="stadium-section-dropdown" className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">
                Stadium Section / Stand
              </label>
              <div className="relative">
                <select
                  id="stadium-section-dropdown"
                  value={selectedStand}
                  onChange={(e) => handleStandClick(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-black rounded-xl px-3.5 py-3 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-red-500 cursor-pointer appearance-none shadow-xs"
                >
                  {STANDS_INFO.map(s => (
                    <option key={s.id} value={s.id}>{s.label} • CHF {s.price}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-slate-400">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Stand Header description */}
            <div className="bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: currentStandObj.color }} />
                <h4 className="text-xs font-black uppercase text-slate-800 dark:text-slate-100 truncate">
                  {currentStandObj.label}
                </h4>
              </div>
              <p className="text-[11px] text-slate-500 leading-normal">{currentStandObj.desc}</p>
              <div className="text-[10px] text-amber-500 font-bold uppercase tracking-wider bg-amber-500/5 px-2.5 py-1 rounded-lg border border-amber-500/10 w-fit">
                {currentStandObj.rating}
              </div>
            </div>

            {/* MULTI-TIER QUANTITY SELECTORS */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                  Ticket Categories
                </label>
                <span className="text-[9px] text-slate-400 font-extrabold">{ticketQuantity}/6 Passes</span>
              </div>
              
              <div className="space-y-2.5 bg-slate-50 dark:bg-slate-900/20 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl p-3">
                {/* Adult */}
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <div className="text-left">
                    <span className="font-black text-slate-800 dark:text-slate-100 block">Adult Spectator</span>
                    <span className="text-[10px] text-slate-400 font-mono">Full Price (CHF {currentStandObj.price})</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => adjustTicketTypeQty('adult', -1)}
                      disabled={adultQty <= 0 || ticketQuantity <= 1}
                      className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 disabled:opacity-40 cursor-pointer select-none"
                    >
                      -
                    </button>
                    <span className="w-5 text-center font-black font-mono text-slate-800 dark:text-white">{adultQty}</span>
                    <button
                      type="button"
                      onClick={() => adjustTicketTypeQty('adult', 1)}
                      disabled={ticketQuantity >= 6}
                      className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 disabled:opacity-40 cursor-pointer select-none"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Child (50% discount) */}
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800/50 pt-2">
                  <div className="text-left">
                    <span className="font-black text-slate-800 dark:text-slate-100 block">Child Pass (U-16)</span>
                    <span className="text-[10px] text-slate-400 font-mono">50% Off (CHF {Math.round(currentStandObj.price * 0.5)})</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => adjustTicketTypeQty('child', -1)}
                      disabled={childQty <= 0}
                      className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 disabled:opacity-40 cursor-pointer select-none"
                    >
                      -
                    </button>
                    <span className="w-5 text-center font-black font-mono text-slate-800 dark:text-white">{childQty}</span>
                    <button
                      type="button"
                      onClick={() => adjustTicketTypeQty('child', 1)}
                      disabled={ticketQuantity >= 6}
                      className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 disabled:opacity-40 cursor-pointer select-none"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Senior (25% discount) */}
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800/50 pt-2">
                  <div className="text-left">
                    <span className="font-black text-slate-800 dark:text-slate-100 block">Senior Spectator</span>
                    <span className="text-[10px] text-slate-400 font-mono">25% Off (CHF {Math.round(currentStandObj.price * 0.75)})</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => adjustTicketTypeQty('senior', -1)}
                      disabled={seniorQty <= 0}
                      className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 disabled:opacity-40 cursor-pointer select-none"
                    >
                      -
                    </button>
                    <span className="w-5 text-center font-black font-mono text-slate-800 dark:text-white">{seniorQty}</span>
                    <button
                      type="button"
                      onClick={() => adjustTicketTypeQty('senior', 1)}
                      disabled={ticketQuantity >= 6}
                      className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 disabled:opacity-40 cursor-pointer select-none"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* VIP LOUNGE UPGRADE OPTIONS */}
            <div className="space-y-1.5 text-left bg-rose-500/5 border border-rose-500/15 p-3 rounded-2xl">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={vipUpgrade}
                  onChange={(e) => setVipUpgrade(e.target.checked)}
                  className="w-4 h-4 rounded text-red-600 focus:ring-red-500 border-slate-300 cursor-pointer"
                />
                <div className="flex-1 text-left">
                  <span className="text-xs font-black text-slate-800 dark:text-white block uppercase tracking-wider flex items-center gap-1">
                    👑 Premium VIP Lounge
                  </span>
                  <p className="text-[10px] text-slate-400 leading-tight">Access to executive sky lounge, open catering, & highback comfort (+CHF 150/pass)</p>
                </div>
              </label>
            </div>

            {/* COUPON CODE FIELD */}
            <div className="space-y-1.5 text-left">
              <label htmlFor="promo-code-input" className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">
                Promo Coupon Code
              </label>
              <div className="flex gap-2">
                <input
                  id="promo-code-input"
                  type="text"
                  placeholder="e.g. FIFA26"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-bold rounded-xl focus:outline-none uppercase text-slate-800 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-4 py-2 bg-slate-950 dark:bg-slate-800 hover:bg-slate-800 text-white rounded-xl text-2xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {promoError && <p className="text-[10px] text-red-500 font-bold text-left">{promoError}</p>}
              {appliedPromoName && <p className="text-[10px] text-emerald-500 font-black text-left">✓ {appliedPromoName} Active!</p>}
              <div className="flex gap-1.5 text-[9px] text-slate-400 font-semibold pt-0.5">
                <span>Try:</span>
                <button type="button" onClick={() => { setPromoCode('FIFA26'); }} className="underline hover:text-red-500">FIFA26</button>
                <span>·</span>
                <button type="button" onClick={() => { setPromoCode('SWISSVIP'); }} className="underline hover:text-red-500">SWISSVIP</button>
                <span>·</span>
                <button type="button" onClick={() => { setPromoCode('HACKUP'); }} className="underline hover:text-red-500">HACKUP</button>
              </div>
            </div>

            {/* BILLING CALCULATION BREAKDOWN */}
            <div className="space-y-2 border-t border-b border-slate-150 dark:border-slate-800/80 py-3.5 font-bold text-[11px] text-slate-500 dark:text-slate-400">
              <div className="flex justify-between font-extrabold text-slate-400 text-[9px] uppercase tracking-wider pb-1">
                <span>Breakdown</span>
                <span>Amount</span>
              </div>
              {adultQty > 0 && (
                <div className="flex justify-between font-medium">
                  <span>Adult Tickets ({adultQty} × CHF {currentStandObj.price}):</span>
                  <span className="text-slate-850 dark:text-slate-100">CHF {adultCost}</span>
                </div>
              )}
              {childQty > 0 && (
                <div className="flex justify-between font-medium">
                  <span>Child Passes ({childQty} × CHF {Math.round(currentStandObj.price * 0.5)}):</span>
                  <span className="text-slate-850 dark:text-slate-100">CHF {childCost}</span>
                </div>
              )}
              {seniorQty > 0 && (
                <div className="flex justify-between font-medium">
                  <span>Senior Tickets ({seniorQty} × CHF {Math.round(currentStandObj.price * 0.75)}):</span>
                  <span className="text-slate-850 dark:text-slate-100">CHF {seniorCost}</span>
                </div>
              )}
              {vipUpgrade && (
                <div className="flex justify-between font-medium text-rose-500">
                  <span>👑 VIP Lounge Upgrade ({ticketQuantity} × CHF 150):</span>
                  <span>+CHF {vipUpgradeCost}</span>
                </div>
              )}
              {appliedDiscount > 0 && (
                <div className="flex justify-between font-black text-emerald-500">
                  <span>Discount ({Math.round(appliedDiscount * 100)}%):</span>
                  <span>-CHF {discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between font-medium">
                <span>Local Swiss GST (18% tax):</span>
                <span className="text-slate-850 dark:text-slate-100">CHF {gstCost}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>Administrative Booking Fee:</span>
                <span className="text-slate-850 dark:text-slate-100">CHF {bookingFee}</span>
              </div>
              <div className="flex justify-between text-sm border-t border-dashed border-slate-200 dark:border-slate-800/80 pt-2.5 font-black">
                <span className="text-slate-900 dark:text-white text-[10px] uppercase tracking-wider">GRAND TOTAL</span>
                <span className="text-[#E30613] text-base">CHF {grandTotal}</span>
              </div>
            </div>

            {/* SEATS PREVIEW LINE */}
            <div className="text-[10px] text-slate-400 font-bold text-left bg-slate-50 dark:bg-slate-900/30 p-2.5 rounded-xl border border-slate-200/40 dark:border-slate-800/40 flex justify-between items-center">
              <span>Seats:</span>
              <span className="text-slate-700 dark:text-slate-100 font-black tracking-tight">
                {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'Best System Assigned'}
              </span>
            </div>

            {/* Check out button with loading animation trigger */}
            <button
              onClick={() => setIsCheckoutOpen(true)}
              className="w-full py-4 bg-[#E30613] hover:bg-[#c90510] text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg transition-all duration-300 hover:scale-102 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 animate-pulse text-yellow-300" />
              <span>Book tickets now</span>
            </button>
          </div>
        </div>

      </div>

      {/* BOOKING HISTORY STORAGE */}
      {bookingHistory.length > 0 && (
        <div className="bg-white/60 dark:bg-slate-950/40 backdrop-blur-md rounded-[32px] p-6 md:p-8 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <History className="w-5 h-5 text-[#E30613]" />
            <h3 className="text-lg font-black uppercase text-slate-900 dark:text-white">Your Booking History</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookingHistory.map((book, idx) => (
              <div 
                key={idx}
                className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-150 dark:border-slate-850 shadow-xs space-y-3.5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-black rounded-lg px-2 py-0.5 uppercase">
                      {book.zoneLabel}
                    </span>
                    <span className="text-[9px] text-slate-400 font-mono">{book.createdAt.split(',')[0]}</span>
                  </div>
                  <p className="text-xs font-black text-slate-800 dark:text-slate-100">Seats: {book.seatCodes.join(', ')}</p>
                  <p className="text-[10px] text-amber-500 font-mono tracking-tight font-extrabold">{book.ticketCode}</p>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between">
                  <div>
                    <span className="text-[9px] text-slate-400 block leading-none">PAID</span>
                    <span className="text-xs font-extrabold text-slate-950 dark:text-white">CHF {book.totalCost}</span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDownloadTicket(book)}
                      className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                      title="Download Ticket"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setRecentBooking(book);
                        setShowBookingSuccess(true);
                      }}
                      className="px-3 py-1.5 bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-3xs uppercase font-black rounded-xl hover:scale-105 transition"
                    >
                      View Ticket
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECURE PAYMENT LOADING OVERLAY */}
      {isBookingLoading && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-150 flex flex-col items-center justify-center p-4">
          <div className="text-center space-y-4">
            <RefreshCw className="w-12 h-12 text-[#E30613] animate-spin mx-auto" />
            <h3 className="text-lg font-black uppercase text-white">Processing Secure Payment</h3>
            <p className="text-xs text-slate-300 max-w-xs leading-relaxed mx-auto">Connecting to SwissArena gate security nodes to lock in seating and generate digital World Cup entry codes...</p>
          </div>
        </div>
      )}

      {/* CHECKOUT POPUP DIALOG */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[32px] p-6 md:p-8 max-w-md w-full shadow-2xl space-y-6 animate-fade-in text-left">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-lg font-black uppercase text-slate-900 dark:text-white">SECURE CHECKOUT</h3>
              <button 
                onClick={() => setIsCheckoutOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold p-1 select-none"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-150 dark:border-slate-850 space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <p className="font-extrabold text-slate-800 dark:text-slate-100 uppercase text-[9px] tracking-widest">ORDER SUMMARY</p>
              <div className="flex justify-between">
                <span>Stand Section:</span>
                <span className="font-black text-slate-900 dark:text-white">{currentStandObj.label}</span>
              </div>
              <div className="flex justify-between">
                <span>Quantity:</span>
                <span className="font-black text-slate-900 dark:text-white">{ticketQuantity} Spectator Pass{ticketQuantity > 1 ? 'es' : ''}</span>
              </div>
              <div className="space-y-1 pl-3 border-l-2 border-red-500/30 text-[11px] text-slate-500">
                {adultQty > 0 && (
                  <div className="flex justify-between">
                    <span>• Adult Tickets:</span>
                    <span>{adultQty} × CHF {currentStandObj.price}</span>
                  </div>
                )}
                {childQty > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>• Child Passes (50%):</span>
                    <span>{childQty} × CHF {Math.round(currentStandObj.price * 0.5)}</span>
                  </div>
                )}
                {seniorQty > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>• Senior Tickets (25%):</span>
                    <span>{seniorQty} × CHF {Math.round(currentStandObj.price * 0.75)}</span>
                  </div>
                )}
                {vipUpgrade && (
                  <div className="flex justify-between text-rose-500">
                    <span>• Premium VIP Upgrade:</span>
                    <span>+{ticketQuantity} × CHF 150</span>
                  </div>
                )}
                {appliedDiscount > 0 && (
                  <div className="flex justify-between text-emerald-500 font-extrabold">
                    <span>• Promo Code Applied:</span>
                    <span>-{Math.round(appliedDiscount * 100)}%</span>
                  </div>
                )}
              </div>
              <div className="flex justify-between">
                <span>Seats Assigned:</span>
                <span className="font-black text-slate-900 dark:text-white">{selectedSeats.length > 0 ? selectedSeats.join(', ') : 'Best Available (Auto)'}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2 mt-2 text-sm font-black">
                <span>Total Bill:</span>
                <span className="text-[#E30613]">CHF {grandTotal}</span>
              </div>
            </div>

            <form onSubmit={handleBookSubmit} className="space-y-4">
              <div>
                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-1">Fan Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2.5 pl-10 pr-3 text-xs rounded-xl focus:outline-none focus:border-[#E30613] text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-1">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +41 79 123 45 67"
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2.5 pl-10 pr-3 text-xs rounded-xl focus:outline-none focus:border-[#E30613] text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. john@example.com"
                    className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2.5 pl-10 pr-3 text-xs rounded-xl focus:outline-none focus:border-[#E30613] text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#E30613] hover:bg-[#c20510] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition cursor-pointer mt-2"
              >
                AUTHORIZE SECURE PAYMENT
              </button>
            </form>
          </div>
        </div>
      )}

      {/* BEAUTIFUL CONFIRMATION POPUP WITH QR CODE */}
      {showBookingSuccess && recentBooking && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[32px] p-6 md:p-8 max-w-md w-full shadow-2xl space-y-5 animate-fade-in text-center relative overflow-hidden">
            {/* Swiss theme accents */}
            <div className="absolute top-0 inset-x-0 h-2 bg-[#E30613]" />

            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500 text-emerald-500">
              <CheckCircle className="w-8 h-8" />
            </div>
            
            <div className="space-y-1">
              <h3 className="text-xl font-black uppercase text-slate-900 dark:text-white tracking-tight">Booking Confirmed!</h3>
              <p className="text-xs text-slate-400">SwissArena entry codes and seat configurations are live.</p>
            </div>

            {/* Generated QR Code */}
            <div className="py-2">
              <QRComponent code={recentBooking.ticketCode} />
              <p className="text-[10px] text-slate-400 font-mono mt-1.5 uppercase tracking-wider">Gate ID: {recentBooking.ticketCode.slice(-6)}</p>
            </div>
            
            {/* Ticket details */}
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-2xl p-4 text-left font-mono text-2xs space-y-2">
              <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5">
                <span className="text-slate-400">MATCH VENUE:</span>
                <span className="text-slate-800 dark:text-slate-100 font-extrabold">SwissArena, Zurich</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">STAND ZONE:</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-black">{recentBooking.zoneLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">SEATS ASSIGNED:</span>
                <span className="text-slate-800 dark:text-slate-100 font-extrabold">{recentBooking.seatCodes.join(', ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">TICKET ID:</span>
                <span className="text-amber-500 font-bold">{recentBooking.ticketCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">PASSENGER:</span>
                <span className="text-slate-800 dark:text-slate-100 font-extrabold">{recentBooking.name}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-1.5">
                <span className="text-slate-400">TOTAL CHARGED:</span>
                <span className="text-slate-900 dark:text-white font-black">CHF {recentBooking.totalCost}</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-2.5 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleDownloadTicket(recentBooking)}
                  className="py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-2xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download SVG</span>
                </button>
                <button
                  onClick={() => setShowBookingSuccess(false)}
                  className="py-3 bg-slate-950 dark:bg-white text-white dark:text-slate-950 rounded-xl font-black text-2xs uppercase tracking-wider transition hover:opacity-90 cursor-pointer"
                >
                  Done
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`https://swissarena.worldcup2026.com/pass/${recentBooking.ticketCode}`);
                    triggerToast('Souvenir digital pass URL copied to clipboard! 📋');
                  }}
                  className="py-2.5 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl font-black text-[10px] uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>🔗 Copy Share URL</span>
                </button>
                <button
                  onClick={() => {
                    triggerToast(`Digital Swiss pass dispatched to ${recentBooking.email}! ✉️`);
                  }}
                  className="py-2.5 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl font-black text-[10px] uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>✉️ Email Ticket</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Status Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-6 right-6 z-50 bg-slate-900/95 dark:bg-white/95 text-white dark:text-slate-950 px-5 py-3 rounded-2xl shadow-xl font-semibold text-xs border border-white/10 flex items-center gap-2"
          >
            <Sparkle className="w-4 h-4 text-amber-500 fill-current animate-pulse" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
