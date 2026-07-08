import React, { useState, useEffect, useRef } from 'react';
import { Seat, FoodOrder, EmergencyTicket, ParkingArea, FeedbackItem, RegisteredUser } from '../types';
import {
  ShieldAlert,
  BarChart3,
  Key,
  Terminal,
  Wifi,
  Users,
  DollarSign,
  Layers,
  Plus,
  Check,
  Play,
  RefreshCw,
  Send,
  AlertTriangle,
  Search,
  Bell,
  Menu,
  X,
  CheckCircle,
  Clock,
  Thermometer,
  MapPin,
  Coffee,
  Pizza,
  ClipboardList,
  TrendingUp,
  HelpCircle,
  Eye,
  Settings as SettingsIcon,
  AlertCircle,
  ShoppingBag,
  ArrowUpRight,
  ArrowDownRight,
  Wind,
  ShieldCheck,
  Sparkles,
  Info
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface AdminConsoleProps {
  seats: Seat[];
  onSeatsUpdate: (updatedSeats: Seat[]) => void;
  foodOrders: FoodOrder[];
  onUpdateOrderStatus: (orderId: string, status: FoodOrder['status']) => void;
  emergencies: EmergencyTicket[];
  onUpdateEmergencyStatus: (ticketId: string, status: EmergencyTicket['status'], staff: string) => void;
  parkingAreas: ParkingArea[];
  feedbackList: FeedbackItem[];
  users: RegisteredUser[];
  onUsersUpdate: (updatedUsers: RegisteredUser[]) => void;
  matchState?: {
    kickoffTimer: string;
    attendance: number;
    gatesOpen: boolean;
    bookingsPaused: boolean;
    emergencyMode: boolean;
    announcementText: string;
    announcementsList: { id: string; text: string; time: string }[];
  };
  onMatchStateUpdate?: (updated: any) => void;
  checkInRecords?: any[];
  onCheckInRecordsUpdate?: (records: any[]) => void;
  resetHistory?: any[];
}

export default function AdminConsole({
  seats,
  onSeatsUpdate,
  foodOrders,
  onUpdateOrderStatus,
  emergencies,
  onUpdateEmergencyStatus,
  parkingAreas,
  feedbackList,
  users,
  onUsersUpdate,
  matchState: matchStateProp,
  onMatchStateUpdate,
  checkInRecords: checkInRecordsProp,
  onCheckInRecordsUpdate,
  resetHistory = []
}: AdminConsoleProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Tab controls - redone to include all premium pages
  const [activeTab, setActiveTab] = useState<'Home' | 'MatchControl' | 'Seats' | 'Food' | 'Deliveries' | 'Crowd' | 'VisitorFlow' | 'DigitalTwin' | 'Emergency' | 'Users' | 'Settings'>('Home');

  const handleAdminOverride = (ticketId: string, newStatus: 'Pending' | 'CheckedIn' | 'CheckedOut') => {
    if (!onCheckInRecordsUpdate || !checkInRecordsProp) return;
    
    const recordExists = checkInRecordsProp.some(r => r.ticketId === ticketId);
    let updatedList = [...checkInRecordsProp];
    
    if (!recordExists) {
      const defaults = [
        { fullName: 'Reto Gasser', ticketId: 'FIFA-SA-E3-9842', checkedIn: true, checkedOut: false, gateUsed: 'Gate East Terminal', seatInfo: 'East Stand Row 3 Seat 12', entryTime: '18:15 PM', exitTime: '' },
        { fullName: 'Claudia Alpin', ticketId: 'FIFA-SA-W1-4821', checkedIn: true, checkedOut: true, gateUsed: 'Gate West Concourse', seatInfo: 'West Stand Row 1 Seat 4', entryTime: '18:10 PM', exitTime: '22:30 PM' },
        { fullName: 'Marcus Vance', ticketId: 'FIFA-SA-V2-1029', checkedIn: true, checkedOut: false, gateUsed: 'VIP Gate West', seatInfo: 'VIP Stand Row 2 Seat 3', entryTime: '18:22 PM', exitTime: '' },
        { fullName: 'Keisuke Tanaka', ticketId: 'FIFA-SA-N4-2819', checkedIn: false, checkedOut: false, gateUsed: '', seatInfo: 'North Stand Row 4 Seat 5', entryTime: '', exitTime: '' },
        { fullName: 'Gabriel Barbosa', ticketId: 'FIFA-SA-S2-8102', checkedIn: true, checkedOut: true, gateUsed: 'Gate South Corridor 4', seatInfo: 'South Stand Row 2 Seat 1', entryTime: '18:05 PM', exitTime: '22:35 PM' },
        { fullName: 'Sarah Jenkins', ticketId: 'FIFA-SA-V1-8819', checkedIn: true, checkedOut: false, gateUsed: 'VIP Gate West', seatInfo: 'VIP Stand Row 1 Seat 12', entryTime: '18:18 PM', exitTime: '' }
      ];
      const foundDefault = defaults.find(d => d.ticketId === ticketId) || {
        fullName: 'Spectator ' + ticketId,
        ticketId: ticketId,
        checkedIn: false,
        checkedOut: false,
        gateUsed: 'Gate East Terminal',
        seatInfo: 'East Stand Row 3 Seat 12',
        entryTime: '',
        exitTime: ''
      };
      updatedList.push(foundDefault);
    }

    const nextRecords = updatedList.map(r => {
      if (r.ticketId === ticketId) {
        if (newStatus === 'Pending') {
          return { ...r, checkedIn: false, checkedOut: false, entryTime: '', exitTime: '', gateUsed: '' };
        } else if (newStatus === 'CheckedIn') {
          return { ...r, checkedIn: true, checkedOut: false, entryTime: r.entryTime || '18:15 PM', exitTime: '', gateUsed: r.gateUsed || 'Gate East Terminal' };
        } else {
          return { ...r, checkedIn: true, checkedOut: true, entryTime: r.entryTime || '18:15 PM', exitTime: '22:30 PM', gateUsed: r.gateUsed || 'Gate East Terminal' };
        }
      }
      return r;
    });
    
    onCheckInRecordsUpdate(nextRecords);
    alert(`ADMIN OVERRIDE SUCCESSFUL: Ticket [${ticketId}] has been forced to status [${newStatus}].`);
  };

  // User management states
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState<'All' | 'Active' | 'Suspended' | 'Inactive'>('All');
  const [editingUser, setEditingUser] = useState<RegisteredUser | null>(null);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    country: '',
    status: 'Active' as 'Active' | 'Suspended' | 'Inactive',
  });

  const handleAddUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.fullName || !newUserForm.email) return;
    const addedUser: RegisteredUser = {
      id: 'USR' + Math.floor(Math.random() * 90000 + 10000),
      fullName: newUserForm.fullName,
      email: newUserForm.email,
      mobile: newUserForm.mobile || 'N/A',
      country: newUserForm.country || 'Switzerland',
      status: newUserForm.status,
      registrationDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      loginCount: 1,
    };
    onUsersUpdate([...users, addedUser]);
    setShowAddUserModal(false);
    setNewUserForm({ fullName: '', email: '', mobile: '', country: '', status: 'Active' });
  };

  const handleEditUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    const updated = users.map(u => u.id === editingUser.id ? editingUser : u);
    onUsersUpdate(updated);
    setEditingUser(null);
  };

  const handleDeleteUser = (userId: string) => {
    if (confirm('Are you sure you want to delete this user? This will erase their active credentials and account references.')) {
      const updated = users.filter(u => u.id !== userId);
      onUsersUpdate(updated);
    }
  };

  const handleToggleUserStatus = (userId: string) => {
    const updated = users.map(u => {
      if (u.id === userId) {
        const nextStatus = (u.status === 'Active' ? 'Suspended' : 'Active') as 'Active' | 'Suspended' | 'Inactive';
        return { ...u, status: nextStatus };
      }
      return u;
    });
    onUsersUpdate(updated);
  };

  const handleExportUsers = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(users, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "swiss_arena_users_export.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Dynamic Accent Theme State
  const [accentColor, setAccentColor] = useState<'green' | 'red' | 'blue'>(() => {
    return (localStorage.getItem('adminAccentColor') as any) || 'green';
  });

  const changeAccentColor = (color: 'green' | 'red' | 'blue') => {
    setAccentColor(color);
    localStorage.setItem('adminAccentColor', color);
  };

  const getThemeClass = (type: 'bg' | 'text' | 'border' | 'focusBorder' | 'lightBg' | 'lightText' | 'lightBorder' | 'shadow' | 'hoverBg' | 'ring' | 'fill' | 'accentLine') => {
    switch (accentColor) {
      case 'red':
        switch (type) {
          case 'bg': return 'bg-[#E30613]';
          case 'text': return 'text-[#E30613]';
          case 'border': return 'border-[#E30613]';
          case 'focusBorder': return 'focus:border-[#E30613]';
          case 'lightBg': return 'bg-red-50';
          case 'lightText': return 'text-red-600';
          case 'lightBorder': return 'border-red-100';
          case 'shadow': return 'shadow-red-500/25';
          case 'hoverBg': return 'hover:bg-red-600';
          case 'ring': return 'focus:ring-red-500';
          case 'fill': return '#E30613';
          case 'accentLine': return 'stroke-[#E30613]';
        }
        break;
      case 'blue':
        switch (type) {
          case 'bg': return 'bg-[#2563EB]';
          case 'text': return 'text-[#2563EB]';
          case 'border': return 'border-[#2563EB]';
          case 'focusBorder': return 'focus:border-[#2563EB]';
          case 'lightBg': return 'bg-blue-50';
          case 'lightText': return 'text-blue-600';
          case 'lightBorder': return 'border-blue-100';
          case 'shadow': return 'shadow-blue-500/25';
          case 'hoverBg': return 'hover:bg-blue-600';
          case 'ring': return 'focus:ring-blue-500';
          case 'fill': return '#2563EB';
          case 'accentLine': return 'stroke-[#2563EB]';
        }
        break;
      case 'green':
      default:
        switch (type) {
          case 'bg': return 'bg-[#16A34A]';
          case 'text': return 'text-[#16A34A]';
          case 'border': return 'border-[#16A34A]';
          case 'focusBorder': return 'focus:border-[#16A34A]';
          case 'lightBg': return 'bg-[#DCFCE7]';
          case 'lightText': return 'text-[#16A34A]';
          case 'lightBorder': return 'border-[#DCFCE7]';
          case 'shadow': return 'shadow-[#16A34A]/25';
          case 'hoverBg': return 'hover:bg-[#22C55E]';
          case 'ring': return 'focus:ring-[#16A34A]';
          case 'fill': return '#16A34A';
          case 'accentLine': return 'stroke-[#16A34A]';
        }
    }
    return '';
  };

  // Digital Twin Simulation State
  const [isSimulatingTwin, setIsSimulatingTwin] = useState(false);
  const [simulationProgress, setSimulationProgress] = useState(0);
  const [simulationLogs, setSimulationLogs] = useState<string[]>([]);

  // Courier Dispatch Form State
  const [newRunnerName, setNewRunnerName] = useState('');
  const [newRunnerSeat, setNewRunnerSeat] = useState('');
  const [newRunnerSnack, setNewRunnerSnack] = useState('Gladiator Burger');

  // Search & Global Command State
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  
  // Notification center
  const [showNotifications, setShowNotifications] = useState(false);

  // Match Control state
  const [localMatchState, setLocalMatchState] = useState({
    kickoffTimer: '45:00',
    attendance: 42000,
    gatesOpen: true,
    bookingsPaused: false,
    emergencyMode: false,
    announcementText: '',
    announcementsList: [
      { id: '1', text: 'All visitors please check in tickets at S-Bahn Turnstiles', time: '08:15 AM' },
      { id: '2', text: 'F&B stalls in East Wing are now fully stocked', time: '08:22 AM' }
    ] as { id: string; text: string; time: string }[]
  });

  const matchState = matchStateProp || localMatchState;
  const setMatchState = (updateVal: any) => {
    if (onMatchStateUpdate) {
      if (typeof updateVal === 'function') {
        onMatchStateUpdate(updateVal(matchState));
      } else {
        onMatchStateUpdate(updateVal);
      }
    } else {
      if (typeof updateVal === 'function') {
        setLocalMatchState(updateVal);
      } else {
        setLocalMatchState(updateVal);
      }
    }
  };

  // Seat management state
  const [selectedSection, setSelectedSection] = useState<'All' | 'North' | 'South' | 'East' | 'West' | 'VIP'>('All');
  const [priceModifier, setPriceModifier] = useState<number>(0);
  const [heatmapSelection, setHeatmapSelection] = useState<'VIP' | 'North' | 'South' | 'East' | 'West'>('VIP');

  // Digital Twin simulated state
  const [weatherPreset, setWeatherPreset] = useState<'Sunny' | 'Heavy Rain' | 'Storm'>('Sunny');
  const [metroFrequency, setMetroFrequency] = useState<'Standard' | 'Doubled'>('Standard');

  // Food Inventory State
  const [foodInventory, setFoodInventory] = useState([
    { id: 'burger', name: 'Gladiator Burger', category: 'Burgers', quantity: 180, sales: 340, prediction: 'High (420 needed)' },
    { id: 'pizza', name: 'Margherita Pizza Slice', category: 'Pizza', quantity: 95, sales: 480, prediction: 'Extreme (600 needed)' },
    { id: 'coffee', name: 'Express Alpine Coffee', category: 'Drinks', quantity: 210, sales: 190, prediction: 'Moderate (250 needed)' },
    { id: 'drinks', name: 'Swiss Glacial Soda', category: 'Drinks', quantity: 450, sales: 620, prediction: 'Extreme (700 needed)' }
  ]);

  // AI Command Center
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswers, setAiAnswers] = useState<Array<{ q: string; a: string; time: string }>>([
    {
      q: 'How many burgers should we prepare?',
      a: 'Based on dynamic crowd density metrics at SwissArena East Stand, F&B operations should prepare 85 additional Gladiator Burgers. Current prep-rates are falling 12% behind demand expectations.',
      time: '08:05 AM'
    }
  ]);
  const [isAiTyping, setIsAiTyping] = useState(false);

  // Live Food Delivery Map Simulator - active delivery runners moving around
  const [runners, setRunners] = useState([
    { id: 'Runner #1', name: 'Marc G.', task: 'Gladiator Burger to Seat B-4', progress: 12, direction: 1, route: 'Kitchen -> Sec East -> B-4' },
    { id: 'Runner #2', name: 'Elena K.', task: 'Alpine Coffee to VIP-12', progress: 48, direction: 1, route: 'Kitchen -> VIP Lounge -> VIP-12' },
    { id: 'Runner #3', name: 'Sven O.', task: 'Margherita Slice to Sec South', progress: 85, direction: 1, route: 'Kitchen -> Sec South -> S-9' }
  ]);

  // Handle Runner Movement Animation
  useEffect(() => {
    const timer = setInterval(() => {
      setRunners(prev =>
        prev.map(r => {
          let nextProgress = r.progress + (Math.random() * 8 + 3) * r.direction;
          let nextDirection = r.direction;
          if (nextProgress >= 100) {
            nextProgress = 100;
            nextDirection = -1; // turnaround
          } else if (nextProgress <= 0) {
            nextProgress = 0;
            nextDirection = 1; // head out again
          }
          return { ...r, progress: Math.round(nextProgress), direction: nextDirection };
        })
      );
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  // Run dynamic simulation for digital twin stress-testing
  const runTwinSimulation = () => {
    setIsSimulatingTwin(true);
    setSimulationProgress(0);
    setSimulationLogs(["Initializing stress test vectors...", "Checking S-Bahn grid relays..."]);

    const interval = setInterval(() => {
      setSimulationProgress((prev) => {
        const next = prev + 10;
        if (next >= 100) {
          clearInterval(interval);
          setIsSimulatingTwin(false);
          setSimulationLogs((logs) => [
            ...logs,
            `✓ Ingested Atmospheric: ${weatherPreset} sensor metrics`,
            `✓ Ingested Transit: S-Bahn frequency configured as [${metroFrequency}]`,
            "✓ Stress testing completed. Structural safety index is 100% compliant.",
            "✓ DIGITAL TWIN SIMULATION COMPLETED SUCCESSFULLY!"
          ]);
          return 100;
        }
        
        // Append logs
        if (next === 20) {
          setSimulationLogs(l => [...l, `Ingesting real-time weather sensors... Preset: [${weatherPreset}]`]);
        } else if (next === 40) {
          setSimulationLogs(l => [...l, "Polling concrete foundation dynamic stress joints at Sector North..."]);
        } else if (next === 60) {
          setSimulationLogs(l => [...l, `Assessing pedestrian exit corridors matching transit [${metroFrequency}]...`]);
        } else if (next === 80) {
          setSimulationLogs(l => [...l, "Validating 3D holographic rendering layers & security protocols..."]);
        }

        return next;
      });
    }, 350);
  };

  // Dispatch runner courier helper
  const handleDispatchRunner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRunnerName.trim() || !newRunnerSeat.trim()) {
      alert('Please enter courier name and target seat!');
      return;
    }
    const newR = {
      id: `Runner #${runners.length + 1}`,
      name: newRunnerName,
      task: `${newRunnerSnack} to Seat ${newRunnerSeat}`,
      progress: 0,
      direction: 1,
      route: `Kitchen -> Concourse -> ${newRunnerSeat}`
    };
    setRunners(prev => [...prev, newR]);
    setNewRunnerName('');
    setNewRunnerSeat('');
    alert(`Courier dispatched! ${newRunnerName} is delivering ${newRunnerSnack} to Seat ${newRunnerSeat}.`);
  };

  // Check login on load
  useEffect(() => {
    const saved = localStorage.getItem('adminSession');
    if (saved) {
      const session = JSON.parse(saved);
      if (session.loggedIn && session.username === 'adhil@123') {
        setIsLoggedIn(true);
      }
    }
  }, []);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'adhil@123' && password === 'hassanadil@1234') {
      const session = { username, role: 'super_admin', loggedIn: true };
      localStorage.setItem('adminSession', JSON.stringify(session));
      setIsLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('Invalid Administrator credentials. Please verify and retry.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminSession');
    setIsLoggedIn(false);
  };

  // Bulk Seat Updates
  const handleBulkUpdatePrice = () => {
    const updated = seats.map(s => {
      if (selectedSection === 'All' || s.section === selectedSection) {
        return { ...s, price: Math.max(10, s.price + Number(priceModifier)) };
      }
      return s;
    });
    onSeatsUpdate(updated);
    setPriceModifier(0);
    alert(`Successfully applied CHF ${priceModifier} bulk pricing adjustment to ${selectedSection} stand seats!`);
  };

  const handleBulkBlockSection = (block: boolean) => {
    const updated = seats.map(s => {
      if (selectedSection === 'All' || s.section === selectedSection) {
        return { ...s, status: block ? ('Blocked' as const) : ('Available' as const) };
      }
      return s;
    });
    onSeatsUpdate(updated);
    alert(`Successfully ${block ? 'Blocked' : 'Opened/Unblocked'} all seats in ${selectedSection} Stand!`);
  };

  // Total stadium statistics calculations
  const totalRevenue = foodOrders.reduce((acc, ord) => acc + ord.totalPrice, 0) +
    seats.filter(s => s.status === 'Booked').reduce((acc, s) => acc + s.price, 0);

  const occupiedSeatsCount = seats.filter(s => s.status === 'Booked').length;

  // Ask AI command handler
  const handleAiAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;

    const currentQ = aiQuestion;
    setAiQuestion('');
    setIsAiTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: currentQ,
          history: aiAnswers.slice(0, 3).reverse().map(ans => [
            { role: 'user', text: ans.q },
            { role: 'model', text: ans.a }
          ]).flat()
        })
      });

      if (!response.ok) {
        throw new Error('API server returned status: ' + response.status);
      }

      const data = await response.json();
      if (data && data.message) {
        setAiAnswers(prev => [
          { q: currentQ, a: data.message, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
          ...prev
        ]);
      } else {
        throw new Error('Malformed JSON payload');
      }
    } catch (err) {
      console.warn("AI Console Fetch Error, running fallback model:", err);
      // Fallback model
      let answer = '';
      const qLower = currentQ.toLowerCase();

      if (qLower.includes('burger') || qLower.includes('food') || qLower.includes('inventory')) {
        answer = 'Our predictive model forecasts a 34% surge in beverage & snacks demand during half-time. Strongly suggest queuing 120 Gladiator Burgers in pre-assembly at East Stand and boosting Glacial Soda stocks.';
      } else if (qLower.includes('attendance') || qLower.includes('visitor') || qLower.includes('crowd')) {
        answer = `Current dynamic sensor gates confirm ${matchState.attendance} active fans seated. Model predicts an ultimate egress of 95% capacity. Metro Line S-2 transit intervals should remain doubled to prevent exit lobby clustering.`;
      } else if (qLower.includes('emergency') || qLower.includes('alert') || qLower.includes('threat')) {
        const activeAlertsCount = emergencies.filter(e => e.status !== 'Resolved').length;
        answer = activeAlertsCount > 0 
          ? `There are currently ${activeAlertsCount} unresolved dispatch alerts. Priority is high for Section West medical alert. All security dispatch teams are equipped and in direct position.` 
          : 'All systems green. Sensors indicate steady crowd sentiment (88% positive indices), normal atmospheric temperature (18°C), and no structural anomalies logged.';
      } else {
        answer = `SwissArena operations metrics indicate excellent telemetry. Match-day parameters for Switzerland vs Italy are functioning within normal bounds. Is there a specific gate, concession inventory, or parking coordinate you would like to audit?`;
      }

      setAiAnswers(prev => [{ q: currentQ, a: answer, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }, ...prev]);
    } finally {
      setIsAiTyping(false);
    }
  };

  // Search filter options
  const searchSuggestions = [
    { text: 'Concessions Inventory status', category: 'Inventory' },
    { text: 'VIP Stand seats lookup', category: 'Seating' },
    { text: 'Open S-Bahn Gate 3 transit status', category: 'Operations' },
    { text: 'Medical dispatch in South stand', category: 'Emergency' },
    { text: 'Adhil Hassan profile', category: 'Admin' }
  ];

  // Filtered lists for simple demo table searches
  const filteredOrders = foodOrders.filter(o => 
    o.customerName.toLowerCase().includes(globalSearchQuery.toLowerCase()) ||
    o.section.toLowerCase().includes(globalSearchQuery.toLowerCase()) ||
    o.id.toLowerCase().includes(globalSearchQuery.toLowerCase())
  );

  const notificationsList = [
    { id: '1', title: 'New Seat Booking', text: 'Section VIP Row A Seat 3 purchased by amaldev@gmail.com', type: 'success', time: '1m ago' },
    { id: '2', title: 'Concession Alert', text: 'Margherita Pizza stock has reached warning levels (95 left)', type: 'warning', time: '5m ago' },
    { id: '3', title: 'Medical Ticket Dispatched', text: 'Operations Officer Alpha arrived at Row C, Seat 8', type: 'info', time: '12m ago' },
    { id: '4', title: 'Transit Frequency Boosted', text: 'AI automated order: S-Bahn S12 route frequency doubled', type: 'success', time: '18m ago' }
  ];

  // Interactive Heatmap details calculated dynamically from the live seats state
  const getSectionStats = (sectionName: 'North' | 'South' | 'East' | 'West' | 'VIP') => {
    const sectionSeats = seats.filter(s => s.section === sectionName);
    const totalCount = sectionSeats.length;
    
    if (totalCount === 0) {
      // Fallback fallback default stats
      const defaults = {
        VIP: { occupancy: 100, price: 480, status: 'Full', count: 180, color: 'bg-red-500 text-red-700 border-red-200' },
        North: { occupancy: 95, price: 55, status: 'Peak Crowd', count: 12000, color: 'bg-amber-500 text-amber-700 border-amber-200' },
        South: { occupancy: 78, price: 75, status: 'Normal Flow', count: 9800, color: 'bg-emerald-500 text-emerald-700 border-emerald-200' },
        East: { occupancy: 94, price: 220, status: 'High Density', count: 10500, color: 'bg-amber-500 text-amber-700 border-amber-200' },
        West: { occupancy: 88, price: 220, status: 'Steady Flow', count: 9500, color: 'bg-emerald-500 text-emerald-700 border-emerald-200' }
      };
      return defaults[sectionName];
    }

    const bookedCount = sectionSeats.filter(s => s.status === 'Booked' || s.status === 'Reserved').length;
    const blockedCount = sectionSeats.filter(s => s.status === 'Blocked').length;
    const isBlocked = blockedCount === totalCount;
    
    // Base occupancy from actual seat booking ratios, adjusted to realistic crowd magnitudes
    let occupancy = 0;
    if (!isBlocked) {
      const activeCount = totalCount - blockedCount;
      const baseRatio = activeCount > 0 ? (bookedCount / activeCount) : 0;
      occupancy = Math.round(15 + baseRatio * 85); // shift to match-day active density magnitudes
    }

    const priceList = sectionSeats.map(s => s.price);
    const avgPrice = priceList.length > 0 ? Math.round(priceList.reduce((a, b) => a + b, 0) / priceList.length) : 55;

    let status = 'Normal Flow';
    let color = 'bg-emerald-500 text-emerald-700 border-emerald-200';

    if (isBlocked) {
      status = 'CLOSED / BLOCKED';
      color = 'bg-slate-500 text-slate-700 border-slate-300';
    } else if (occupancy >= 95) {
      status = 'Peak Crowd';
      color = 'bg-red-500 text-red-700 border-red-200';
    } else if (occupancy >= 90) {
      status = 'High Density';
      color = 'bg-amber-500 text-amber-700 border-amber-200';
    } else if (occupancy >= 80) {
      status = 'Steady Flow';
      color = 'bg-emerald-500 text-[#16A34A] border-emerald-200';
    } else {
      status = 'Stable Flow';
      color = 'bg-emerald-500 text-[#16A34A] border-emerald-200';
    }

    // Multiply by standard stadium seating capacities
    const sectionCapacities = { VIP: 180, North: 12000, South: 9800, East: 10500, West: 9500 };
    const maxCapacity = sectionCapacities[sectionName];
    const estimatedCount = Math.round((occupancy / 100) * maxCapacity);

    return {
      occupancy: isBlocked ? 0 : Math.min(100, Math.max(0, occupancy)),
      price: avgPrice,
      status,
      count: isBlocked ? 0 : estimatedCount,
      color
    };
  };

  const heatmapData = {
    VIP: getSectionStats('VIP'),
    North: getSectionStats('North'),
    South: getSectionStats('South'),
    East: getSectionStats('East'),
    West: getSectionStats('West')
  };

  const getTwinColors = () => {
    if (weatherPreset === 'Storm') {
      return {
        grid: 'rgba(239, 68, 68, 0.08)',
        border: 'border-red-500/50',
        innerBorder: 'border-red-500/30',
        innerBg: 'bg-red-500/10',
        text: 'text-red-500',
        badgeBg: 'bg-red-500/20 border-red-500/40',
        badgeText: 'text-red-400'
      };
    } else if (weatherPreset === 'Heavy Rain') {
      return {
        grid: 'rgba(14, 165, 233, 0.08)',
        border: 'border-sky-500/50',
        innerBorder: 'border-sky-500/30',
        innerBg: 'bg-sky-500/10',
        text: 'text-sky-500',
        badgeBg: 'bg-sky-500/20 border-sky-500/40',
        badgeText: 'text-sky-400'
      };
    } else {
      return {
        grid: 'rgba(22, 163, 74, 0.08)',
        border: 'border-[#16A34A]/50',
        innerBorder: 'border-[#16A34A]/40',
        innerBg: 'bg-[#16A34A]/10',
        text: 'text-[#16A34A]',
        badgeBg: 'bg-[#16A34A]/20 border-[#16A34A]/40',
        badgeText: 'text-white'
      };
    }
  };
  const twinColors = getTwinColors();

  // Standard Mock Sparkline Data
  const sparklineData = [20, 28, 25, 45, 38, 55, 62];

  // Pre-configured Recharts analytical datasets
  const crowdTimelineData = [
    { time: '18:00', ingress: 2500, concourse: 1200 },
    { time: '18:30', ingress: 8500, concourse: 3200 },
    { time: '19:00', ingress: 18400, concourse: 7400 },
    { time: '19:30', ingress: 34000, concourse: 12100 },
    { time: '20:00', ingress: 41200, concourse: 8400 },
    { time: '20:30', ingress: 42000, concourse: 1500 }
  ];

  const salesTrendData = [
    { item: 'Burgers', sales: 340, stock: 180 },
    { item: 'Pizza Slices', sales: 480, stock: 95 },
    { item: 'Coffee', sales: 190, stock: 210 },
    { item: 'Swiss Soda', sales: 620, stock: 450 }
  ];

  const demographicsData = [
    { name: 'Local Fans', value: 24500, color: '#16A34A' },
    { name: 'Foreign Spectators', value: 14000, color: '#3B82F6' },
    { name: 'VIP/Corporate', value: 3500, color: '#FBBF24' }
  ];

  // Restock handler
  const handleRestock = (id: string) => {
    setFoodInventory(prev => 
      prev.map(item => item.id === id ? { ...item, quantity: item.quantity + 100 } : item)
    );
    alert(`Ordered emergency F&B replenishment (+100 items) for ${id.toUpperCase()}`);
  };

  // Public Announcement Dispatcher
  const handleDispatchAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchState.announcementText.trim()) return;
    setMatchState(prev => ({
      ...prev,
      announcementText: '',
      announcementsList: [
        { id: String(Date.now()), text: prev.announcementText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
        ...prev.announcementsList
      ]
    }));
    alert('Broadcast Announcement successfully queued and beamed to SwissArena Stadium screens!');
  };

  // Login screen renders if not authorized
  if (!isLoggedIn) {
    return (
      <div id="admin-login-screen" className="flex items-center justify-center min-h-[calc(100vh-220px)] p-4 sm:p-6 bg-[#F8FAFC] dark:bg-[#0B0F19] transition-colors duration-300">
        <div className="bg-white dark:bg-[#111827] rounded-3xl p-6 sm:p-8 md:p-10 max-w-lg w-full space-y-6 sm:space-y-8 shadow-[0_12px_40px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.4)] border border-[#E5E7EB] dark:border-slate-800/80 animate-fade-in">
          
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#DCFCE7] dark:bg-[#14532D]/30 border border-[#DCFCE7]/20 dark:border-[#22C55E]/20 text-[#16A34A] dark:text-[#4ADE80] text-2xs font-extrabold uppercase tracking-wider rounded-full">
              🇨🇭 Official FIFA Smart Arena OS
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-[#111827] dark:text-white tracking-tight uppercase">STADIUM OPERATIONS</h3>
            <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#9CA3AF]">Sign in using dynamic operational key credentials to configure SwissArena Zurich.</p>
          </div>
 
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div className="space-y-2 text-left">
              <label htmlFor="admin-username-input" className="text-2xs font-bold text-[#111827] dark:text-slate-300 uppercase tracking-wider block">Security ID (Username)</label>
              <input
                id="admin-username-input"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. adhil@123"
                className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 px-4 py-3.5 text-xs rounded-2xl focus:outline-none focus:ring-1 focus:ring-[#16A34A] text-[#111827] dark:text-white font-medium"
              />
            </div>
 
            <div className="space-y-2 text-left">
              <label htmlFor="admin-password-input" className="text-2xs font-bold text-[#111827] dark:text-slate-300 uppercase tracking-wider block">Admin Token Key (Password)</label>
              <input
                id="admin-password-input"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 px-4 py-3.5 text-xs rounded-2xl focus:outline-none focus:ring-1 focus:ring-[#16A34A] text-[#111827] dark:text-white font-medium"
              />
            </div>
 
            {loginError && (
              <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl text-red-600 dark:text-red-400 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}
 
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                id="admin-login-submit-btn"
                type="submit"
                className="w-full py-4 bg-[#16A34A] hover:bg-[#22C55E] text-white font-bold text-xs uppercase tracking-widest rounded-2xl transition-all duration-300 shadow-[0_8px_20px_rgba(22,163,74,0.25)] hover:shadow-[0_12px_24px_rgba(34,197,94,0.35)] cursor-pointer"
              >
                Authorize Secure
              </button>
              <button
                type="button"
                onClick={() => {
                  setUsername('adhil@123');
                  setPassword('hassanadil@1234');
                }}
                className="w-full py-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-extrabold text-xs uppercase tracking-widest rounded-2xl transition-all duration-300 border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                Auto-fill Demo
              </button>
            </div>
          </form>
 
          {/* CREDENTIALS WATERMARK */}
          <div className="bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 p-4 rounded-2xl space-y-2">
            <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400 uppercase tracking-wider block text-left">📋 Operational Credentials</span>
            <div className="text-xs font-mono text-[#6B7280] dark:text-[#9CA3AF] space-y-1">
              <div className="flex justify-between"><span>Username:</span> <strong className="text-[#111827] dark:text-slate-200 font-extrabold select-all">adhil@123</strong></div>
              <div className="flex justify-between"><span>Password:</span> <strong className="text-[#111827] dark:text-slate-200 font-extrabold select-all">hassanadil@1234</strong></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // CORE REDESIGNED LAYOUT
  return (
    <div id="admin-dashboard-layout" className="flex flex-col gap-6 text-[#111827] dark:text-white bg-[#F8FAFC] dark:bg-[#0B0F19] min-h-[calc(100vh-160px)] p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[32px] lg:rounded-[40px] border border-[#E5E7EB] dark:border-slate-800/80 animate-fade-in font-sans transition-colors duration-300">
      
      {/* 1. TOP PREMIUM NAVBAR - Apple Glass-like feel */}
      <header className="sticky top-0 z-30 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 md:px-8 md:py-4 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border border-[#E5E7EB] dark:border-slate-800 rounded-2xl md:rounded-[30px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
        
        {/* Brand logo & Swiss Flag icon */}
        <div className="flex items-center justify-between md:justify-start gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#16A34A] flex items-center justify-center text-white font-extrabold text-2xl shadow-md shadow-[#16A34A]/25 select-none animate-pulse">
              +
            </div>
            <div className="flex flex-col text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-sm sm:text-base font-black tracking-tight text-[#111827] dark:text-white">SWISSARENA AI</span>
                <span className="px-2 py-0.5 bg-[#DCFCE7] dark:bg-[#14532D]/40 text-[#16A34A] dark:text-[#4ADE80] font-extrabold text-[8px] uppercase tracking-widest rounded-md">
                  LIVE OPS
                </span>
              </div>
              <p className="text-[9px] text-[#6B7280] dark:text-slate-450 font-bold uppercase tracking-widest">Zurich Operations Command</p>
            </div>
          </div>

          {/* Quick Active Connection Indicator on small viewports */}
          <div className="flex md:hidden items-center gap-1.5 px-2 py-1 bg-[#DCFCE7] dark:bg-[#14532D]/30 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] dark:bg-[#4ADE80] animate-ping" />
            <span className="text-[8px] font-extrabold text-[#16A34A] dark:text-[#4ADE80] tracking-wider uppercase font-mono">LIVE</span>
          </div>
        </div>

        {/* Global search with dropdown suggestions */}
        <div className="relative flex-1 max-w-md mx-0 md:mx-6">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#6B7280] dark:text-slate-400" />
          <input
            type="text"
            placeholder="Search bookings, concessions inventory..."
            value={globalSearchQuery}
            onFocus={() => setShowSearchSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSearchSuggestions(false), 200)}
            onChange={(e) => setGlobalSearchQuery(e.target.value)}
            className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 py-2.5 pl-11 pr-4 text-xs rounded-2xl focus:outline-none focus:border-[#16A34A] focus:bg-white text-[#111827] dark:text-white transition-all font-medium"
          />
          
          {/* Global search dropdown */}
          {showSearchSuggestions && (
            <div className="absolute top-12 left-0 right-0 bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-40 p-2 animate-fade-in">
              <div className="p-2 text-3xs font-extrabold text-[#6B7280] dark:text-slate-400 uppercase tracking-wider">AI Operations Shortcuts</div>
              {searchSuggestions.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setGlobalSearchQuery(item.text);
                    if (item.category === 'Emergency') setActiveTab('Emergency');
                    if (item.category === 'Seating') setActiveTab('Seats');
                    if (item.category === 'Inventory') setActiveTab('Food');
                  }}
                  className="w-full flex items-center justify-between p-2 hover:bg-[#DCFCE7] dark:hover:bg-slate-800/80 rounded-xl text-left text-xs transition duration-150 cursor-pointer text-[#111827] dark:text-white"
                >
                  <span className="font-semibold">{item.text}</span>
                  <span className="text-3xs bg-[#F8FAFC] dark:bg-[#0B0F19] text-[#6B7280] dark:text-slate-450 px-2 py-0.5 rounded-lg border border-[#E5E7EB] dark:border-slate-800 font-bold uppercase">
                    {item.category}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right side utilities: notifications, theme display, profile */}
        <div className="flex items-center justify-between md:justify-end gap-3 md:gap-4">
          
          {/* Simulated API connection health */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-[#DCFCE7] dark:bg-[#14532D]/30 border border-[#DCFCE7]/20 dark:border-[#22C55E]/20 text-[#16A34A] dark:text-[#4ADE80] rounded-full">
            <span className="w-2 h-2 rounded-full bg-[#16A34A] dark:bg-[#4ADE80] animate-ping" />
            <span className="text-[10px] font-extrabold text-[#16A34A] dark:text-[#4ADE80] tracking-wider uppercase font-mono">LIVE CONNECTED</span>
          </div>

          {/* Notification center */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2.5 bg-[#F8FAFC] dark:bg-[#0B0F19] hover:bg-[#DCFCE7] dark:hover:bg-slate-800/80 border border-[#E5E7EB] dark:border-slate-800 rounded-full text-[#111827] dark:text-white transition relative cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#16A34A] dark:bg-[#4ADE80] rounded-full border-2 border-white dark:border-slate-950 animate-bounce" />
            </button>

            {/* Notification Dropdown list */}
            {showNotifications && (
              <div className="absolute right-0 mt-3 bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-3xl shadow-xl w-80 overflow-hidden z-50 p-4 animate-fade-in">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] dark:border-slate-800 pb-3 mb-3">
                  <span className="text-xs font-black text-[#111827] dark:text-white uppercase">Notification Logs</span>
                  <span className="text-3xs bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full font-bold">4 NEW</span>
                </div>
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {notificationsList.map((notif) => (
                    <div key={notif.id} className="p-2.5 bg-[#F8FAFC] dark:bg-[#0B0F19] hover:bg-[#DCFCE7]/40 dark:hover:bg-slate-800/40 rounded-xl border border-[#E5E7EB]/50 dark:border-slate-800/40 space-y-1 transition text-xs">
                      <div className="flex justify-between font-bold text-[#111827] dark:text-white">
                        <span>{notif.title}</span>
                        <span className="text-3xs text-[#6B7280] dark:text-slate-450 font-normal">{notif.time}</span>
                      </div>
                      <p className="text-[#6B7280] dark:text-slate-400 text-3xs">{notif.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Admin Profile */}
          <div className="flex items-center gap-2 sm:gap-3 pl-3 border-l border-[#E5E7EB] dark:border-slate-800">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#16A34A]/10 border border-[#16A34A] flex items-center justify-center font-black text-xs text-[#16A34A]">
              AH
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold text-[#111827] dark:text-white leading-none">Adhil Hassan</span>
              <span className="text-[9px] text-[#6B7280] dark:text-slate-400 font-bold uppercase mt-0.5">Super Admin</span>
            </div>
          </div>

          {/* Disconnect button */}
          <button
            onClick={handleLogout}
            className="p-2 sm:p-2.5 bg-red-50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-900/40 border border-red-100 dark:border-red-900/40 text-red-600 dark:text-red-400 rounded-full transition cursor-pointer flex-shrink-0"
            title="Securely Sign Out"
          >
            <X className="w-4 h-4" />
          </button>

        </div>
      </header>

      {/* 2. BODY CONTENT - Sidebar + Main Viewport */}
      <div className="flex flex-col lg:flex-row gap-8 flex-1 h-full">
        
        {/* LEFT SIDEBAR - Rounded 30px, Shadow, Width 300px */}
        <aside className="w-full lg:w-[300px] bg-white dark:bg-[#111827] rounded-2xl lg:rounded-[30px] border border-[#E5E7EB] dark:border-slate-800/80 shadow-[0_10px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.4)] p-4 lg:p-6 shrink-0 flex flex-col justify-between">
          <div className="space-y-4 lg:space-y-6">
            <div className="hidden lg:block p-3 bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 rounded-2xl text-center space-y-1 select-none">
              <span className="text-[9px] text-[#6B7280] dark:text-slate-400 font-bold uppercase tracking-widest block">Active Session Status</span>
              <div className="flex items-center justify-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${getThemeClass('bg')} animate-pulse`} />
                <span className="text-xs font-bold text-[#111827] dark:text-white">Secure Admin Console</span>
              </div>
            </div>

            {/* Sidebar items - Horizontally scrollable on mobile, vertically listed on desktop */}
            <nav className="flex flex-row overflow-x-auto lg:flex-col gap-1.5 pb-2 lg:pb-0 no-scrollbar snap-x scroll-smooth">
              {[
                { id: 'Home', label: 'Dashboard Control', icon: BarChart3, desc: 'Overview, counts & charts' },
                { id: 'MatchControl', label: 'Match Operations', icon: Terminal, desc: 'Gates, alerts & announcements' },
                { id: 'Seats', label: 'Seating Dynamic Pricing', icon: Layers, desc: 'Stands pricing & heatmap' },
                { id: 'Food', label: 'Concessions & Food', icon: Pizza, desc: 'Concession queue & stock' },
                { id: 'Deliveries', label: 'Live Delivery Map', icon: MapPin, desc: 'Realtime runner paths' },
                { id: 'Crowd', label: 'Crowd Analytics', icon: TrendingUp, desc: 'Ingress & demographics' },
                { id: 'VisitorFlow', label: 'Visitor Access Flow', icon: Users, desc: 'Check-In & Check-Out stats' },
                { id: 'DigitalTwin', label: 'Digital Twin Twin', icon: RefreshCw, desc: '3D blueprint stress test' },
                { id: 'Emergency', label: 'Emergency Center', icon: ShieldAlert, desc: 'First aid dispatch & evac' },
                { id: 'Users', label: 'User Management', icon: Users, desc: 'View, edit & moderate users' },
                { id: 'Settings', label: 'Control Settings', icon: SettingsIcon, desc: 'Accents, language & API keys' },
              ].map((tab) => {
                const IconComp = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    id={`admin-tab-btn-${tab.id}`}
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-3 lg:gap-4 p-[10px] lg:p-[14px] rounded-[14px] lg:rounded-[18px] transition-all duration-300 text-left select-none group cursor-pointer shrink-0 snap-center ${
                      isActive
                        ? `${getThemeClass('bg')} text-white shadow-md ${getThemeClass('shadow')} scale-[1.02]`
                        : `bg-transparent text-[#111827] dark:text-slate-300 hover:${getThemeClass('lightBg')} dark:hover:bg-slate-800 hover:text-[#111827] dark:hover:text-white lg:hover:translate-x-[5px]`
                    }`}
                  >
                    <IconComp className={`w-4 h-4 lg:w-5 lg:h-5 shrink-0 transition-transform duration-300 group-hover:scale-110 ${
                      isActive ? 'text-white' : `text-[#6B7280] dark:text-slate-450 group-hover:${getThemeClass('text')}`
                    }`} />
                    <div className="flex flex-col leading-none text-left">
                      <span className="text-[11px] lg:text-xs font-bold font-sans whitespace-nowrap">{tab.label}</span>
                      <span className={`hidden lg:inline text-[9px] mt-0.5 font-medium ${isActive ? 'text-white/80' : 'text-[#6B7280] dark:text-slate-450'}`}>
                        {tab.desc}
                      </span>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden lg:block pt-6 border-t border-[#E5E7EB] dark:border-slate-800 mt-6 text-center select-none">
            <span className="text-[10px] text-[#6B7280] dark:text-slate-400 font-bold font-mono uppercase tracking-widest block">SwissArena OS v2.4</span>
            <p className="text-[9px] text-[#6B7280]/60 dark:text-slate-450 font-semibold mt-0.5">FIFA Premium Partner System</p>
          </div>
        </aside>

        {/* MAIN VIEW AREA - Bright white, airy, clean cards */}
        <main className="flex-1 space-y-6">
          
          {/* TAB 1: DASHBOARD HOME OVERVIEW */}
          {activeTab === 'Home' && (
            <div className="space-y-8 animate-fade-in">
              
              {/* HEADING TITLE */}
              <div>
                <h2 className="text-2xl font-black text-[#111827] dark:text-white tracking-tight uppercase">STADIUM COMMAND CENTER</h2>
                <p className="text-sm text-[#6B7280] dark:text-slate-450">Live match-day metrics and active concession transactions for Zurich SwissArena.</p>
              </div>

              {/* STAT CARDS - Height 150px, rounded 28px, custom shadow, hover translate-y-2 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Gross Stadium Revenue',
                    value: `CHF ${(totalRevenue + 12500).toLocaleString()}`,
                    change: '+14.2% from forecast',
                    isPositive: true,
                    icon: DollarSign,
                    color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40'
                  },
                  {
                    title: 'Live Attendance Ingress',
                    value: `${matchState.attendance.toLocaleString()} fans`,
                    change: '95% capacity occupancy',
                    isPositive: true,
                    icon: Users,
                    color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900/40'
                  },
                  {
                    title: 'Concessions Orders Queue',
                    value: `${foodOrders.length} dispatches`,
                    change: 'Average ETA: 7.2 minutes',
                    isPositive: true,
                    icon: ShoppingBag,
                    color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/40'
                  },
                  {
                    title: 'S-Bahn Parking Capacity',
                    value: '148 spots open',
                    change: '92% lots filled total',
                    isPositive: false,
                    icon: Wifi,
                    color: 'text-orange-600 bg-orange-50 dark:bg-orange-950/20 border-orange-100 dark:border-orange-900/40'
                  },
                  {
                    title: 'Safety Emergency Dispatches',
                    value: `${emergencies.filter(e => e.status !== 'Resolved').length} active tickets`,
                    change: 'Average dispatch rate: 2.4m',
                    isPositive: true,
                    icon: ShieldAlert,
                    color: 'text-red-600 bg-red-50 dark:bg-red-950/20 border-red-100 dark:border-red-900/40'
                  },
                  {
                    title: 'Real-Time Fan Occupancy',
                    value: '95.2% Capacity',
                    change: '+2% higher than Group stage',
                    isPositive: true,
                    icon: TrendingUp,
                    color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/40'
                  }
                ].map((c, idx) => {
                  const IconComponent = c.icon;
                  return (
                    <div
                      key={idx}
                      className="h-[150px] bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] hover:-translate-y-2 hover:shadow-[0_15px_35px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_15px_35px_rgba(0,0,0,0.4)] transition-all duration-300 flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between">
                        <div className="text-left">
                          <span className="text-3xs font-extrabold text-[#6B7280] dark:text-slate-400 uppercase tracking-wider block">
                            {c.title}
                          </span>
                          <span className="text-2xl font-black text-[#111827] dark:text-white block mt-1 tracking-tight">
                            {c.value}
                          </span>
                        </div>
                        <div className={`p-3 rounded-2xl border ${c.color} flex-shrink-0`}>
                          <IconComponent className="w-5 h-5" />
                        </div>
                      </div>

                      {/* Sparkline mini-visual & percentage text */}
                      <div className="flex items-center justify-between text-2xs pt-1">
                        <span className={`font-bold flex items-center gap-1 ${c.isPositive ? 'text-[#16A34A] dark:text-[#4ADE80]' : 'text-red-600 dark:text-red-400'}`}>
                          {c.isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                          {c.change}
                        </span>
                        
                        {/* Custom SVG inline sparkline graph */}
                        <svg className="w-16 h-6 shrink-0" viewBox="0 0 100 30">
                          <path
                            d={`M 0 ${sparklineData[0]} Q 20 ${sparklineData[1]}, 40 ${sparklineData[2]} T 80 ${sparklineData[5]} L 100 ${sparklineData[6]}`}
                            fill="none"
                            stroke={c.isPositive ? '#16A34A' : '#DC2626'}
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* LIVE STADIUM STATE COMPACT GRID */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Stadium Card & Circular Occupancy Indicators */}
                <div className="lg:col-span-8 bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
                  <div className="flex items-center justify-between border-b border-[#E5E7EB] dark:border-slate-800 pb-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
                      <h4 className="text-sm font-black text-[#111827] dark:text-white uppercase tracking-wider">LIVE STADIUM STATUS</h4>
                    </div>
                    
                    <span className="px-3 py-1 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-3xs font-extrabold uppercase tracking-widest rounded-full border border-red-100 dark:border-red-900/30 select-none animate-pulse">
                      🔴 KICKOFF LIVE
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                    <div className="p-3 bg-[#F8FAFC] dark:bg-[#0B0F19] rounded-2xl border border-[#E5E7EB] dark:border-slate-800">
                      <span className="text-3xs font-bold text-[#6B7280] dark:text-slate-400 uppercase block">Stadium Capacity</span>
                      <span className="text-base font-black text-[#111827] dark:text-white block mt-1">48,000 Seats</span>
                    </div>
                    <div className="p-3 bg-[#F8FAFC] dark:bg-[#0B0F19] rounded-2xl border border-[#E5E7EB] dark:border-slate-800">
                      <span className="text-3xs font-bold text-[#6B7280] dark:text-slate-400 uppercase block">Current Attendance</span>
                      <span className="text-base font-black text-[#16A34A] dark:text-[#4ADE80] block mt-1">42,000 / 95%</span>
                    </div>
                    <div className="p-3 bg-[#F8FAFC] dark:bg-[#0B0F19] rounded-2xl border border-[#E5E7EB] dark:border-slate-800">
                      <span className="text-3xs font-bold text-[#6B7280] dark:text-slate-400 uppercase block">Outdoor Weather</span>
                      <span className="text-base font-black text-[#111827] dark:text-white block mt-1">18°C Sunny</span>
                    </div>
                    <div className="p-3 bg-[#F8FAFC] dark:bg-[#0B0F19] rounded-2xl border border-[#E5E7EB] dark:border-slate-800">
                      <span className="text-3xs font-bold text-[#6B7280] dark:text-slate-400 uppercase block">Concourse Traffic</span>
                      <span className="text-base font-black text-amber-600 dark:text-amber-400 block mt-1">Moderate</span>
                    </div>
                  </div>

                  {/* CIRCULAR CHARTS WITH GRADIENT RINGS */}
                  <div className="space-y-4 pt-2">
                    <span className="text-3xs font-extrabold text-[#6B7280] dark:text-slate-400 uppercase tracking-wider block text-left">Stand Capacity Occupancy Rings</span>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      {[
                        { name: 'North Fan Curve', percent: 95, color: '#16A34A' },
                        { name: 'East & West Stands', percent: 94, color: '#3B82F6' },
                        { name: 'VIP Deck Box', percent: 100, color: '#FBBF24' }
                      ].map((ring, index) => {
                        const radius = 35;
                        const stroke = 6;
                        const normalizedRadius = radius - stroke * 2;
                        const circumference = normalizedRadius * 2 * Math.PI;
                        const strokeDashoffset = circumference - (ring.percent / 100) * circumference;

                        return (
                          <div key={index} className="flex flex-col items-center p-4 bg-[#F8FAFC] dark:bg-[#0B0F19] rounded-2xl border border-[#E5E7EB] dark:border-slate-800">
                            <svg className="w-20 h-20" viewBox="0 0 70 70">
                              <circle
                                stroke="#E5E7EB"
                                className="stroke-slate-200 dark:stroke-slate-800"
                                fill="transparent"
                                strokeWidth={stroke}
                                r={normalizedRadius}
                                cx={radius}
                                cy={radius}
                              />
                              <circle
                                stroke={ring.color}
                                fill="transparent"
                                strokeWidth={stroke}
                                strokeDasharray={circumference + ' ' + circumference}
                                style={{ strokeDashoffset }}
                                strokeLinecap="round"
                                r={normalizedRadius}
                                cx={radius}
                                cy={radius}
                                transform="rotate(-90 35 35)"
                              />
                              <text
                                x="50%"
                                y="50%"
                                dy=".3em"
                                textAnchor="middle"
                                className="text-xs font-extrabold text-[#111827] dark:text-white font-mono"
                              >
                                {ring.percent}%
                              </text>
                            </svg>
                            <span className="text-2xs font-extrabold text-[#111827] dark:text-slate-200 uppercase tracking-wide mt-2">{ring.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* AI Recommendation insights panel & Floating command widget */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* AI Recommendations Panel */}
                  <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-4">
                    <div className="flex items-center gap-1.5 border-b border-[#E5E7EB] dark:border-slate-800 pb-3 text-[#16A34A] dark:text-[#4ADE80]">
                      <Sparkles className="w-5 h-5 shrink-0 animate-bounce" />
                      <span className="text-xs font-black uppercase tracking-wider">AI Operations Suggestor</span>
                    </div>

                    <div className="space-y-3.5 text-2xs leading-relaxed text-[#6B7280] dark:text-slate-400 text-left">
                      <div className="flex items-start gap-2 bg-[#DCFCE7]/50 dark:bg-[#14532D]/20 p-2.5 rounded-xl border border-[#16A34A]/10 dark:border-[#22C55E]/10 text-[#111827] dark:text-slate-200">
                        <span className="text-base flex-shrink-0">🚀</span>
                        <p className="font-medium"><strong className="text-[#16A34A] dark:text-[#4ADE80]">Dynamic Gate Open Advice</strong>: Open North Gate 2 & 3 immediately to accommodate 1,200 sudden arrivals arriving via Tram 11.</p>
                      </div>
                      <div className="flex items-start gap-2 bg-amber-50/50 dark:bg-amber-950/20 p-2.5 rounded-xl border border-amber-200/20 dark:border-amber-500/10 text-[#111827] dark:text-slate-200">
                        <span className="text-base flex-shrink-0">🍕</span>
                        <p className="font-medium"><strong className="text-amber-600 dark:text-amber-400">Stock Reallocation</strong>: Margherita slices are depleting 18% quicker than projected. Shift 40 slices from west to east wing.</p>
                      </div>
                      <div className="flex items-start gap-2 bg-red-50/50 dark:bg-red-950/20 p-2.5 rounded-xl border border-red-200/20 dark:border-red-500/10 text-[#111827] dark:text-slate-200">
                        <span className="text-base flex-shrink-0">🚗</span>
                        <p className="font-medium"><strong className="text-red-600 dark:text-red-400">Parking Saturation</strong>: Parking Sector A is at 98% capacity. AI auto-rerouting traffic to Sector B lot now.</p>
                      </div>
                    </div>
                  </div>

                  {/* AI Floating Command Center Interactive */}
                  <div className="bg-[#111827] text-white rounded-[28px] p-6 shadow-xl space-y-4 relative overflow-hidden">
                    <div className="absolute top-[-50px] right-[-50px] w-32 h-32 rounded-full bg-[#16A34A]/15 filter blur-3xl pointer-events-none" />
                    
                    <div className="flex items-center gap-1.5 border-b border-white/10 pb-3 text-[#16A34A]">
                      <Terminal className="w-4 h-4 shrink-0" />
                      <span className="text-xs font-black uppercase tracking-widest text-white">AI OPERATING COPILOT</span>
                    </div>

                    {/* Pre-defined shortcuts */}
                    <div className="space-y-1">
                      <span className="text-4xs text-white/40 uppercase tracking-widest font-extrabold block mb-1">Quick Ask Queries</span>
                      <div className="flex flex-wrap gap-1.5">
                        {['How many burgers should we prepare?', 'Predict second-half attendance', 'Any emergency alerts?'].map((q, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setAiQuestion(q);
                            }}
                            className="text-[9px] bg-white/5 hover:bg-white/10 border border-white/10 px-2 py-1.5 rounded-lg text-slate-300 transition text-left leading-none"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>

                    <form onSubmit={handleAiAsk} className="flex gap-2">
                      <input
                        type="text"
                        value={aiQuestion}
                        onChange={(e) => setAiQuestion(e.target.value)}
                        placeholder="Ask AI operator anything..."
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-2xs text-white focus:outline-none focus:border-[#16A34A]"
                      />
                      <button
                        type="submit"
                        className="p-2 bg-[#16A34A] hover:bg-[#22C55E] text-white rounded-xl transition cursor-pointer shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>

                    {/* AI responses list */}
                    <div className="space-y-2.5 max-h-40 overflow-y-auto pt-2 no-scrollbar">
                      {isAiTyping && (
                        <div className="flex items-center gap-2 text-2xs text-white/50 animate-pulse">
                          <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                          <span>AI is calculating live stadium flow...</span>
                        </div>
                      )}
                      
                      {aiAnswers.map((ans, idx) => (
                        <div key={idx} className="bg-white/5 border border-white/10 p-3 rounded-xl space-y-1 text-2xs">
                          <div className="flex justify-between font-extrabold text-slate-400">
                            <span>Q: {ans.q}</span>
                            <span>{ans.time}</span>
                          </div>
                          <p className="text-white font-medium">{ans.a}</p>
                        </div>
                      ))}
                    </div>

                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB 2: MATCH OPERATIONS CONTROL */}
          {activeTab === 'MatchControl' && (
            <div className="space-y-8 animate-fade-in text-left">
              <div>
                <h2 className="text-2xl font-black text-[#111827] dark:text-white tracking-tight uppercase">MATCH OPERATIONS CENTER</h2>
                <p className="text-sm text-[#6B7280] dark:text-slate-450">Dispatch live emergency broadcasts, open gate sensors, and pause bookings.</p>
              </div>

              {/* Status Row indicators */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-5 shadow-[0_4px_15px_rgba(0,0,0,0.02)]">
                  <span className="text-3xs text-[#6B7280] dark:text-slate-400 font-extrabold uppercase tracking-wider block mb-1">STADIUM METRO GATES</span>
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${matchState.gatesOpen ? 'bg-[#16A34A]' : 'bg-red-600 animate-pulse'}`} />
                    <span className="text-base font-black text-[#111827] dark:text-white">
                      {matchState.gatesOpen ? 'OPEN (ALL WINGS)' : 'LOCKED CLOSED'}
                    </span>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-5 shadow-[0_4px_15px_rgba(0,0,0,0.02)]">
                  <span className="text-3xs text-[#6B7280] dark:text-slate-400 font-extrabold uppercase tracking-wider block mb-1">TICKET RESERVATION ENGINE</span>
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${matchState.bookingsPaused ? 'bg-amber-500' : 'bg-[#16A34A]'}`} />
                    <span className="text-base font-black text-[#111827] dark:text-white">
                      {matchState.bookingsPaused ? 'SALES PAUSED' : 'ONLINE (SELLING)'}
                    </span>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-5 shadow-[0_4px_15px_rgba(0,0,0,0.02)]">
                  <span className="text-3xs text-[#6B7280] dark:text-slate-400 font-extrabold uppercase tracking-wider block mb-1">EMERGENCY STATE STATUS</span>
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${matchState.emergencyMode ? 'bg-red-600 animate-ping' : 'bg-[#6B7280]'}`} />
                    <span className="text-base font-black text-[#111827] dark:text-white">
                      {matchState.emergencyMode ? 'MASS EVACUATION ACTIVE' : 'NORMAL (ALL SYSTEMS SAFE)'}
                    </span>
                  </div>
                </div>
              </div>

              {/* ACTION TOGGLES PANEL with specifications: bg-[#16A34A] (Green), rounded-2xl, custom green shadow */}
              <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
                <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block border-b border-[#E5E7EB] dark:border-slate-800/80 pb-3">
                  STADIUM HARDWARE OVERRIDES
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    onClick={() => {
                      setMatchState(prev => ({ ...prev, gatesOpen: !prev.gatesOpen }));
                      alert(matchState.gatesOpen ? 'All electronic gates LOCKED.' : 'All electronic gates UNLOCKED successfully.');
                    }}
                    className="w-full text-center flex items-center justify-center px-4 py-4 bg-[#16A34A] hover:bg-[#22C55E] text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-[0_8px_20px_rgba(34,197,94,0.3)] hover:shadow-[0_12px_24px_rgba(34,197,94,0.4)] transition-all cursor-pointer"
                  >
                    {matchState.gatesOpen ? '🔒 Lock Gates' : '🔑 Unlock Stadium Gates'}
                  </button>

                  <button
                    onClick={() => {
                      setMatchState(prev => ({ ...prev, bookingsPaused: !prev.bookingsPaused }));
                      alert(matchState.bookingsPaused ? 'Ticket Sales RESUMED.' : 'Ticket Sales PAUSED.');
                    }}
                    className="w-full text-center flex items-center justify-center px-4 py-4 bg-[#16A34A] hover:bg-[#22C55E] text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-[0_8px_20px_rgba(34,197,94,0.3)] hover:shadow-[0_12px_24px_rgba(34,197,94,0.4)] transition-all cursor-pointer"
                  >
                    {matchState.bookingsPaused ? '▶ Resume Ticket Sales' : '⏸ Pause Ticket Sales'}
                  </button>

                  <button
                    onClick={() => {
                      setMatchState(prev => ({ ...prev, emergencyMode: !prev.emergencyMode }));
                      alert(matchState.emergencyMode ? 'Emergency mode DISMISSED.' : 'ALERT: Emergency state initialized across all SwissArena units!');
                    }}
                    className={`w-full text-center flex items-center justify-center px-4 py-4 font-extrabold text-xs uppercase tracking-wider rounded-2xl transition-all cursor-pointer shadow-md ${
                      matchState.emergencyMode 
                        ? 'bg-[#16A34A] hover:bg-[#22C55E] text-white shadow-[0_8px_20px_rgba(34,197,94,0.3)]' 
                        : 'bg-red-600 hover:bg-red-500 text-white shadow-[0_8px_20px_rgba(220,38,38,0.3)] animate-pulse'
                    }`}
                  >
                    {matchState.emergencyMode ? '🟢 Clear Evac Alarm' : '🚨 ACTIVATE EMERGENCY STATE'}
                  </button>
                </div>
              </div>

              {/* ANNOUNCEMENT BROADCASTER */}
              <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
                <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block">
                  PUBLIC BROADCAST DISPATCHER
                </span>

                <form onSubmit={handleDispatchAnnouncement} className="space-y-4">
                  <textarea
                    rows={3}
                    placeholder="Type official SwissArena warning or informational update to broadcast instantly..."
                    value={matchState.announcementText}
                    onChange={(e) => setMatchState(prev => ({ ...prev, announcementText: e.target.value }))}
                    className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 p-4 text-xs rounded-2xl focus:outline-none focus:border-[#16A34A] text-[#111827] dark:text-white font-medium"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 bg-[#16A34A] hover:bg-[#22C55E] text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-[0_8px_20px_rgba(34,197,94,0.25)] cursor-pointer"
                  >
                    Broadcast to Stadium Screens
                  </button>
                </form>

                {/* Queue log */}
                <div className="space-y-3">
                  <span className="text-3xs font-extrabold text-[#6B7280] dark:text-slate-400 uppercase tracking-wider block">Recent broadcasts log</span>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {matchState.announcementsList.map((ann) => (
                      <div key={ann.id} className="flex justify-between items-center p-3 bg-[#F8FAFC] dark:bg-[#0B0F19] rounded-xl border border-[#E5E7EB] dark:border-slate-800 text-xs">
                        <span className="font-semibold text-[#111827] dark:text-slate-200">{ann.text}</span>
                        <span className="text-3xs text-[#6B7280] dark:text-slate-400 font-mono font-bold">{ann.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: SEATING DYNAMIC PRICING & LIVE HEATMAP */}
          {activeTab === 'Seats' && (
            <div className="space-y-8 animate-fade-in text-left">
              <div>
                <h2 className="text-2xl font-black text-[#111827] dark:text-white tracking-tight uppercase">STADIUM SEATING ADMINISTRATION</h2>
                <p className="text-sm text-[#6B7280] dark:text-slate-450">Adjust dynamic seat prices based on match density, and view the interactive heatmap.</p>
              </div>

              {/* SECTIONS BULK MANAGEMENT */}
              <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
                <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block">DYNAMIC BULK MODIFIERS</span>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-1.5 text-left">
                    <label htmlFor="bulk-stand-select" className="text-2xs font-bold text-[#111827] dark:text-slate-300 uppercase">Target Sector</label>
                    <select
                      id="bulk-stand-select"
                      value={selectedSection}
                      onChange={(e) => setSelectedSection(e.target.value as any)}
                      className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 p-3 text-xs rounded-xl focus:outline-none focus:border-[#16A34A] text-[#111827] dark:text-white"
                    >
                      <option value="All">All Arena Sectors</option>
                      <option value="East">East Stand</option>
                      <option value="West">West Stand</option>
                      <option value="North">North Stand</option>
                      <option value="South">South Stand</option>
                      <option value="VIP">VIP Executive Box</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label htmlFor="bulk-price-input" className="text-2xs font-bold text-[#111827] dark:text-slate-300 uppercase">Price Offset (CHF)</label>
                    <input
                      id="bulk-price-input"
                      type="number"
                      placeholder="e.g. +15 or -10"
                      value={priceModifier}
                      onChange={(e) => setPriceModifier(Number(e.target.value))}
                      className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 p-3 text-xs rounded-xl focus:outline-none focus:border-[#16A34A] text-[#111827] dark:text-white"
                    />
                  </div>

                  <div className="flex flex-col justify-end">
                    <span className="hidden md:block text-2xs font-bold text-transparent select-none mb-1.5">Action</span>
                    <button
                      onClick={handleBulkUpdatePrice}
                      className="w-full py-3.5 bg-[#16A34A] hover:bg-[#22C55E] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md cursor-pointer"
                    >
                      Apply Offset
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 border-t border-[#E5E7EB] dark:border-slate-800 pt-4">
                  <button
                    onClick={() => handleBulkBlockSection(true)}
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    🔒 Close Sector
                  </button>
                  <button
                    onClick={() => handleBulkBlockSection(false)}
                    className="px-4 py-2 bg-[#16A34A] hover:bg-[#22C55E] text-white font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    🔓 Open Sector
                  </button>
                </div>
              </div>

              {/* INTERACTIVE HEATMAP PANEL */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Visual Heatmap Map */}
                <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider">LIVE STADIUM HEATMAP</span>
                    <span className="text-3xs text-[#6B7280] dark:text-slate-400 font-mono font-bold">CLICK STAND TO ANALYZE</span>
                  </div>

                  {/* SVG Heatmap structure with interactive nodes */}
                  <div className="relative flex justify-center py-6 bg-[#F8FAFC] dark:bg-[#0B0F19] rounded-2xl border border-[#E5E7EB] dark:border-slate-800">
                    <svg viewBox="0 0 500 300" className="w-full max-w-[400px] h-auto drop-shadow-sm">
                      {/* North Stand */}
                      <path
                        d="M 120 40 L 380 40 L 410 70 L 90 70 Z"
                        fill={heatmapSelection === 'North' ? '#FBBF24' : '#FCD34D'}
                        stroke="#FFF"
                        strokeWidth="2"
                        className="cursor-pointer hover:opacity-85 transition"
                        onClick={() => setHeatmapSelection('North')}
                      />
                      <text x="250" y="55" fill="#78350F" textAnchor="middle" className="text-[10px] font-black select-none pointer-events-none">North Stand (95%)</text>

                      {/* South Stand */}
                      <path
                        d="M 90 230 L 410 230 L 380 260 L 120 260 Z"
                        fill={heatmapSelection === 'South' ? '#10B981' : '#34D399'}
                        stroke="#FFF"
                        strokeWidth="2"
                        className="cursor-pointer hover:opacity-85 transition"
                        onClick={() => setHeatmapSelection('South')}
                      />
                      <text x="250" y="250" fill="#064E3B" textAnchor="middle" className="text-[10px] font-black select-none pointer-events-none">South Stand (78%)</text>

                      {/* East Stand */}
                      <path
                        d="M 410 75 L 440 100 L 440 200 L 410 225 Z"
                        fill={heatmapSelection === 'East' ? '#F59E0B' : '#FBBF24'}
                        stroke="#FFF"
                        strokeWidth="2"
                        className="cursor-pointer hover:opacity-85 transition"
                        onClick={() => setHeatmapSelection('East')}
                      />
                      <text x="425" y="155" fill="#78350F" textAnchor="middle" transform="rotate(90 425 155)" className="text-[10px] font-black select-none pointer-events-none">East (94%)</text>

                      {/* West Stand */}
                      <path
                        d="M 90 75 L 60 100 L 60 200 L 90 225 Z"
                        fill={heatmapSelection === 'West' ? '#10B981' : '#34D399'}
                        stroke="#FFF"
                        strokeWidth="2"
                        className="cursor-pointer hover:opacity-85 transition"
                        onClick={() => setHeatmapSelection('West')}
                      />
                      <text x="75" y="155" fill="#064E3B" textAnchor="middle" transform="rotate(-90 75 155)" className="text-[10px] font-black select-none pointer-events-none">West (88%)</text>

                      {/* VIP Stand center luxury deck */}
                      <ellipse
                        cx="250"
                        cy="150"
                        rx="75"
                        ry="40"
                        fill={heatmapSelection === 'VIP' ? '#EF4444' : '#FCA5A5'}
                        stroke="#FFF"
                        strokeWidth="2"
                        className="cursor-pointer hover:opacity-85 transition"
                        onClick={() => setHeatmapSelection('VIP')}
                      />
                      <text x="250" y="153" fill="#7F1D1D" textAnchor="middle" className="text-[10px] font-black select-none pointer-events-none">VIP Box (100%)</text>
                    </svg>
                  </div>
                </div>

                {/* Heatmap selection summary card */}
                <div className="lg:col-span-5 bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
                  <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block">SECTOR INSIGHTS</span>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-black text-[#111827] dark:text-white">{heatmapSelection} Sector Stand</span>
                      <span className={`px-2 py-0.5 rounded-lg border text-3xs font-extrabold uppercase ${heatmapData[heatmapSelection].color}`}>
                        {heatmapData[heatmapSelection].status}
                      </span>
                    </div>

                    <div className="space-y-2 font-mono text-2xs text-[#6B7280] dark:text-slate-400">
                      <div className="flex justify-between border-b border-[#E5E7EB] dark:border-slate-800 pb-2">
                        <span>Current Occupancy:</span>
                        <strong className="text-[#111827] dark:text-slate-200">{heatmapData[heatmapSelection].occupancy}%</strong>
                      </div>
                      <div className="flex justify-between border-b border-[#E5E7EB] dark:border-slate-800 pb-2">
                        <span>Active Ticket Count:</span>
                        <strong className="text-[#111827] dark:text-slate-200">{heatmapData[heatmapSelection].count.toLocaleString()} fans</strong>
                      </div>
                      <div className="flex justify-between border-b border-[#E5E7EB] dark:border-slate-800 pb-2">
                        <span>Ticket Baseline Cost:</span>
                        <strong className="text-[#111827] dark:text-slate-200">CHF {heatmapData[heatmapSelection].price}</strong>
                      </div>
                      <div className="flex justify-between pb-1">
                        <span>Threat Congestion Index:</span>
                        <strong className={heatmapData[heatmapSelection].occupancy > 90 ? 'text-red-600 animate-pulse font-black' : 'text-[#16A34A] dark:text-[#4ADE80] font-black'}>
                          {heatmapData[heatmapSelection].occupancy > 90 ? 'HIGH WARNING' : 'STABLE SAFE'}
                        </strong>
                      </div>
                    </div>

                    <p className="text-3xs text-[#6B7280] dark:text-slate-400 leading-relaxed italic text-left">
                      * Stand metric nodes are updated in real-time via seat pressure sensors and dynamic thermal CCTV cameras mounted under the SwissArena roof beams.
                    </p>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 4: FOOD ORDERS & INVENTORY TRACKER */}
          {activeTab === 'Food' && (
            <div className="space-y-8 animate-fade-in text-left">
              <div>
                <h2 className="text-2xl font-black text-[#111827] dark:text-white tracking-tight uppercase">CONCESSIONS & FOOD DISPATCH</h2>
                <p className="text-sm text-[#6B7280] dark:text-slate-450">Update active fan seat orders and audit concession stock levels instantly.</p>
              </div>

              {/* Concession orders panel */}
              <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
                <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block border-b border-[#E5E7EB] dark:border-slate-800 pb-3">
                  ACTIVE SEAT DELIVERY DISPATCHES ({filteredOrders.length})
                </span>

                <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
                  {filteredOrders.length > 0 ? (
                    filteredOrders.map((ord) => (
                      <div key={ord.id} className="p-4 bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:scale-[1.01] transition-transform duration-200">
                        <div className="space-y-1.5 text-xs text-[#6B7280] dark:text-slate-400">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 bg-emerald-50 dark:bg-[#14532D]/30 text-[#16A34A] dark:text-[#4ADE80] font-extrabold text-[9px] rounded-md border border-emerald-100 dark:border-emerald-900/40 uppercase">
                              ORDER {ord.id}
                            </span>
                            <span className="font-mono text-2xs text-[#111827] dark:text-white font-extrabold">CHF {ord.totalPrice.toFixed(2)}</span>
                          </div>
                          
                          <p className="text-2xs text-[#111827] dark:text-slate-200 text-left">
                            Deliver to: <strong className="text-[#16A34A] dark:text-[#4ADE80] font-extrabold">{ord.section} Row {ord.row}, Seat {ord.seatNumber}</strong> for <strong>{ord.customerName}</strong> ({ord.phone})
                          </p>
                          
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {ord.items.map((it, index) => (
                              <span key={index} className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 text-3xs px-2 py-1 rounded-lg text-[#111827] dark:text-slate-200 font-semibold">
                                🌭 {it.name} (x{it.quantity})
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Order action button toggles */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          {['Received', 'Preparing', 'Out for Delivery', 'Delivered'].map((status) => (
                            <button
                              id={`status-btn-${ord.id}-${status}`}
                              key={status}
                              onClick={() => {
                                onUpdateOrderStatus(ord.id, status as any);
                                alert(`Order ${ord.id} status updated to ${status}`);
                              }}
                              className={`px-3 py-1.5 rounded-xl text-3xs font-black uppercase tracking-wider transition cursor-pointer select-none ${
                                ord.status === status
                                  ? 'bg-[#16A34A] text-white shadow-sm'
                                  : 'bg-white dark:bg-[#111827] text-[#6B7280] dark:text-slate-400 border border-[#E5E7EB] dark:border-slate-800 hover:bg-[#DCFCE7] dark:hover:bg-[#16A34A]/20 hover:text-[#111827] dark:hover:text-[#4ADE80]'
                              }`}
                            >
                              {status}
                            </button>
                          ))}
                        </div>

                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-[#6B7280] dark:text-slate-400 text-xs">
                      No active concessions orders placed yet. Toggle the food menu items to trigger instant operations queue dispatches!
                    </div>
                  )}
                </div>
              </div>

              {/* Food Inventory Tracker */}
              <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
                <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block text-left">
                  CONCESSION INVENTORY CONTROLLER
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {foodInventory.map((item) => (
                    <div key={item.id} className="p-4 bg-[#F8FAFC] rounded-2xl border border-[#E5E7EB] flex flex-col justify-between space-y-3">
                      <div className="space-y-1">
                        <div className="flex justify-between text-2xs">
                          <span className="text-3xs text-[#6B7280] font-extrabold uppercase">{item.category}</span>
                          <span className={`px-2 py-0.5 rounded font-extrabold text-[8px] ${item.quantity < 100 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-[#DCFCE7] text-[#16A34A]'}`}>
                            {item.quantity < 100 ? 'LOW STOCK' : 'IN STOCK'}
                          </span>
                        </div>
                        <h4 className="text-xs font-black text-[#111827]">{item.name}</h4>
                        <div className="pt-1.5 text-3xs text-[#6B7280] space-y-0.5 font-mono">
                          <div>Stock Quantity: <strong className="text-[#111827]">{item.quantity} units</strong></div>
                          <div>Sales Rate: <strong className="text-[#111827]">{item.sales} sold</strong></div>
                          <div>AI Prediction: <strong className="text-[#16A34A]">{item.prediction}</strong></div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRestock(item.id)}
                        className="w-full py-2 bg-[#16A34A] hover:bg-[#22C55E] text-white text-3xs font-extrabold uppercase tracking-wider rounded-xl shadow-sm cursor-pointer"
                      >
                        ⚡ Replenish Stock
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 5: LIVE FOOD DELIVERY MAP SIMULATOR */}
          {activeTab === 'Deliveries' && (
            <div className="space-y-8 animate-fade-in text-left">
              <div>
                <h2 className="text-2xl font-black text-[#111827] dark:text-white tracking-tight">LIVE DELIVERY RADAR</h2>
                <p className="text-sm text-[#6B7280] dark:text-slate-450">Real-time visual routes of F&B concourse usher teams delivering orders to fans.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Visual Delivery map */}
                <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider">LIVE COURIER RADAR PATHS</span>
                    <span className="text-[9px] bg-[#DCFCE7] text-[#16A34A] px-2 py-0.5 rounded font-extrabold uppercase">3 RUNNERS DISPATCHED</span>
                  </div>

                  {/* Draw beautiful animated vectors */}
                  <div className="relative flex justify-center py-6 bg-slate-900 rounded-3xl border border-slate-800">
                    <svg viewBox="0 0 500 300" className="w-full max-w-[400px] h-auto">
                      {/* Stadium Oval outline */}
                      <ellipse cx="250" cy="150" rx="180" ry="110" fill="none" stroke="#2D3748" strokeWidth="4" />
                      <ellipse cx="250" cy="150" rx="140" ry="80" fill="none" stroke="#2D3748" strokeWidth="2" strokeDasharray="4 4" />
                      
                      {/* Kitchen Center Hub */}
                      <circle cx="250" cy="150" r="14" fill="#16A34A" stroke="#FFF" strokeWidth="2.5" />
                      <text x="250" y="153" fill="#FFF" textAnchor="middle" className="text-[7px] font-black pointer-events-none select-none">HUB</text>

                      {/* Runner 1 Route to East */}
                      <path d="M 250 150 Q 330 150, 390 150" fill="none" stroke="rgba(59, 130, 246, 0.4)" strokeWidth="3" strokeLinecap="round" />
                      <circle cx={250 + (140 * runners[0].progress) / 100} cy="150" r="7" fill="#3B82F6" stroke="#FFF" strokeWidth="1.5" className="animate-pulse" />
                      <text x={250 + (140 * runners[0].progress) / 100} y="139" fill="#93C5FD" textAnchor="middle" className="text-[6px] font-bold font-mono">Runner #1</text>

                      {/* Runner 2 Route to VIP */}
                      <path d="M 250 150 Q 250 100, 250 60" fill="none" stroke="rgba(251, 191, 36, 0.4)" strokeWidth="3" />
                      <circle cx="250" cy={150 - (90 * runners[1].progress) / 100} r="7" fill="#FBBF24" stroke="#FFF" strokeWidth="1.5" />
                      <text x="250" y={140 - (90 * runners[1].progress) / 100} fill="#FDE68A" textAnchor="middle" className="text-[6px] font-bold font-mono">Runner #2</text>

                      {/* Runner 3 Route to South */}
                      <path d="M 250 150 Q 250 200, 250 240" fill="none" stroke="rgba(239, 68, 68, 0.4)" strokeWidth="3" />
                      <circle cx="250" cy={150 + (90 * runners[2].progress) / 100} r="7" fill="#EF4444" stroke="#FFF" strokeWidth="1.5" />
                      <text x="250" y={164 + (90 * runners[2].progress) / 100} fill="#FCA5A5" textAnchor="middle" className="text-[6px] font-bold font-mono">Runner #3</text>
                    </svg>

                    <div className="absolute bottom-3 left-3 right-3 flex justify-between text-[8px] font-mono text-slate-400 bg-slate-950/80 p-2 rounded-xl">
                      <span>RADAR SCAN INTERVAL: 500MS</span>
                      <span className="text-[#16A34A]">✓ COURIER LOCATIONS ENCRYPTED</span>
                    </div>
                  </div>
                </div>

                {/* Runners Details List */}
                <div className="lg:col-span-5 bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-4">
                  <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block">ACTIVE RUNNERS LOG</span>

                  <div className="space-y-3">
                    {runners.map((r, idx) => (
                      <div key={idx} className="p-3 bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 rounded-2xl text-xs space-y-2">
                        <div className="flex justify-between items-center font-bold text-[#111827] dark:text-white">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" />
                            {r.id} ({r.name})
                          </span>
                          <span className="font-mono text-3xs text-[#6B7280] dark:text-slate-400 bg-white dark:bg-[#111827] px-2 py-0.5 rounded border border-[#E5E7EB] dark:border-slate-800">
                            {r.progress}% DISPATCHED
                          </span>
                        </div>
                        <p className="text-3xs text-[#6B7280] dark:text-slate-400 font-semibold uppercase font-mono">Route: {r.route}</p>
                        
                        {/* Progress Bar */}
                        <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-[#16A34A]" style={{ width: `${r.progress}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Dispatch courier form */}
                  <form onSubmit={handleDispatchRunner} className="border-t border-[#E5E7EB] dark:border-slate-800 pt-4 mt-4 space-y-3.5 text-xs">
                    <span className="text-[10px] font-black text-[#111827] dark:text-white uppercase tracking-wider block">DISPATCH NEW COURIER</span>
                    
                    <div className="space-y-1">
                      <label htmlFor="runner-name-input" className="text-3xs font-extrabold text-[#6B7280] dark:text-slate-400 uppercase">Courier Name</label>
                      <input
                        id="runner-name-input"
                        type="text"
                        value={newRunnerName}
                        onChange={(e) => setNewRunnerName(e.target.value)}
                        placeholder="e.g. Sandra M."
                        className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 px-3 py-2 text-xs rounded-xl focus:outline-none focus:border-[#16A34A] text-[#111827] dark:text-white font-bold"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label htmlFor="runner-seat-input" className="text-3xs font-extrabold text-[#6B7280] dark:text-slate-400 uppercase">Seat Location</label>
                        <input
                          id="runner-seat-input"
                          type="text"
                          value={newRunnerSeat}
                          onChange={(e) => setNewRunnerSeat(e.target.value)}
                          placeholder="e.g. VIP-8"
                          className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 px-3 py-2 text-xs rounded-xl focus:outline-none focus:border-[#16A34A] text-[#111827] dark:text-white font-bold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="runner-item-select" className="text-3xs font-extrabold text-[#6B7280] dark:text-slate-400 uppercase">Food Item</label>
                        <select
                          id="runner-item-select"
                          value={newRunnerSnack}
                          onChange={(e) => setNewRunnerSnack(e.target.value)}
                          className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 px-2 py-2 text-xs rounded-xl focus:outline-none focus:border-[#16A34A] text-[#111827] dark:text-white font-bold"
                        >
                          <option value="Gladiator Burger" className="bg-white dark:bg-[#111827] text-[#111827] dark:text-white">Gladiator Burger</option>
                          <option value="Margherita Pizza Slice" className="bg-white dark:bg-[#111827] text-[#111827] dark:text-white">Margherita Slice</option>
                          <option value="Alpine Coffee" className="bg-white dark:bg-[#111827] text-[#111827] dark:text-white">Alpine Coffee</option>
                          <option value="Glacial Soda" className="bg-white dark:bg-[#111827] text-[#111827] dark:text-white">Glacial Soda</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className={`w-full py-2.5 text-white text-2xs font-extrabold uppercase tracking-wider rounded-xl transition shadow-sm cursor-pointer ${getThemeClass('bg')} hover:${getThemeClass('hoverBg')}`}
                    >
                      🚀 Dispatch Courier Active
                    </button>
                  </form>
                </div>

              </div>
            </div>
          )}

          {/* TAB 6: CROWD FLUID FLOW & ANALYTICS */}
          {activeTab === 'Crowd' && (
            <div className="space-y-8 animate-fade-in text-left">
              <div>
                <h2 className="text-2xl font-black text-[#111827] dark:text-white tracking-tight uppercase">CROWD FLUID ANALYTICS</h2>
                <p className="text-sm text-[#6B7280] dark:text-slate-455">Live S-Bahn arrival charts, fan concourse congestion timelines and demographics indices.</p>
              </div>

              {/* RECHARTS PLOTS COMPOSITE GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* TIMELINE AREA CHART */}
                <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-4">
                  <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block">INGRESS GATE PEAKS TIMELINE</span>
                  
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={crowdTimelineData}>
                        <defs>
                          <linearGradient id="colorIngress" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#16A34A" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#16A34A" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" className="stroke-slate-200 dark:stroke-slate-800" />
                        <XAxis dataKey="time" stroke="#6B7280" className="fill-slate-400 dark:fill-slate-500" fontSize={10} />
                        <YAxis stroke="#6B7280" className="fill-slate-400 dark:fill-slate-500" fontSize={10} />
                        <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff' }} />
                        <Area type="monotone" dataKey="ingress" stroke="#16A34A" fillOpacity={1} fill="url(#colorIngress)" name="Entrance Gates" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* SALES CHART */}
                <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-4">
                  <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block">CONCESSION SALES VS STOCK TIMELINE</span>
                  
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={salesTrendData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" className="stroke-slate-200 dark:stroke-slate-800" />
                        <XAxis dataKey="item" stroke="#6B7280" className="fill-slate-400 dark:fill-slate-500" fontSize={10} />
                        <YAxis stroke="#6B7280" className="fill-slate-400 dark:fill-slate-500" fontSize={10} />
                        <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff' }} />
                        <Line type="monotone" dataKey="sales" stroke="#16A34A" strokeWidth={3} name="Total Sales" />
                        <Line type="monotone" dataKey="stock" stroke="#3B82F6" strokeWidth={2} name="Current Stock" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

              {/* DEMOGRAPHICS AND HISTORIC REGISTERED VISITOR TABLES */}
              <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
                <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block">HISTORICAL REGISTERED TICKETS DATABASE</span>

                {/* Tables must be white, rounded, sticky headers, with search/filters */}
                <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB] dark:border-slate-800">
                  <table className="w-full text-left border-collapse bg-white dark:bg-[#111827] text-xs text-[#111827] dark:text-slate-200">
                    <thead>
                      <tr className="bg-[#F8FAFC] dark:bg-[#0B0F19] border-b border-[#E5E7EB] dark:border-slate-800 font-extrabold uppercase text-[#6B7280] dark:text-slate-400 tracking-wider text-3xs sticky top-0">
                        <th className="p-4">Customer Name</th>
                        <th className="p-4">Ticket ID</th>
                        <th className="p-4">Seat Assigned</th>
                        <th className="p-4">Category Section</th>
                        <th className="p-4">Contact Phone</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                      {[
                        { name: 'Adhil Hassan', id: 'TKT-SA-9281', seat: 'VIP-4', stand: 'VIP Executive Box', phone: '+41 79 123 45 67' },
                        { name: 'John Miller', id: 'TKT-SA-1102', seat: 'East B-12', stand: 'East Wing Premium', phone: '+41 78 854 22 11' },
                        { name: 'Sarah Dubois', id: 'TKT-SA-4390', seat: 'North F-8', stand: 'North Fan Curve', phone: '+41 79 330 40 50' },
                        { name: 'David Glarus', id: 'TKT-SA-7721', seat: 'South S-14', stand: 'South Stand Standard', phone: '+41 76 990 12 34' }
                      ].map((item, index) => (
                        <tr key={index} className="hover:bg-[#DCFCE7]/20 dark:hover:bg-[#DCFCE7]/5 transition-colors duration-150">
                          <td className="p-4 font-bold">{item.name}</td>
                          <td className="p-4 font-mono text-[#6B7280] dark:text-slate-400">{item.id}</td>
                          <td className="p-4 font-black text-[#16A34A] dark:text-[#4ADE80]">{item.seat}</td>
                          <td className="p-4 text-[#6B7280] dark:text-slate-400">{item.stand}</td>
                          <td className="p-4 font-mono text-[#6B7280] dark:text-slate-400">{item.phone}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB: VISITOR ACCESS FLOW MONITORING */}
          {activeTab === 'VisitorFlow' && (
            <div className="space-y-8 animate-fade-in text-left">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-black text-[#111827] dark:text-white tracking-tight uppercase flex items-center gap-2">
                    🎟️ Visitor Access Flow Monitoring
                  </h2>
                  <p className="text-sm text-[#6B7280] dark:text-slate-455">
                    Real-time ingress, egress, and turnstile telemetry tracking. Monitor checked-in and checked-out visitors at SwissArena.
                  </p>
                </div>
                
                <div className="flex items-center gap-2 bg-[#16A34A]/10 text-[#16A34A] dark:text-emerald-450 px-4 py-2 rounded-2xl border border-[#16A34A]/25 font-bold text-xs select-none">
                  <span className="w-2.5 h-2.5 bg-[#16A34A] dark:bg-emerald-400 rounded-full animate-ping" />
                  <span>Live Turnstile Syncing</span>
                </div>
              </div>

              {/* KPI metrics cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-2">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] font-black uppercase tracking-wider">Total Registered</span>
                    <Users className="w-4 h-4 text-[#3B82F6]" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-slate-800 dark:text-white">520</span>
                    <span className="text-xs font-semibold text-slate-400">Fans</span>
                  </div>
                  <div className="text-[10px] font-bold text-slate-400">Pre-booked match tickets</div>
                </div>

                <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-2">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] font-black uppercase tracking-wider">Checked In</span>
                    <CheckCircle className="w-4 h-4 text-[#16A34A]" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-[#16A34A]">
                      {485 + (checkInRecordsProp?.filter(r => r.checkedIn && !r.checkedOut).length || 0)}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">Checked-In</span>
                  </div>
                  <div className="text-[10px] font-bold text-[#16A34A] flex items-center gap-1">
                    <span>Active ticket scans today</span>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-2">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] font-black uppercase tracking-wider">Checked Out</span>
                    <Clock className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-amber-500">
                      {350 + (checkInRecordsProp?.filter(r => r.checkedOut).length || 0)}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">Departed</span>
                  </div>
                  <div className="text-[10px] font-bold text-slate-400">Post-match departures logged</div>
                </div>

                <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-2">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] font-black uppercase tracking-wider">Currently Inside</span>
                    <Users className="w-4 h-4 text-indigo-500" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-indigo-500">
                      {Math.max(0, (485 + (checkInRecordsProp?.filter(r => r.checkedIn && !r.checkedOut).length || 0)) - (350 + (checkInRecordsProp?.filter(r => r.checkedOut).length || 0)))}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">Inside</span>
                  </div>
                  <div className="text-[10px] font-bold text-slate-400">Currently in SwissArena stands</div>
                </div>
              </div>

              {/* Peak entry/exit charts and gate utilization */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Peak entry area chart */}
                <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider">PEAK INGRESS ENTRY TIMES</span>
                    <span className="text-[10px] bg-[#16A34A]/10 text-[#16A34A] px-2 py-0.5 rounded-md font-bold">18:30 - 19:30</span>
                  </div>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={[
                        { time: '17:30', Ingress: 20 },
                        { time: '18:00', Ingress: 65 },
                        { time: '18:30', Ingress: 140 },
                        { time: '19:00', Ingress: 250 },
                        { time: '19:30', Ingress: 180 },
                        { time: '20:00', Ingress: 45 },
                      ]}>
                        <defs>
                          <linearGradient id="ingressColor" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#16A34A" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#16A34A" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="time" stroke="#6B7280" fontSize={10} tickLine={false} />
                        <YAxis stroke="#6B7280" fontSize={10} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff' }} />
                        <Area type="monotone" dataKey="Ingress" stroke="#16A34A" fillOpacity={1} fill="url(#ingressColor)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Peak exit area chart */}
                <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider">PEAK EGRESS DEPARTURE TIMES</span>
                    <span className="text-[10px] bg-amber-500/10 text-amber-600 px-2 py-0.5 rounded-md font-bold">22:30 - 23:00</span>
                  </div>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={[
                        { time: '21:30', Egress: 5 },
                        { time: '22:00', Egress: 25 },
                        { time: '22:30', Egress: 160 },
                        { time: '22:45', Egress: 290 },
                        { time: '23:00', Egress: 195 },
                        { time: '23:30', Egress: 40 },
                      ]}>
                        <defs>
                          <linearGradient id="egressColor" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="time" stroke="#6B7280" fontSize={10} tickLine={false} />
                        <YAxis stroke="#6B7280" fontSize={10} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff' }} />
                        <Area type="monotone" dataKey="Egress" stroke="#F59E0B" fillOpacity={1} fill="url(#egressColor)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Gate utilization bar chart */}
                <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
                  <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block">GATE SCAN INTENSITY</span>
                  <div className="space-y-3.5">
                    {[
                      { gate: 'Gate East Terminal', count: 180, pct: '37%' },
                      { gate: 'Gate West Concourse', count: 155, pct: '32%' },
                      { gate: 'Gate South Corridor 4', count: 90, pct: '18%' },
                      { gate: 'Gate North Corridor 2', count: 40, pct: '8%' },
                      { gate: 'VIP Gate West', count: 20, pct: '5%' },
                    ].map((g, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="text-slate-700 dark:text-slate-300">{g.gate}</span>
                          <span className="text-slate-500 font-mono">{g.count} scans ({g.pct})</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-850 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-[#2E7D32] h-full rounded-full transition-all duration-500" 
                            style={{ width: g.pct }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Live Access table */}
              <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block">REALTIME SWISSARENA ACCESS TELEMETRY</span>
                    <p className="text-2xs text-[#6B7280] dark:text-slate-455 mt-1 font-semibold">Admins can override any spectator status directly using the terminal controls column.</p>
                  </div>
                  
                  {/* Status pills or filter info */}
                  <span className="text-3xs uppercase tracking-wider bg-slate-100 dark:bg-slate-850 px-3 py-1.5 rounded-full font-bold text-slate-500">
                    Showing latest entries & exits
                  </span>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB] dark:border-slate-800">
                  <table className="w-full text-left border-collapse bg-white dark:bg-[#111827] text-xs text-[#111827] dark:text-slate-200">
                    <thead>
                      <tr className="bg-[#F8FAFC] dark:bg-[#0B0F19] border-b border-[#E5E7EB] dark:border-slate-800 font-extrabold uppercase text-[#6B7280] dark:text-slate-400 tracking-wider text-3xs sticky top-0 select-none">
                        <th className="p-4">Visitor Name</th>
                        <th className="p-4">Ticket ID</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Access Gate</th>
                        <th className="p-4">Seat Assigned</th>
                        <th className="p-4">Entry / Exit Time</th>
                        <th className="p-4">Operations Override</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB] dark:divide-slate-800 font-sans">
                      {/* Render dynamically passed records combined with mock records */}
                      {[
                        ...(checkInRecordsProp || []),
                        { fullName: 'Reto Gasser', ticketId: 'FIFA-SA-E3-9842', checkedIn: true, checkedOut: false, gateUsed: 'Gate East Terminal', seatInfo: 'East Stand Row 3 Seat 12', entryTime: '18:15 PM', exitTime: '' },
                        { fullName: 'Claudia Alpin', ticketId: 'FIFA-SA-W1-4821', checkedIn: true, checkedOut: true, gateUsed: 'Gate West Concourse', seatInfo: 'West Stand Row 1 Seat 4', entryTime: '18:10 PM', exitTime: '22:30 PM' },
                        { fullName: 'Marcus Vance', ticketId: 'FIFA-SA-V2-1029', checkedIn: true, checkedOut: false, gateUsed: 'VIP Gate West', seatInfo: 'VIP Stand Row 2 Seat 3', entryTime: '18:22 PM', exitTime: '' },
                        { fullName: 'Keisuke Tanaka', ticketId: 'FIFA-SA-N4-2819', checkedIn: false, checkedOut: false, gateUsed: '', seatInfo: 'North Stand Row 4 Seat 5', entryTime: '', exitTime: '' },
                        { fullName: 'Gabriel Barbosa', ticketId: 'FIFA-SA-S2-8102', checkedIn: true, checkedOut: true, gateUsed: 'Gate South Corridor 4', seatInfo: 'South Stand Row 2 Seat 1', entryTime: '18:05 PM', exitTime: '22:35 PM' },
                        { fullName: 'Sarah Jenkins', ticketId: 'FIFA-SA-V1-8819', checkedIn: true, checkedOut: false, gateUsed: 'VIP Gate West', seatInfo: 'VIP Stand Row 1 Seat 12', entryTime: '18:18 PM', exitTime: '' }
                      ].filter((value, index, self) => 
                        self.findIndex(v => v.ticketId === value.ticketId) === index // remove duplicates
                      ).map((item, idx) => (
                        <tr key={idx} className="hover:bg-[#DCFCE7]/20 dark:hover:bg-[#DCFCE7]/5 transition-colors duration-150">
                          <td className="p-4 font-bold">{item.fullName}</td>
                          <td className="p-4 font-mono text-[#6B7280] dark:text-slate-400">{item.ticketId}</td>
                          <td className="p-4">
                            {item.checkedOut ? (
                              <span className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-1 rounded-md text-[10px] font-black uppercase">
                                Checked Out
                              </span>
                            ) : item.checkedIn ? (
                              <span className="bg-[#DCFCE7] text-[#16A34A] dark:bg-[#16A34A]/20 dark:text-emerald-450 px-2 py-1 rounded-md text-[10px] font-black uppercase animate-pulse">
                                Checked In (Inside)
                              </span>
                            ) : (
                              <span className="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 px-2 py-1 rounded-md text-[10px] font-black uppercase">
                                Registered (Not Arrived)
                              </span>
                            )}
                          </td>
                          <td className="p-4 text-slate-700 dark:text-slate-350 font-bold">{item.gateUsed || '—'}</td>
                          <td className="p-4 font-bold text-slate-800 dark:text-slate-200">{item.seatInfo}</td>
                          <td className="p-4 font-mono text-slate-500 dark:text-slate-400">
                            {item.entryTime ? (
                              <span>
                                In: {item.entryTime}
                                {item.exitTime && <span className="ml-2 text-amber-500 font-bold">/ Out: {item.exitTime}</span>}
                              </span>
                            ) : '—'}
                          </td>
                          <td className="p-4">
                            <select
                              value={item.checkedOut ? 'CheckedOut' : item.checkedIn ? 'CheckedIn' : 'Pending'}
                              onChange={(e) => handleAdminOverride(item.ticketId, e.target.value as any)}
                              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-3xs font-black uppercase rounded px-1.5 py-1 text-slate-800 dark:text-slate-250 outline-none cursor-pointer"
                            >
                              <option value="Pending">Awaiting Entry</option>
                              <option value="CheckedIn">Force Check-In</option>
                              <option value="CheckedOut">Force Check-Out</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* CO-ADMIN AUDIT ACTION LOGS */}
              <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-xs space-y-6">
                <div>
                  <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block">🚨 CO-ADMIN MATCH DAY FIELD CORRECTION LEDGER</span>
                  <p className="text-2xs text-[#6B7280] dark:text-slate-455 mt-1 font-semibold">Real-time audit records of gate ticket resets and override logging.</p>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB] dark:border-slate-800">
                  <table className="w-full text-left border-collapse bg-white dark:bg-[#111827] text-xs text-[#111827] dark:text-slate-200">
                    <thead>
                      <tr className="bg-[#F8FAFC] dark:bg-[#0B0F19] border-b border-[#E5E7EB] dark:border-slate-800 font-extrabold uppercase text-[#6B7280] dark:text-slate-400 tracking-wider text-3xs sticky top-0 select-none">
                        <th className="p-4">Reset ID</th>
                        <th className="p-4">Target Supporter</th>
                        <th className="p-4">Override Type</th>
                        <th className="p-4">Reason Given</th>
                        <th className="p-4">Steward Remarks</th>
                        <th className="p-4">Logged Co-Admin</th>
                        <th className="p-4">Incident Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB] dark:divide-slate-800 font-sans text-slate-700 dark:text-slate-350 font-semibold">
                      {resetHistory.length > 0 ? (
                        resetHistory.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                            <td className="p-4 font-mono font-bold text-blue-500">{log.id}</td>
                            <td className="p-4">
                              <span className="font-extrabold text-slate-900 dark:text-white block">{log.fullName || 'Unknown'}</span>
                              <span className="text-3xs text-slate-400 font-mono">{log.ticketId}</span>
                            </td>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                log.type === 'Check-In Reset' ? 'bg-blue-100 text-blue-600 dark:bg-blue-950/20 dark:text-blue-450' : 'bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-450'
                              }`}>
                                {log.type}
                              </span>
                            </td>
                            <td className="p-4 text-slate-900 dark:text-white font-extrabold">{log.reason}</td>
                            <td className="p-4 text-slate-500 dark:text-slate-400 max-w-xs truncate">{log.notes || '—'}</td>
                            <td className="p-4 font-mono">{log.coAdminName}</td>
                            <td className="p-4 font-mono text-slate-400">{log.timestamp}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                            No co-admin correction events logged during this active turnstile session.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 7: DIGITAL TWIN SIMULATOR */}
          {activeTab === 'DigitalTwin' && (
            <div className="space-y-8 animate-fade-in text-left">
              <div>
                <h2 className="text-2xl font-black text-[#111827] dark:text-white tracking-tight uppercase">DIGITAL TWIN HOLOGRAM</h2>
                <p className="text-sm text-[#6B7280] dark:text-slate-455">Simulate extreme weather presets, S-Bahn transit frequencies and stadium stress alerts.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* 3D Visual blueprint drawing representation */}
                <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-4">
                  <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block">3D STRUCTURAL blueprint SYSTEM</span>

                  <div className="relative flex justify-center py-10 bg-slate-950 rounded-3xl border border-slate-900 overflow-hidden min-h-[300px]">
                    
                    {/* Animated Holographic grid design representing a 3D Stadium */}
                    <div 
                      className="absolute inset-0 pointer-events-none transition-all duration-500" 
                      style={{
                        backgroundImage: `linear-gradient(${twinColors.grid} 1px, transparent 1px), linear-gradient(90deg, ${twinColors.grid} 1px, transparent 1px)`,
                        backgroundSize: '20px_20px'
                      }}
                    />
                    
                    <div className="relative flex flex-col items-center justify-center space-y-6 z-10 text-center">
                      <div className={`relative w-48 h-36 border ${twinColors.border} rounded-full transform rotateX-[60deg] rotateZ-[30deg] flex items-center justify-center transition-all duration-500 animate-spin-slow`}>
                        {/* Nested rings to feel like a 3D stadium */}
                        <div className={`absolute w-40 h-28 border ${twinColors.innerBorder} rounded-full animate-pulse`} />
                        <div className={`absolute w-32 h-20 border-2 border-white/80 rounded-full ${twinColors.innerBg} flex items-center justify-center`}>
                          {/* Inner Pitch */}
                          <div className="w-24 h-12 border border-white rounded-md flex items-center justify-center">
                            {isSimulatingTwin && (
                              <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 animate-ping" />
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className={`text-[10px] font-mono ${twinColors.text} font-extrabold tracking-widest block uppercase`}>SWISSARENA BLUEPRINT INTERACTIVE LAYER</span>
                        <p className="text-slate-300 text-2xs max-w-sm font-medium">
                          {weatherPreset === 'Storm' 
                            ? '🚨 Storm mode active: structural load limits recalculated to 91.4% safety compliance.'
                            : weatherPreset === 'Heavy Rain'
                            ? '🌧 Rain mode active: drainage flow rates scaled to 1.8x baseline capacity.'
                            : 'Holographic nodes confirm 95.2% structural and environmental load compliance.'
                          }
                        </p>
                      </div>
                    </div>

                    <div className={`absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1 ${twinColors.badgeBg} rounded-full border transition-all duration-500`}>
                      <span className={`w-1.5 h-1.5 rounded-full animate-ping ${weatherPreset === 'Storm' ? 'bg-red-500' : weatherPreset === 'Heavy Rain' ? 'bg-sky-400' : 'bg-[#16A34A]'}`} />
                      <span className={`text-[8px] font-mono font-black ${twinColors.badgeText}`}>
                        {isSimulatingTwin ? 'SIMULATING...' : `${weatherPreset.toUpperCase()} SCENARIO ONLINE`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Simulation Environmental Controls panel */}
                <div className="lg:col-span-5 bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
                  <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block">STRESS SYSTEM SIMULATOR</span>

                  <div className="space-y-5">
                    <div className="space-y-1.5 text-left">
                      <label htmlFor="sim-weather-select" className="text-2xs font-bold text-[#111827] dark:text-slate-300 uppercase">Weather Scenario</label>
                      <select
                        id="sim-weather-select"
                        value={weatherPreset}
                        onChange={(e) => setWeatherPreset(e.target.value as any)}
                        className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 p-3 text-xs rounded-xl focus:outline-none focus:border-[#16A34A] text-[#111827] dark:text-white font-bold"
                      >
                        <option value="Sunny">Clear Skies (Sunny Zurich)</option>
                        <option value="Heavy Rain">Heavy Alpine Downpour</option>
                        <option value="Storm">Extreme Thunderstorm Grid Alert</option>
                      </select>
                    </div>

                    <div className="space-y-1.5 text-left">
                      <label htmlFor="sim-transit-select" className="text-2xs font-bold text-[#111827] dark:text-slate-300 uppercase">S-Bahn Metro Frequency</label>
                      <select
                        id="sim-transit-select"
                        value={metroFrequency}
                        onChange={(e) => setMetroFrequency(e.target.value as any)}
                        className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 p-3 text-xs rounded-xl focus:outline-none focus:border-[#16A34A] text-[#111827] dark:text-white font-bold"
                      >
                        <option value="Standard">Standard Frequency (every 10 mins)</option>
                        <option value="Doubled">Doubled Express Frequency (every 5 mins)</option>
                      </select>
                    </div>

                    <button
                      onClick={runTwinSimulation}
                      disabled={isSimulatingTwin}
                      className={`w-full py-4 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        isSimulatingTwin
                          ? 'bg-slate-400 cursor-not-allowed'
                          : `${getThemeClass('bg')} hover:${getThemeClass('hoverBg')} shadow-md ${getThemeClass('shadow')}`
                      }`}
                    >
                      <Play className="w-4 h-4 fill-current" /> {isSimulatingTwin ? 'Simulating...' : 'Initialize Twin Simulation'}
                    </button>

                    {simulationProgress > 0 && (
                      <div className="space-y-3 mt-4 pt-4 border-t border-[#E5E7EB] dark:border-slate-800 text-2xs font-mono text-left">
                        <div className="flex justify-between font-bold text-[#111827] dark:text-white">
                          <span>SIMULATION PROGRESS</span>
                          <span>{simulationProgress}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${getThemeClass('bg')} transition-all duration-300`} 
                            style={{ width: `${simulationProgress}%` }}
                          />
                        </div>
                        <div className="bg-[#111827] text-white rounded-xl p-3 h-36 overflow-y-auto space-y-1 font-mono text-[9px]">
                          {simulationLogs.map((log, idx) => (
                            <div key={idx} className={`${log.startsWith('✓') ? 'text-emerald-400 font-bold' : 'text-slate-300'}`}>
                              &gt; {log}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 8: EMERGENCY CENTER */}
          {activeTab === 'Emergency' && (
            <div className="space-y-8 animate-fade-in text-left">
              <div>
                <h2 className="text-2xl font-black text-[#111827] dark:text-white tracking-tight uppercase">EMERGENCY RESPONSE CENTER</h2>
                <p className="text-sm text-[#6B7280] dark:text-slate-455">Fulfill fan-submitted medical or safety dispatches instantly.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Active Dispatches List */}
                <div className="lg:col-span-8 bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
                  <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block border-b border-[#E5E7EB] dark:border-slate-800 pb-3">
                    ACTIVE FIELD SAFETY ALERTS ({emergencies.length})
                  </span>

                  <div className="space-y-4">
                    {emergencies.length > 0 ? (
                      emergencies.map((ticket) => (
                        <div
                          key={ticket.id}
                          className={`p-4 border rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition duration-300 ${
                            ticket.status === 'Resolved'
                              ? 'bg-slate-50 dark:bg-[#0B0F19] border-slate-200 dark:border-slate-800/60 opacity-60'
                              : 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-400 animate-pulse'
                          }`}
                        >
                          <div className="space-y-1.5 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 bg-red-600 text-white font-bold tracking-widest text-[8px] rounded-md uppercase">
                                {ticket.type}
                              </span>
                              <span className="font-mono text-2xs text-[#111827] dark:text-white font-extrabold">TICKET {ticket.id}</span>
                              <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold ${
                                ticket.priority === 'Critical' ? 'bg-red-200 dark:bg-red-950 text-red-800 dark:text-red-450' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}>
                                {ticket.priority} Priority
                              </span>
                            </div>
                            
                            <p className="font-medium text-[#111827] dark:text-white">"{ticket.description}"</p>
                            
                            <p className="text-3xs text-[#6B7280] dark:text-slate-400 font-mono font-bold uppercase text-left">
                              COORDINATES: {ticket.section} Row {ticket.row}, Seat {ticket.seat} | DISPATCHED: {ticket.assignedStaff || 'Pending officer'}
                            </p>
                          </div>

                          <div className="shrink-0">
                            {ticket.status !== 'Resolved' ? (
                              <button
                                onClick={() => {
                                  onUpdateEmergencyStatus(ticket.id, 'Resolved', 'Operations Officer Alpha');
                                  alert(`Emergency ticket ${ticket.id} resolved successfully.`);
                                }}
                                className="px-4 py-2 bg-[#16A34A] hover:bg-[#22C55E] text-white text-3xs font-extrabold uppercase tracking-wider rounded-xl shadow-sm cursor-pointer"
                              >
                                Fulfill Alert ✓
                              </button>
                            ) : (
                              <span className="text-[#16A34A] dark:text-[#4ADE80] text-2xs font-extrabold uppercase tracking-wide flex items-center gap-1">
                                <CheckCircle className="w-4 h-4" /> RESOLVED
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12 text-[#6B7280] dark:text-slate-400 text-xs">
                        All systems secure. No medical or security dispatches logged at SwissArena.
                      </div>
                    )}
                  </div>
                </div>

                {/* Evacuation button warning panel */}
                <div className="lg:col-span-4 bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
                  <span className="text-xs font-black text-red-600 uppercase tracking-wider block text-left">MASS ALARM CONTROLLER</span>
                  
                  <div className="space-y-4">
                    <p className="text-2xs text-[#6B7280] dark:text-slate-400 leading-relaxed text-left">
                      ACTIVATE MASS EVACUATION ALARM ONLY during extreme incidents requiring immediate exit of SwissArena's 48,000 visitors. This transmits signals directly to Zurich emergency systems and activates S-Bahn rescue routes.
                    </p>

                    <button
                      onClick={() => {
                        const conf = window.confirm('WARNING: Are you absolutely certain you wish to transmit the Mass Evacuation command? This will deploy sirens across SwissArena!');
                        if (conf) {
                          setMatchState(prev => ({ ...prev, emergencyMode: true }));
                          alert('SIRENS DEPLOYED. Mass evacuation signal transmitted across Zurich public rescue channels.');
                        }
                      }}
                      className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs uppercase tracking-widest rounded-2xl shadow-[0_8px_20px_rgba(220,38,38,0.3)] animate-bounce cursor-pointer animate-duration-1000"
                    >
                      🚨 ACTIVATE EVAC PROTOCOL
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB: USER MANAGEMENT */}
          {activeTab === 'Users' && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black text-[#111827] dark:text-white tracking-tight uppercase">REGISTRATION & USER MANAGEMENT</h2>
                  <p className="text-sm text-[#6B7280] dark:text-slate-450">Moderate and audit registered fan accounts, session frequencies, and security statuses.</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={handleExportUsers}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#111827] dark:text-white font-bold text-xs rounded-xl transition cursor-pointer flex items-center gap-1.5"
                  >
                    Export Users Database
                  </button>
                  <button
                    onClick={() => setShowAddUserModal(true)}
                    className={`px-4 py-2.5 ${getThemeClass('bg')} hover:opacity-90 text-white font-bold text-xs rounded-xl transition cursor-pointer flex items-center gap-1.5`}
                  >
                    <Plus className="w-4 h-4" />
                    Manually Register Fan
                  </button>
                </div>
              </div>

              {/* USER METRICS ROW */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'TOTAL AUDIENCE REGISTERED', val: users.length, icon: Users, color: 'text-blue-500' },
                  { label: 'ACTIVE FAN PROFILES', val: users.filter(u => u.status === 'Active').length, icon: CheckCircle, color: 'text-emerald-500' },
                  { label: 'SUSPENDED CREDENTIALS', val: users.filter(u => u.status === 'Suspended').length, icon: AlertCircle, color: 'text-red-500' },
                  { label: 'INACTIVE ACCOUNTS', val: users.filter(u => u.status === 'Inactive').length, icon: Clock, color: 'text-slate-400' }
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div key={i} className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-4 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</span>
                        <Icon className={`w-4 h-4 ${stat.color}`} />
                      </div>
                      <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1.5 font-mono">{stat.val}</p>
                    </div>
                  );
                })}
              </div>

              {/* SEARCH & FILTER CONTROLS */}
              <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-4 shadow-[0_4px_20px_rgba(0,0,0,0.02)] flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="relative w-full md:w-96">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={userSearchTerm}
                    onChange={(e) => setUserSearchTerm(e.target.value)}
                    placeholder="Search by full name, email, country, or phone..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-emerald-500 text-slate-900 dark:text-white"
                  />
                </div>
                
                <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase whitespace-nowrap">Filter Status:</span>
                  {(['All', 'Active', 'Suspended', 'Inactive'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setUserStatusFilter(filter)}
                      className={`px-3 py-1.5 rounded-lg text-3xs font-black uppercase transition cursor-pointer ${
                        userStatusFilter === filter
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                          : 'bg-slate-50 dark:bg-slate-900 text-slate-650 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {/* DATA TABLE */}
              <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 border-b border-[#E5E7EB] dark:border-slate-850">
                        <th className="p-4 font-black text-slate-400 uppercase text-[9px] tracking-wider">FAN ID</th>
                        <th className="p-4 font-black text-slate-400 uppercase text-[9px] tracking-wider">FULL NAME & EMAIL</th>
                        <th className="p-4 font-black text-slate-400 uppercase text-[9px] tracking-wider">PHONE & COUNTRY</th>
                        <th className="p-4 font-black text-slate-400 uppercase text-[9px] tracking-wider">REGISTRATION DATE</th>
                        <th className="p-4 font-black text-slate-400 uppercase text-[9px] tracking-wider">LOGINS</th>
                        <th className="p-4 font-black text-slate-400 uppercase text-[9px] tracking-wider">STATUS</th>
                        <th className="p-4 font-black text-slate-400 uppercase text-[9px] tracking-wider text-right">ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                      {users.filter(user => {
                        const matchesSearch = user.fullName.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
                                              user.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
                                              user.country.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
                                              user.mobile.includes(userSearchTerm);
                        const matchesStatus = userStatusFilter === 'All' || user.status === userStatusFilter;
                        return matchesSearch && matchesStatus;
                      }).length > 0 ? (
                        users.filter(user => {
                          const matchesSearch = user.fullName.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
                                                user.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
                                                user.country.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
                                                user.mobile.includes(userSearchTerm);
                          const matchesStatus = userStatusFilter === 'All' || user.status === userStatusFilter;
                          return matchesSearch && matchesStatus;
                        }).map((user) => (
                          <tr key={user.id} className="hover:bg-slate-50/50 dark:hover:bg-white/2 transition-colors">
                            <td className="p-4 font-mono font-bold text-slate-500">{user.id}</td>
                            <td className="p-4">
                              <div className="flex flex-col">
                                <span className="font-extrabold text-slate-900 dark:text-white">{user.fullName}</span>
                                <span className="text-[10px] text-slate-400 font-medium">{user.email}</span>
                              </div>
                            </td>
                            <td className="p-4">
                              <div className="flex flex-col">
                                <span className="font-semibold text-slate-800 dark:text-slate-300">{user.mobile}</span>
                                <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider">{user.country}</span>
                              </div>
                            </td>
                            <td className="p-4 font-semibold text-slate-600 dark:text-slate-400">{user.registrationDate}</td>
                            <td className="p-4 font-mono font-extrabold text-slate-800 dark:text-slate-200">{user.loginCount}</td>
                            <td className="p-4">
                              <span className={`px-2.5 py-1 rounded-full text-4xs font-black uppercase tracking-wider ${
                                user.status === 'Active'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                                  : user.status === 'Suspended'
                                  ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400'
                                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                              }`}>
                                {user.status}
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleToggleUserStatus(user.id)}
                                  className={`px-2 py-1 text-3xs font-black uppercase rounded-lg border cursor-pointer transition ${
                                    user.status === 'Active'
                                      ? 'border-red-200 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600'
                                      : 'border-emerald-200 dark:border-emerald-900/40 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-emerald-600'
                                  }`}
                                  title={user.status === 'Active' ? 'Suspend user session' : 'Re-activate user session'}
                                >
                                  {user.status === 'Active' ? 'Suspend' : 'Activate'}
                                </button>
                                <button
                                  onClick={() => setEditingUser(user)}
                                  className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                                  title="Edit detailed settings"
                                >
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                  </svg>
                                </button>
                                <button
                                  onClick={() => handleDeleteUser(user.id)}
                                  className="p-1 text-red-500 hover:text-red-600 cursor-pointer"
                                  title="Delete Account Permanent"
                                >
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-450 font-semibold">
                            No registered fans found matching the search and status criteria.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* MODALS: ADD USER */}
              {showAddUserModal && (
                <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                  <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-fade-in space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-900">
                      <h3 className="font-extrabold text-slate-900 dark:text-white uppercase text-sm">Register Brand-New Fan Profile</h3>
                      <button onClick={() => setShowAddUserModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <form onSubmit={handleAddUserSubmit} className="space-y-4 text-xs">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={newUserForm.fullName}
                          onChange={(e) => setNewUserForm(p => ({ ...p, fullName: e.target.value }))}
                          placeholder="e.g. Hans Müller"
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 text-slate-900 dark:text-white"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={newUserForm.email}
                          onChange={(e) => setNewUserForm(p => ({ ...p, email: e.target.value }))}
                          placeholder="hans.mueller@zurich.ch"
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 text-slate-900 dark:text-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700 dark:text-slate-350 block">Mobile Number</label>
                          <input
                            type="text"
                            value={newUserForm.mobile}
                            onChange={(e) => setNewUserForm(p => ({ ...p, mobile: e.target.value }))}
                            placeholder="+41 79 123 4567"
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700 dark:text-slate-350 block">Country</label>
                          <input
                            type="text"
                            value={newUserForm.country}
                            onChange={(e) => setNewUserForm(p => ({ ...p, country: e.target.value }))}
                            placeholder="Switzerland"
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Default Account Status</label>
                        <select
                          value={newUserForm.status}
                          onChange={(e) => setNewUserForm(p => ({ ...p, status: e.target.value as any }))}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 text-slate-900 dark:text-white"
                        >
                          <option value="Active">Active & Verified</option>
                          <option value="Inactive">Inactive / Suspended Auto</option>
                          <option value="Suspended">Suspended / Frozen</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        className={`w-full py-3 ${getThemeClass('bg')} text-white font-extrabold rounded-xl hover:opacity-90 transition cursor-pointer`}
                      >
                        Confirm User Creation
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* MODALS: EDIT USER */}
              {editingUser && (
                <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                  <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-fade-in space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-900">
                      <h3 className="font-extrabold text-slate-900 dark:text-white uppercase text-sm">Edit Fan Profile Credentials</h3>
                      <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <form onSubmit={handleEditUserSubmit} className="space-y-4 text-xs">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Full Name</label>
                        <input
                          type="text"
                          required
                          value={editingUser.fullName}
                          onChange={(e) => setEditingUser(p => p ? ({ ...p, fullName: e.target.value }) : null)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 text-slate-900 dark:text-white"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Email Address</label>
                        <input
                          type="email"
                          required
                          value={editingUser.email}
                          onChange={(e) => setEditingUser(p => p ? ({ ...p, email: e.target.value }) : null)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 text-slate-900 dark:text-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700 dark:text-slate-350 block">Mobile</label>
                          <input
                            type="text"
                            value={editingUser.mobile}
                            onChange={(e) => setEditingUser(p => p ? ({ ...p, mobile: e.target.value }) : null)}
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700 dark:text-slate-350 block">Country</label>
                          <input
                            type="text"
                            value={editingUser.country}
                            onChange={(e) => setEditingUser(p => p ? ({ ...p, country: e.target.value }) : null)}
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-slate-700 dark:text-slate-350 block">Profile Status</label>
                        <select
                          value={editingUser.status}
                          onChange={(e) => setEditingUser(p => p ? ({ ...p, status: e.target.value as any }) : null)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 text-slate-900 dark:text-white"
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                          <option value="Suspended">Suspended</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        className={`w-full py-3 ${getThemeClass('bg')} text-white font-extrabold rounded-xl hover:opacity-90 transition cursor-pointer`}
                      >
                        Save Credentials Changes
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 9: SETTINGS PAGE */}
          {activeTab === 'Settings' && (
            <div className="space-y-8 animate-fade-in text-left">
              <div>
                <h2 className="text-2xl font-black text-[#111827] dark:text-white tracking-tight uppercase">OPERATIONS WORKSPACE CONFIGURATION</h2>
                <p className="text-sm text-[#6B7280] dark:text-slate-455">Configure dynamic operational parameters and dynamic brand colors.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                
                {/* Branding and Accents settings card */}
                <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
                  <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block text-left">BRANDING CONFIGURATION</span>
                  
                  <div className="space-y-4 text-xs text-left">
                    <div className="space-y-1">
                      <span className="text-3xs font-extrabold text-[#6B7280] dark:text-slate-400 uppercase tracking-wider block">Primary Accent Theme</span>
                      <div className="flex gap-2">
                        <span
                          className={`w-6 h-6 rounded-full bg-[#16A34A] border-2 border-white dark:border-slate-900 cursor-pointer ${accentColor === 'green' ? 'ring-2 ring-[#16A34A]' : ''}`}
                          title="Switch to Swiss Arena Green"
                          onClick={() => { changeAccentColor('green'); alert('Swiss Arena Green color schema set!'); }}
                        />
                        <span
                          className={`w-6 h-6 rounded-full bg-[#E30613] border-2 border-white dark:border-slate-900 cursor-pointer ${accentColor === 'red' ? 'ring-2 ring-red-600' : ''}`}
                          title="Switch to Swiss Arena Red"
                          onClick={() => { changeAccentColor('red'); alert('Swiss Classic Red color schema set!'); }}
                        />
                        <span
                          className={`w-6 h-6 rounded-full bg-[#2563EB] border-2 border-white dark:border-slate-900 cursor-pointer ${accentColor === 'blue' ? 'ring-2 ring-blue-600' : ''}`}
                          title="Switch to Ocean Blue"
                          onClick={() => { changeAccentColor('blue'); alert('Swiss Arena Ocean Blue color schema set!'); }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 text-left">
                      <label htmlFor="settings-lang-select" className="text-3xs font-extrabold text-[#6B7280] dark:text-slate-400 uppercase block">Operations Language</label>
                      <select
                        id="settings-lang-select"
                        className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19] border border-[#E5E7EB] dark:border-slate-800 p-2.5 rounded-xl focus:outline-none focus:border-[#16A34A] text-[#111827] dark:text-white"
                      >
                        <option>English (Official FIFA Matchday)</option>
                        <option>German (Schweizerdeutsch)</option>
                        <option>French (Français)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* API and secret settings card */}
                <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
                  <span className="text-xs font-black text-[#111827] dark:text-white uppercase tracking-wider block text-left">AI CO-PILOT CONFIGURATION</span>
                  
                  <div className="space-y-4 text-xs text-left">
                    <div className="flex justify-between items-center border-b border-[#E5E7EB] dark:border-slate-800 pb-3">
                      <div>
                        <h5 className="font-bold text-[#111827] dark:text-white">Real-Time Sensor Polling</h5>
                        <p className="text-3xs text-[#6B7280] dark:text-slate-400">Enable simulated thermal camera stream polling.</p>
                      </div>
                      <input type="checkbox" defaultChecked className="w-4 h-4 text-[#16A34A] focus:ring-[#16A34A]" />
                    </div>

                    <div className="flex justify-between items-center pb-1">
                      <div>
                        <h5 className="font-bold text-[#111827] dark:text-white">AI Autopilot Dispatches</h5>
                        <p className="text-3xs text-[#6B7280] dark:text-slate-400">Authorize models to double train frequencies.</p>
                      </div>
                      <input type="checkbox" defaultChecked className="w-4 h-4 text-[#16A34A] focus:ring-[#16A34A]" />
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

        </main>

      </div>

    </div>
  );
}
