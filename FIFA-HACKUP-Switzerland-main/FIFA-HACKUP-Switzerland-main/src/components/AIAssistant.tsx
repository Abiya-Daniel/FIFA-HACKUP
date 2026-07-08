import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, Bot, User, Sparkles, RefreshCw, Compass, ArrowRight, 
  MessageSquare, Plus, Edit2, Trash2, Search, X, Maximize2, 
  Minimize2, ChevronDown, Check, Star, Settings, ShieldAlert, 
  Navigation, Utensils, Award, HelpCircle, Activity, Layout, Eye,
  CloudSun, MapPin, Car
} from 'lucide-react';

interface AIAssistantProps {
  onActionClick: (action: string) => void;
  ticketId?: string;
  seatInfo?: string;
  onAddEmergency?: (
    type: 'Medical' | 'Security' | 'Lost Child' | 'Lost Item' | 'Suspicious Activity',
    description: string,
    section?: string,
    row?: number,
    seat?: number
  ) => void;
  isFloating?: boolean;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
}

export default function AIAssistant({ 
  onActionClick, 
  ticketId, 
  seatInfo, 
  onAddEmergency,
  isFloating = false 
}: AIAssistantProps) {
  // Chat sessions state
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem('swiss_arena_chats');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [
      {
        id: 'session-default',
        title: '🏟️ Stadium Welcomer',
        createdAt: new Date().toLocaleDateString(),
        messages: [
          {
            id: 'welcome',
            role: 'assistant',
            text: "### Welcome to the FIFA HACKUP Smart Stadium! 🏟️\n\nI am your central **AI Stadium Orchestrator**. I coordinate our stadium's smart network of specialized agents to optimize your matchday experience:\n\n* 🚇 **Travel Planner Agent**: Custom Zurich itineraries, flights, and hotels\n* 🍔 **Food Concierge Agent**: Seedless food pairings, combos, and seating orders\n* 🎟️ **SeatServe Agent**: Best seat recommendations & visual angle POVs\n* 🗺️ **Navigation Agent**: Step-by-step gate and stadium services routes\n* 🚨 **Emergency Response Agent**: Direct priority assistance & security team dispatch\n* 📊 **Crowd Intelligence Agent**: Real-time queue forecasts & entrance congestion reviews\n\nHow can I elevate your SwissArena matchday today?",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            activeAgent: 'orchestrator',
            agentName: 'Stadium AI Orchestrator',
            suggestedActions: ["Book a Seat Ticket", "Order Alpine Food", "Plan Zurich Travel", "Request Medical Help"],
          }
        ]
      }
    ];
  });

  const [activeSessionId, setActiveSessionId] = useState('session-default');
  const [searchHistoryQuery, setSearchHistoryQuery] = useState('');
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editSessionTitle, setEditSessionTitle] = useState('');
  
  // Floating / Window state
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Custom drag / resize positioning state (for floating desktop widget)
  const [position, setPosition] = useState({ x: 100, y: 100 });
  const [size, setSize] = useState({ width: 440, height: 600 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const positionStartRef = useRef({ x: 0, y: 0 });
  const resizeStartRef = useRef({ width: 0, height: 0, x: 0, y: 0 });

  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeAgentId, setActiveAgentId] = useState('orchestrator');
  const [activeAgentName, setActiveAgentName] = useState('Stadium AI Orchestrator');
  const [activeFacilityTab, setActiveFacilityTab] = useState<'parking' | 'weather' | 'access' | 'facilities'>('parking');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Active chat's messages
  const currentSession = sessions.find(s => s.id === activeSessionId) || sessions[0];
  const messages = currentSession.messages;

  useEffect(() => {
    localStorage.setItem('swiss_arena_chats', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isMinimized, isOpen]);

  // Adjust coordinates for drag
  const handleDragStart = (e: React.MouseEvent) => {
    if (isFullscreen) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    positionStartRef.current = { ...position };
    e.preventDefault();
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const dx = e.clientX - dragStartRef.current.x;
        const dy = e.clientY - dragStartRef.current.y;
        
        // Boundaries checks to keep the widget inside viewport
        const newX = Math.max(20, Math.min(window.innerWidth - size.width - 20, positionStartRef.current.x - dx));
        const newY = Math.max(20, Math.min(window.innerHeight - size.height - 20, positionStartRef.current.y - dy));
        
        setPosition({ x: newX, y: newY });
      }
      if (isResizing) {
        const dx = e.clientX - resizeStartRef.current.x;
        const dy = e.clientY - resizeStartRef.current.y;
        const newWidth = Math.max(340, Math.min(800, resizeStartRef.current.width + dx));
        const newHeight = Math.max(400, Math.min(900, resizeStartRef.current.height + dy));
        setSize({ width: newWidth, height: newHeight });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, size, position]);

  const handleResizeStart = (e: React.MouseEvent) => {
    setIsResizing(true);
    resizeStartRef.current = { 
      width: size.width, 
      height: size.height, 
      x: e.clientX, 
      y: e.clientY 
    };
    e.preventDefault();
    e.stopPropagation();
  };

  // Chat actions
  const createNewSession = () => {
    const newId = `session-${Date.now()}`;
    const newSess: ChatSession = {
      id: newId,
      title: `💬 Query ${sessions.length + 1}`,
      createdAt: new Date().toLocaleDateString(),
      messages: [
        {
          id: `welcome-${Date.now()}`,
          role: 'assistant',
          text: "Greetings! I'm ready to route your requests. How can our automated multi-agent stadium cluster assist you right now?",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          activeAgent: 'orchestrator',
          agentName: 'Stadium AI Orchestrator',
          suggestedActions: ["Book a Seat Ticket", "Order Alpine Food", "Plan Zurich Travel"]
        }
      ]
    };
    setSessions([newSess, ...sessions]);
    setActiveSessionId(newId);
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (sessions.length <= 1) {
      alert("At least one active conversation session is required.");
      return;
    }
    const filtered = sessions.filter(s => s.id !== id);
    setSessions(filtered);
    if (activeSessionId === id) {
      setActiveSessionId(filtered[0].id);
    }
  };

  const startRenameSession = (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(id);
    setEditSessionTitle(title);
  };

  const saveRenameSession = (id: string) => {
    if (!editSessionTitle.trim()) return;
    setSessions(sessions.map(s => s.id === id ? { ...s, title: editSessionTitle } : s));
    setEditingSessionId(null);
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // Update active session with user message
    setSessions(prev => prev.map(s => s.id === activeSessionId ? {
      ...s,
      messages: [...s.messages, userMsg]
    } : s));

    setInputText('');
    setIsLoading(true);

    // Detect and trigger a real emergency ticket creation in the application state
    const lowerText = text.toLowerCase();
    if (onAddEmergency && (
      lowerText.includes("emergency") || 
      lowerText.includes("hurt") || 
      lowerText.includes("medical") || 
      lowerText.includes("security") || 
      lowerText.includes("danger") || 
      lowerText.includes("police") ||
      lowerText.includes("fight") ||
      lowerText.includes("suspicious")
    )) {
      let type: 'Medical' | 'Security' | 'Lost Child' | 'Lost Item' | 'Suspicious Activity' = 'Medical';
      if (lowerText.includes("security") || lowerText.includes("police") || lowerText.includes("fight") || lowerText.includes("weapon")) {
        type = 'Security';
      } else if (lowerText.includes("child") || lowerText.includes("lost kid")) {
        type = 'Lost Child';
      } else if (lowerText.includes("lost wallet") || lowerText.includes("lost phone") || lowerText.includes("lost item")) {
        type = 'Lost Item';
      } else if (lowerText.includes("suspicious") || lowerText.includes("danger")) {
        type = 'Suspicious Activity';
      }
      
      const parsedSeat = seatInfo || "East Stand Row 1 Seat 1";
      const sectionMatch = parsedSeat.match(/(East|West|North|South|VIP|Accessible)/i);
      const section = sectionMatch ? sectionMatch[1] : 'East';
      const rowMatch = parsedSeat.match(/Row\s+(\d+)/i);
      const row = rowMatch ? parseInt(rowMatch[1]) : 1;
      const seatNumMatch = parsedSeat.match(/Seat\s+(\d+)/i);
      const seat = seatNumMatch ? parseInt(seatNumMatch[1]) : 1;

      onAddEmergency(type, `AI Auto-Escalated Query: ${text}`, section, row, seat);
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
          context: { ticketId, seatInfo },
        }),
      });

      const data = await response.json();
      if (response.ok) {
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          text: data.message,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          activeAgent: data.activeAgent,
          agentName: data.agentName,
          suggestedActions: data.suggestedActions,
          data: data.data,
        };

        setSessions(prev => prev.map(s => s.id === activeSessionId ? {
          ...s,
          messages: [...s.messages, aiMsg]
        } : s));

        if (data.activeAgent) setActiveAgentId(data.activeAgent);
        if (data.agentName) setActiveAgentName(data.agentName);
      } else {
        throw new Error(data.error || 'Failed to fetch AI response');
      }
    } catch (err: any) {
      console.warn("AI Assistant Fetch Error, running local fallback model:", err);
      
      const lower = text.toLowerCase();
      let activeAgent = "orchestrator";
      let agentName = "Stadium AI Concierge";
      let reply = "Welcome to the SwissArena Smart Stadium! How can I assist you today?";
      let suggestedActions = ["Book a Seat Ticket", "Order Alpine Food", "Plan Zurich Travel"];

      if (lower.includes("hotel") || lower.includes("travel") || lower.includes("itinerary") || lower.includes("airport") || lower.includes("metro") || lower.includes("transit") || lower.includes("train") || lower.includes("zurich")) {
        activeAgent = "travel";
        agentName = "Travel Planner Agent";
        reply = "### Alpine & Zurich Travel Guide 🚇\n\nBased on your travel profile, I have compiled an optimal Zurich itinerary:\n\n1. **Arriving at Zurich Airport (ZRH)**: Take the S16 or S2 Metro directly to Zurich Hauptbahnhof (Main Station). It's a quick 10-minute journey.\n2. **Stadium Access**: Board Metro Line M4 directly to the SwissArena Gate Front Station.\n3. **Recommended Stay**: *The Zurich Grand Plaza* (CHF 160/night, 15m from stadium).\n4. **Recommended Activity**: Take a scenic boat cruise on Lake Zurich before kickoff!\n\nWould you like me to book transit or filter hotels by budget?";
        suggestedActions = ["View Budget Hotels", "Get Metro Map", "Add Transit to Wallet"];
      } else if (lower.includes("burger") || lower.includes("food") || lower.includes("pizza") || lower.includes("eat") || lower.includes("menu") || lower.includes("drink") || lower.includes("cola") || lower.includes("beer") || lower.includes("concession") || lower.includes("snack") || lower.includes("fry") || lower.includes("fries")) {
        activeAgent = "food";
        agentName = "Food Concierge Agent";
        reply = "### Food Concierge Recommendations 🍔\n\nWelcome to SwissArena seat service! Here are the crowd favorites and combinations recommended just for you:\n\n* **The Swiss Champion Combo**: Gladiator Beef Burger 🍔 + Zero-Gravity Swiss Cola 🥤 + Alpine Fries 🍟 (Bundle price: CHF 22.00, save CHF 4.50).\n* **For vegetarian fans**: Zurich Melt Pizza Slice (CHF 12.00) paired with an Alpine Butter Pretzel (CHF 6.50).\n\nAll food ordered through the app is delivered **straight to your seat in under 10 minutes**! Let me know if you would like to add any items to your cart.";
        suggestedActions = ["Add Swiss Combo", "Order Pizza Slice", "Show Vegan Menu"];
      } else if (lower.includes("seat") || lower.includes("book") || lower.includes("ticket") || lower.includes("vip") || lower.includes("section") || lower.includes("east") || lower.includes("west") || lower.includes("north") || lower.includes("south")) {
        activeAgent = "seat";
        agentName = "SeatServe Agent";
        reply = "### Seating Explorer 🎟️\n\nI can help you find the absolute best views in SwissArena:\n\n* **East Stand Section A (Premium)**: Excellent diagonal sightline over the goal, perfect for tactical fans. Rating: ⭐⭐⭐⭐ (CHF 85.00)\n* **West VIP Box 4**: Includes personalized catering, hostesses, and leather recliners. Rating: ⭐⭐⭐⭐⭐ (CHF 250.00)\n* **North Stand (Fan Curve)**: High energy, flags, and supporter chants. Rating: ⭐⭐⭐⭐ (CHF 45.00)\n\nWhich category would you like to explore on the stadium map?";
        suggestedActions = ["View East Stand Seats", "Book VIP Box 4", "Show Family Sections"];
      } else if (lower.includes("parking") || lower.includes("car") || lower.includes("drive") || lower.includes("charger") || lower.includes("ev")) {
        activeAgent = "navigation";
        agentName = "Parking & Access Agent";
        reply = "### SwissArena Smart Parking Guide 🚗\n\nWe monitor 3 main parking sectors in real-time:\n\n* **Lot A (VIP Deck)**: **98% Full** (dynamic rate: CHF 25/hr). Walking time to Gate 1 is **2 mins**. Includes **12 active EV charging stations**!\n* **Lot B (East Wing)**: **82% Full** (dynamic rate: CHF 15/hr). Walking time to Gate 2 is **5 mins**.\n* **Lot C (General Public)**: **41% Occupied** (flat rate: CHF 20/match). Direct luxury shuttles run every 3 minutes directly to Gate A.\n\nWould you like me to reserve a spot in Lot C or navigate to active EV chargers?";
        suggestedActions = ["Reserve Lot C General", "Navigate to EV Chargers", "View Parking Rates"];
      } else if (lower.includes("accessibility") || lower.includes("disabled") || lower.includes("wheelchair") || lower.includes("elevator") || lower.includes("ramp")) {
        activeAgent = "navigation";
        agentName = "Accessibility Support Agent";
        reply = "### SwissArena Accessibility Services ♿\n\nSwissArena is fully optimized for all supporters:\n\n* **Wheelchair Ramp Entrances**: Available at **Gate 2** and **Gate 4** with zero-step elevators.\n* **Priority Elevators**: Elevator Terminal 4 operates with priority access passes for mobility-impaired guests.\n* **Tactile Guide Paths**: High-contrast yellow textured tiles run from the S-Bahn station directly to the Accessible Seating Deck (Section G).\n* **Sensory Room**: Quiet sanctuary located near Section D Atrium for neurodivergent supporters.\n\nWould you like to request a steward escort or view accessible seating options?";
        suggestedActions = ["Request Steward Escort", "View Accessible Seating", "Locate Elevator 4"];
      } else if (lower.includes("weather") || lower.includes("roof") || lower.includes("temp") || lower.includes("rain") || lower.includes("forecast")) {
        activeAgent = "navigation";
        agentName = "Climate Control Agent";
        reply = "### SwissArena Weather & Roof Telemetry 🌤️\n\n* **Atmospheric Temp**: 22°C (Clear skies with pleasant summer breeze).\n* **Wind Speed**: 12 km/h East-North-East.\n* **Retractable Roof Status**: **OPEN** for today's match.\n* **Precipitation Threat**: 5% (extremely safe). If rain begins, our automated climate systems will close the roof fully in **9 minutes** with zero match interruption.\n\nNo umbrellas required today! Would you like to check the detailed sunset forecast?";
        suggestedActions = ["Sunset Forecast Details", "Show Roof Tech Specs"];
      } else if (lower.includes("toilet") || lower.includes("washroom") || lower.includes("wc") || lower.includes("restroom") || lower.includes("bathroom") || lower.includes("baby") || lower.includes("nurse") || lower.includes("nursing")) {
        activeAgent = "navigation";
        agentName = "Facilities Support Agent";
        reply = "### SwissArena Facilities Directory 🚽\n\n* **South Wing WC Block**: **Fully Cleaned** 4 mins ago (Current wait time: < 1 min).\n* **North Atrium WC Block**: Under rapid maintenance (Wait time is ~6 mins).\n* **Accessible Toilets**: Available next to all tunnel entryways.\n* **Baby Care & Nursing Lounge**: Quiet, climate-controlled zone with bottle-warmer terminals located directly behind Section C corridor.\n\nWould you like to locate the nearest active restroom to your seat?";
        suggestedActions = ["Locate Nearest WC", "Find Baby Nursing Lounge", "Report Maintenance Issue"];
      } else if (lower.includes("gate") || lower.includes("navigate") || lower.includes("where") || lower.includes("lost") || lower.includes("map") || lower.includes("entrance") || lower.includes("exit")) {
        activeAgent = "navigation";
        agentName = "Navigation Agent";
        reply = "### Indoor Navigation Guide 🗺️\n\nBased on your seat or location in SwissArena:\n\n* **To Section D (Row 12)**: Enter via **Gate 3**. Walk straight through the turnstiles, turn left past the fan merchandise mega-store, and take Escalator West up to Level 2.\n* **Nearest Washrooms**: 15 meters to the right of section D tunnel entrance.\n* **Merchandise Store**: Main atrium opposite Gate A.\n\nWould you like a step-by-step 3D walking path?";
        suggestedActions = ["Start Walking Navigation", "Locate Nearest Washroom", "Find Gate 3"];
      } else if (lower.includes("emergency") || lower.includes("hurt") || lower.includes("police") || lower.includes("medical") || lower.includes("security") || lower.includes("danger") || lower.includes("help") || lower.includes("siren") || lower.includes("evac")) {
        activeAgent = "emergency";
        agentName = "Emergency Response Agent";
        reply = "🚨 **SWISSARENA EMERGENCY CENTER ALERT** 🚨\n\nYour message has been escalated. If you are experiencing an immediate threat or medical crisis, please stay calm and note your exact section, row, and seat:\n\n* **First-aid station**: Located behind Section B entrance (Atrium level).\n* **On-duty Security**: Deploying standard patrols to Section B, Row 5.\n* **Lost Child / Items**: Head directly to the Information Desk at Gate 1.\n\nI have automatically generated a priority assistance ticket for our stadium staff. Emergency service is on standby.";
        suggestedActions = ["Request Medical Escort", "Call Stadium Security", "Track Emergency Ticket"];
      } else if (lower.includes("queue") || lower.includes("crowd") || lower.includes("busy") || lower.includes("wait") || lower.includes("congestion") || lower.includes("ingress") || lower.includes("traffic")) {
        activeAgent = "crowd";
        agentName = "Crowd Intelligence Agent";
        reply = "### Live Crowd Forecast 📊\n\nHere are the active crowd levels at SwissArena right now:\n\n* **Gate B Entrances**: Moderate traffic (Wait time: ~3 mins).\n* **Central Food Atrium**: **High Peak** (Wait time: ~8 mins). I recommend ordering to your seat to completely bypass the lines!\n* **Restrooms (South Wing)**: Low traffic (Wait time: ~1 min).\n\nTraffic is expected to peak 10 minutes before kickoff. Plan accordingly!";
        suggestedActions = ["Bypass Atrium Order to Seat", "View Live Gate Wait Times", "Find Quiet Entrance"];
      } else if (lower.includes("feedback") || lower.includes("complain") || lower.includes("great") || lower.includes("sucks") || lower.includes("review") || lower.includes("excellent") || lower.includes("good")) {
        activeAgent = "feedback";
        agentName = "Feedback Agent";
        reply = "### Feedback Sentiment Engine 📝\n\nThank you for sharing your experience. I have analyzed your comments:\n\n* **Sentiment Detection**: Recognized as valuable spectator feedback.\n* **Action Item**: This has been logged into our smart system under 'Fan Quality of Experience'. Our operators review these live to adjust concessions or security deployment.\n\nIs there anything specific we can improve right now to make your SwissArena matchday perfect?";
        suggestedActions = ["Submit Detail Survey", "Speak to Manager", "View Feedback Dashboard"];
      } else if (lower.includes("predict") || lower.includes("revenue") || lower.includes("demand") || lower.includes("analytics") || lower.includes("occupancy") || lower.includes("forecast") || lower.includes("statistics") || lower.includes("report")) {
        activeAgent = "analytics";
        agentName = "AI Operations Analytics Agent";
        reply = "### AI Operations & Predictions Dashboard 📈\n\nGreetings Admin. Running match-day predictions for Switzerland vs Italy:\n\n* **Attendance Forecast**: 96.5% occupancy (46,320 projected fans).\n* **Food Demand Forecast**: Extreme demand for Gladiator Burgers (approx. 1,420 burgers needed).\n* **Projected Revenue**: CHF 214,500 total (Tickets: CHF 185k, F&B: CHF 29.5k).\n* **Peak Exit Time**: 21:52 CEST. Transit Metro S-Bahn frequency will be doubled.\n\nWould you like me to adjust concession stock levels or update dynamic pricing rules?";
        suggestedActions = ["Deploy Dynamic Pricing", "Authorize Extra Metro Transit", "Export Forecast Report"];
      }

      const clientMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        activeAgent,
        agentName,
        suggestedActions,
      };

      setSessions(prev => prev.map(s => s.id === activeSessionId ? {
        ...s,
        messages: [...s.messages, clientMsg]
      } : s));

      setActiveAgentId(activeAgent);
      setActiveAgentName(agentName);
    } finally {
      setIsLoading(false);
    }
  };

  const handleActionClickInternal = (action: string) => {
    const lowerAction = action.toLowerCase();
    
    // Automatically trigger emergency dispatch if emergency action selected
    if (onAddEmergency && (lowerAction.includes("medical") || lowerAction.includes("security") || lowerAction.includes("emergency") || lowerAction.includes("escort") || lowerAction.includes("assistance"))) {
      let type: 'Medical' | 'Security' | 'Lost Child' | 'Lost Item' | 'Suspicious Activity' = 'Medical';
      if (lowerAction.includes("security") || lowerAction.includes("police") || lowerAction.includes("stadium security")) {
        type = 'Security';
      }
      
      const parsedSeat = seatInfo || "East Stand Row 1 Seat 1";
      const sectionMatch = parsedSeat.match(/(East|West|North|South|VIP|Accessible)/i);
      const section = sectionMatch ? sectionMatch[1] : 'East';
      const rowMatch = parsedSeat.match(/Row\s+(\d+)/i);
      const row = rowMatch ? parseInt(rowMatch[1]) : 1;
      const seatNumMatch = parsedSeat.match(/Seat\s+(\d+)/i);
      const seat = seatNumMatch ? parseInt(seatNumMatch[1]) : 1;

      onAddEmergency(type, `AI Suggested Action Dispatch: ${action}`, section, row, seat);
    }

    // Correct navigation tabs
    if (
      lowerAction.includes("book a seat") ||
      lowerAction.includes("view east stand") ||
      lowerAction.includes("book vip box") ||
      lowerAction.includes("show family sections")
    ) {
      onActionClick("Booking");
    } else if (
      lowerAction.includes("order alpine food") ||
      lowerAction.includes("order alpine burger") ||
      lowerAction.includes("add swiss combo") ||
      lowerAction.includes("order pizza") ||
      lowerAction.includes("show vegan menu") ||
      lowerAction.includes("browse food menu") ||
      lowerAction.includes("bypass atrium")
    ) {
      onActionClick("Food");
    } else if (
      lowerAction.includes("travel") ||
      lowerAction.includes("itinerary") ||
      lowerAction.includes("budget hotels") ||
      lowerAction.includes("metro map") ||
      lowerAction.includes("transit")
    ) {
      onActionClick("Travel");
    } else if (
      lowerAction.includes("medical") ||
      lowerAction.includes("security") ||
      lowerAction.includes("emergency") ||
      lowerAction.includes("stadium staff") ||
      lowerAction.includes("manager") ||
      lowerAction.includes("operations")
    ) {
      onActionClick("Admin");
    } else if (
      lowerAction.includes("navigation") ||
      lowerAction.includes("washroom") ||
      lowerAction.includes("gate 3") ||
      lowerAction.includes("gate wait") ||
      lowerAction.includes("quiet entrance")
    ) {
      onActionClick("Stadium");
    } else {
      handleSendMessage(action);
    }
  };

  const getAgentColor = (agent: string) => {
    switch (agent) {
      case 'travel': return 'from-sky-500 to-indigo-600 text-sky-400 border-sky-500/20';
      case 'food': return 'from-orange-500 to-amber-600 text-orange-400 border-orange-500/20';
      case 'seat': return 'from-emerald-500 to-teal-600 text-emerald-400 border-emerald-500/20';
      case 'navigation': return 'from-purple-500 to-pink-600 text-purple-400 border-purple-500/20';
      case 'crowd': return 'from-indigo-500 to-violet-600 text-indigo-400 border-indigo-500/20';
      case 'emergency': return 'from-rose-600 to-red-700 text-rose-400 border-red-500/40 animate-pulse';
      case 'analytics': return 'from-cyan-500 to-blue-600 text-cyan-400 border-cyan-500/20';
      default: return 'from-slate-700 to-slate-800 text-slate-400 border-slate-700/20';
    }
  };

  // Render Rich Interactive Card depending on context/detected entities in response
  const renderRichInteractiveCard = (msgText: string) => {
    const textLower = msgText.toLowerCase();

    if (textLower.includes("travel guide") || textLower.includes("itinerary")) {
      return (
        <div className="bg-slate-900/60 border border-sky-500/20 rounded-2xl p-4 mt-3 space-y-3 font-sans">
          <div className="flex items-center gap-2 text-sky-400 border-b border-white/5 pb-2">
            <Compass className="w-4 h-4 animate-spin-slow" />
            <span className="text-2xs font-mono font-bold uppercase tracking-wider">Dynamic Swiss Travel Itinerary</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="space-y-1 bg-white/5 p-2 rounded-xl border border-white/5">
              <span className="text-3xs text-slate-400 uppercase font-black">Zurich Airport Express</span>
              <p className="font-bold text-slate-200">S16 / S2 Train</p>
              <p className="text-3xs text-slate-500">Every 10 mins • 12m duration</p>
            </div>
            <div className="space-y-1 bg-white/5 p-2 rounded-xl border border-white/5">
              <span className="text-3xs text-slate-400 uppercase font-black">Metro Shuttle</span>
              <p className="font-bold text-slate-200">Line M4 (SwissArena)</p>
              <p className="text-3xs text-slate-500">Direct gate arrival • Included in Pass</p>
            </div>
          </div>
          <button 
            onClick={() => onActionClick("Travel")}
            className="w-full py-2 bg-sky-500 hover:bg-sky-600 text-slate-950 font-black uppercase text-3xs rounded-xl flex items-center justify-center gap-1 cursor-pointer transition"
          >
            Open Live Travel Navigator <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      );
    }

    if (textLower.includes("food concierge") || textLower.includes("champion combo") || textLower.includes("burger")) {
      return (
        <div className="bg-slate-900/60 border border-orange-500/20 rounded-2xl p-4 mt-3 space-y-3 font-sans">
          <div className="flex items-center gap-2 text-orange-400 border-b border-white/5 pb-2">
            <Utensils className="w-4 h-4" />
            <span className="text-2xs font-mono font-bold uppercase tracking-wider">Gladiator Seat Ordering</span>
          </div>
          <div className="flex items-center gap-3 bg-white/5 p-2 rounded-xl border border-white/5">
            <div className="w-12 h-12 rounded-lg bg-orange-500/20 flex items-center justify-center text-xl text-orange-400 shrink-0 font-bold border border-orange-500/10">
              🍔
            </div>
            <div className="text-left">
              <p className="font-black text-xs text-slate-100">The Swiss Champion Combo</p>
              <p className="text-3xs text-slate-400 leading-relaxed">Gladiator Burger + Swiss Cola + Alpine Fries</p>
              <p className="font-mono font-black text-2xs text-orange-400 mt-1">CHF 22.00 <span className="text-slate-500 line-through text-3xs ml-1">CHF 26.50</span></p>
            </div>
          </div>
          <button 
            onClick={() => onActionClick("Food")}
            className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-slate-950 font-black uppercase text-3xs rounded-xl flex items-center justify-center gap-1 cursor-pointer transition"
          >
            Browse Food & Pre-Order <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      );
    }

    if (textLower.includes("seating explorer") || textLower.includes("vip stand") || textLower.includes("seat")) {
      return (
        <div className="bg-slate-900/60 border border-emerald-500/20 rounded-2xl p-4 mt-3 space-y-3 font-sans">
          <div className="flex items-center gap-2 text-emerald-400 border-b border-white/5 pb-2">
            <Award className="w-4 h-4" />
            <span className="text-2xs font-mono font-bold uppercase tracking-wider">Interactive SeatServe Radar</span>
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-2xs font-bold border-b border-white/5 pb-1">
              <span className="text-slate-400">Current Assigned Seat:</span>
              <span className="text-slate-100 font-mono font-black">{seatInfo || "East Stand Row 3 Seat 12"}</span>
            </div>
            <div className="flex justify-between text-2xs font-bold pt-0.5">
              <span className="text-slate-400">View Sighting Quality:</span>
              <span className="text-emerald-400 font-black flex items-center gap-0.5">⭐⭐⭐⭐⭐ (Perfect Angle)</span>
            </div>
          </div>
          <button 
            onClick={() => onActionClick("Booking")}
            className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black uppercase text-3xs rounded-xl flex items-center justify-center gap-1 cursor-pointer transition"
          >
            Launch Stadium Seating Map <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      );
    }

    if (textLower.includes("parking Lot") || textLower.includes("ev chargers") || textLower.includes("parking")) {
      return (
        <div className="bg-slate-900/60 border border-slate-700/55 rounded-2xl p-4 mt-3 space-y-3 font-sans">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2 text-slate-300">
              <Car className="w-4 h-4" />
              <span className="text-2xs font-mono font-bold uppercase tracking-wider">Lot Ingress & Parking Feed</span>
            </div>
            <span className="text-3xs text-emerald-500 font-mono font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">LIVE</span>
          </div>
          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-3xs text-slate-400 uppercase font-black mb-1">
                <span>Sector A (VIP)</span>
                <span>98% FULL</span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                <div className="bg-rose-500 h-full rounded-full" style={{ width: '98%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-3xs text-slate-400 uppercase font-black mb-1">
                <span>Sector C (General)</span>
                <span>41% OCCUPIED</span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '41%' }} />
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (textLower.includes("weather") || textLower.includes("roof") || textLower.includes("temp")) {
      return (
        <div className="bg-slate-900/60 border border-amber-500/20 rounded-2xl p-4 mt-3 space-y-3 font-sans">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2 text-amber-400">
              <CloudSun className="w-4 h-4" />
              <span className="text-2xs font-mono font-bold uppercase tracking-wider">Weather & Roof Telemetry</span>
            </div>
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="bg-white/5 p-2 rounded-xl">
              <span className="text-4xs text-slate-400 uppercase font-bold block">TEMP</span>
              <span className="font-extrabold text-slate-100">22°C</span>
            </div>
            <div className="bg-white/5 p-2 rounded-xl">
              <span className="text-4xs text-slate-400 uppercase font-bold block">RAIN</span>
              <span className="font-extrabold text-emerald-400">5%</span>
            </div>
            <div className="bg-white/5 p-2 rounded-xl">
              <span className="text-4xs text-slate-400 uppercase font-bold block">ROOF</span>
              <span className="font-extrabold text-amber-400">OPEN</span>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  // Build the complete interface markup
  const chatUI = (
    <div className={`flex flex-col h-full bg-white dark:bg-slate-950 rounded-[32px] overflow-hidden ${isFullscreen ? '' : 'border border-slate-200 dark:border-slate-850/80 shadow-2xl'}`}>
      
      {/* CHAT HEADER */}
      <div 
        onMouseDown={handleDragStart}
        className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200/50 dark:border-slate-850/60 cursor-move select-none shrink-0"
      >
        <div className="flex items-center gap-3 text-left">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#2E7D32] to-emerald-400 flex items-center justify-center text-white font-black shadow-lg shadow-emerald-500/10 shrink-0">
            <Sparkles className="w-5 h-5 animate-pulse text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">SwissArena AI OS</h3>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <p className="text-4xs text-slate-400 font-mono font-bold uppercase tracking-wider mt-0.5">Multi-Agent Orchestrator Network</p>
          </div>
        </div>

        {/* Window controls if floating */}
        <div className="flex items-center gap-2" onMouseDown={e => e.stopPropagation()}>
          <button 
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-350 rounded-xl transition cursor-pointer"
            title="Minimize"
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>
          {isFloating && (
            <button 
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-350 rounded-xl transition cursor-pointer"
              title="Fullscreen"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
          {isFloating && (
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1.5 bg-rose-500/15 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl transition cursor-pointer"
              title="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* SIDEBAR: CONVERSATION HISTORY & SYSTEM STATE (Desktop view only when space permits) */}
        {(!isFloating || isFullscreen || size.width > 560) && (
          <div className="w-64 bg-slate-50/50 dark:bg-slate-950 border-r border-slate-200/50 dark:border-slate-850/60 flex flex-col shrink-0">
            
            {/* SEARCH HISTORY */}
            <div className="p-4 border-b border-slate-200/30 dark:border-slate-850/20">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchHistoryQuery}
                  onChange={(e) => setSearchHistoryQuery(e.target.value)}
                  placeholder="Search Chat History..."
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-3xs focus:outline-none"
                />
              </div>
            </div>

            {/* SESSIONS LIST */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              <button
                onClick={createNewSession}
                className="w-full py-2 bg-gradient-to-r from-[#2E7D32] to-emerald-600 text-white font-extrabold text-3xs uppercase tracking-wider rounded-xl shadow-md transition cursor-pointer flex items-center justify-center gap-1.5 mb-3"
              >
                <Plus className="w-3.5 h-3.5" /> Start New Chat
              </button>

              <div className="space-y-1">
                <span className="text-4xs text-slate-400 uppercase tracking-widest font-bold block px-2 mb-2">Previous Logs</span>
                {sessions
                  .filter(s => s.title.toLowerCase().includes(searchHistoryQuery.toLowerCase()))
                  .map((session) => {
                    const isActive = session.id === activeSessionId;
                    const isEditing = editingSessionId === session.id;
                    return (
                      <div
                        key={session.id}
                        onClick={() => setActiveSessionId(session.id)}
                        className={`group flex items-center justify-between p-2 rounded-xl text-3xs font-extrabold transition cursor-pointer ${
                          isActive 
                            ? 'bg-[#2E7D32]/10 dark:bg-[#2E7D32]/15 text-[#2E7D32] dark:text-emerald-400' 
                            : 'text-slate-600 dark:text-slate-450 hover:bg-slate-100/50 dark:hover:bg-slate-900/40'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate flex-1 mr-2">
                          <MessageSquare className="w-3.5 h-3.5 shrink-0 text-slate-400 group-hover:text-current" />
                          {isEditing ? (
                            <input
                              type="text"
                              value={editSessionTitle}
                              onChange={(e) => setEditSessionTitle(e.target.value)}
                              onBlur={() => saveRenameSession(session.id)}
                              onKeyDown={(e) => e.key === 'Enter' && saveRenameSession(session.id)}
                              onClick={e => e.stopPropagation()}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded px-1 text-slate-800 dark:text-slate-200 outline-none"
                              autoFocus
                            />
                          ) : (
                            <span className="truncate">{session.title}</span>
                          )}
                        </div>

                        {/* Session Actions */}
                        {!isEditing && (
                          <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 shrink-0">
                            <button
                              onClick={(e) => startRenameSession(session.id, session.title, e)}
                              className="p-1 hover:bg-white dark:hover:bg-slate-800 rounded text-slate-400 hover:text-current"
                              title="Rename"
                            >
                              <Edit2 className="w-2.5 h-2.5" />
                            </button>
                            <button
                              onClick={(e) => deleteSession(session.id, e)}
                              className="p-1 hover:bg-white dark:hover:bg-slate-800 rounded text-slate-400 hover:text-rose-500"
                              title="Delete"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* TELEMETRY STATE */}
            <div className="p-4 border-t border-slate-200/30 dark:border-slate-850/20 space-y-2">
              <span className="text-4xs text-slate-400 uppercase tracking-widest font-black block">Active Router Node</span>
              <div className="flex items-center gap-2 text-3xs font-bold text-slate-700 dark:text-slate-350">
                <span className={`w-2 h-2 rounded-full bg-emerald-500 animate-ping`} />
                <span>Agent: <strong className="text-slate-900 dark:text-white uppercase font-mono">{activeAgentId}</strong></span>
              </div>
            </div>
          </div>
        )}

        {/* MAIN CHAT AREA */}
        <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-950">
          
          {/* MESSAGES LOG */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
            <AnimatePresence initial={false}>
              {messages.map((m) => {
                const isAssistant = m.role === 'assistant';
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`flex gap-3.5 max-w-[85%] ${isAssistant ? 'self-start text-left mr-auto' : 'self-end text-left ml-auto flex-row-reverse'}`}
                  >
                    {/* Avatar */}
                    <div className={`w-8.5 h-8.5 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm ${
                      isAssistant 
                        ? 'bg-gradient-to-tr from-[#2E7D32] to-emerald-400' 
                        : 'bg-slate-700 dark:bg-slate-800'
                    }`}>
                      {isAssistant ? <Bot className="w-4 h-4 text-white" /> : <User className="w-4 h-4 text-white" />}
                    </div>

                    {/* Bubble Content */}
                    <div className="space-y-1">
                      {isAssistant && m.agentName && (
                        <span className="text-4xs font-mono font-bold text-[#2E7D32] dark:text-emerald-400 uppercase tracking-wider block">
                          🤖 {m.agentName}
                        </span>
                      )}
                      
                      <div className={`p-4 rounded-2xl text-xs leading-relaxed font-medium font-sans ${
                        isAssistant 
                          ? 'bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-850/40 rounded-tl-none' 
                          : 'bg-[#2E7D32] text-white rounded-tr-none'
                      }`}>
                        {/* Render simple markdown conversion for lines */}
                        <div className="space-y-2 whitespace-pre-wrap">
                          {m.text.split('\n').map((line, i) => {
                            if (line.startsWith('### ')) {
                              return <h4 key={i} className="text-xs font-black uppercase text-slate-950 dark:text-white mt-2 pb-1 border-b border-white/5">{line.replace('### ', '')}</h4>;
                            }
                            if (line.startsWith('* **') || line.startsWith('- **')) {
                              // Bold lists
                              return <p key={i} className="pl-2 font-semibold">🔹 {line.replace(/^[*-]\s+\*\*/, '').replace(/\*\*/, '')}</p>;
                            }
                            if (line.startsWith('*') || line.startsWith('-')) {
                              return <p key={i} className="pl-4">🔸 {line.replace(/^[*-]\s+/, '')}</p>;
                            }
                            return <p key={i}>{line}</p>;
                          })}
                        </div>

                        {/* Rich interactive custom cards */}
                        {isAssistant && renderRichInteractiveCard(m.text)}
                      </div>

                      {/* Timestamp & feedback buttons */}
                      <div className="flex items-center justify-between text-4xs text-slate-400 font-bold px-1 mt-0.5">
                        <span>{m.timestamp}</span>
                        {isAssistant && (
                          <div className="flex items-center gap-1.5">
                            <button className="hover:text-[#2E7D32] transition" title="Copy response">Copy</button>
                            <span>•</span>
                            <button className="hover:text-[#2E7D32] transition" title="Regenerate">Retry</button>
                          </div>
                        )}
                      </div>

                      {/* Suggested quick chips */}
                      {isAssistant && m.suggestedActions && m.suggestedActions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-2 max-w-full">
                          {m.suggestedActions.map((action, ai) => (
                            <button
                              key={ai}
                              onClick={() => handleActionClickInternal(action)}
                              className="px-3 py-1 bg-slate-100 hover:bg-[#2E7D32]/10 dark:bg-slate-900 dark:hover:bg-[#2E7D32]/15 text-slate-600 hover:text-[#2E7D32] dark:text-slate-350 border border-slate-200/50 dark:border-slate-800 hover:border-[#2E7D32]/30 rounded-full text-3xs font-extrabold cursor-pointer transition duration-150"
                            >
                              {action}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* TYPING STATUS */}
            {isLoading && (
              <div className="flex gap-3.5 self-start text-left max-w-[85%] animate-pulse">
                <div className="w-8.5 h-8.5 rounded-xl bg-gradient-to-tr from-[#2E7D32] to-emerald-400 flex items-center justify-center text-white shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="space-y-1">
                  <span className="text-4xs font-mono font-bold text-slate-400 uppercase block">Routing Request...</span>
                  <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-2xl rounded-tl-none border border-slate-100 dark:border-slate-850/40 text-xs text-slate-400 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#2E7D32] rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-[#2E7D32] rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-[#2E7D32] rounded-full animate-bounce [animation-delay:0.4s]" />
                    <span className="font-semibold text-3xs">Consulting SwissArena Telemetry Array...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* INPUT FORM PANEL */}
          <div className="p-4 border-t border-slate-200/50 dark:border-slate-850/60 shrink-0 bg-slate-50/20 dark:bg-slate-950/20">
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                required
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask about seat views, dynamic menu preorders, travel routes, or parking..."
                className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 outline-none focus:border-[#2E7D32]/40"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className="p-3 bg-[#2E7D32] hover:bg-emerald-600 disabled:bg-slate-200 dark:disabled:bg-slate-800 text-white disabled:text-slate-400 rounded-2xl shadow-md transition cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>
      </div>

      {/* Resize handle if floating & on desktop */}
      {isFloating && !isFullscreen && (
        <div 
          onMouseDown={handleResizeStart}
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize flex items-end justify-end p-0.5"
          title="Resize widget"
        >
          <svg width="8" height="8" viewBox="0 0 8 8" className="text-slate-400 hover:text-[#2E7D32]">
            <line x1="6" y1="0" x2="6" y2="6" stroke="currentColor" strokeWidth="1.5" />
            <line x1="0" y1="6" x2="6" y2="6" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
      )}

    </div>
  );

  // If floating mode, render with absolute overlay controls
  if (isFloating) {
    return (
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 pointer-events-none">
        
        {/* CHAT FAB TOGGLE BUTTON */}
        <button
          onClick={() => {
            setIsOpen(!isOpen);
            setIsMinimized(false);
          }}
          className="pointer-events-auto p-4 bg-[#2E7D32] hover:bg-emerald-600 text-white rounded-full shadow-2xl transition duration-300 hover:scale-105 active:scale-95 flex items-center justify-center gap-2 cursor-pointer border border-emerald-500/20"
          title="Matchday Assistant AI"
        >
          <Sparkles className="w-5 h-5 text-white animate-pulse" />
          <span className="text-xs font-black uppercase tracking-wider pr-1">Ask SwissArena AI</span>
        </button>

        {/* DRAGGABLE / RESIZABLE FLOATING WINDOW CONTAINER */}
        <AnimatePresence>
          {isOpen && !isMinimized && (
            <motion.div
              ref={containerRef}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              style={
                isFullscreen 
                  ? {
                      position: 'fixed',
                      top: '20px',
                      left: '20px',
                      right: '20px',
                      bottom: '20px',
                      width: 'calc(100vw - 40px)',
                      height: 'calc(100vh - 40px)',
                      zIndex: 9999
                    }
                  : {
                      position: 'fixed',
                      bottom: '84px',
                      right: '24px',
                      width: `${size.width}px`,
                      height: `${size.height}px`,
                    }
              }
              className="pointer-events-auto select-none"
            >
              {chatUI}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    );
  }

  // Otherwise, default to inline workspace mode
  return (
    <div id="ai-assistant-container" className="grid grid-cols-1 gap-8 h-[calc(100vh-180px)] select-none">
      {chatUI}
    </div>
  );
}
