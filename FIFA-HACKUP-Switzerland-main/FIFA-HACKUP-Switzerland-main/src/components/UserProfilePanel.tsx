import React, { useState } from 'react';
import { RegisteredUser, FoodOrder } from '../types';
import { 
  User, 
  Mail, 
  Phone, 
  Globe, 
  Lock, 
  Eye, 
  EyeOff, 
  Award, 
  Ticket, 
  Utensils, 
  Settings, 
  LogOut, 
  Compass, 
  ChevronRight, 
  CheckCircle,
  QrCode
} from 'lucide-react';

interface UserProfilePanelProps {
  currentUser: RegisteredUser | null;
  setCurrentUser: (user: RegisteredUser | null) => void;
  users: RegisteredUser[];
  setUsers: (users: RegisteredUser[]) => void;
  foodOrders: FoodOrder[];
  ticketId: string;
  seatInfo: string;
  onNavigateToTab: (tab: any) => void;
}

export default function UserProfilePanel({
  currentUser,
  setCurrentUser,
  users,
  setUsers,
  foodOrders,
  ticketId,
  seatInfo,
  onNavigateToTab
}: UserProfilePanelProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  
  // Login form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotPasswordStep, setForgotPasswordStep] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [loginError, setLoginError] = useState('');
  
  // Registration form states
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regCountry, setRegCountry] = useState('Switzerland');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regError, setRegError] = useState('');

  // Tab inside Profile
  const [profileSubTab, setProfileSubTab] = useState<'Dashboard' | 'Tickets' | 'Orders' | 'Settings'>('Dashboard');

  // Handle Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!loginEmail || !loginPassword) {
      setLoginError('Please supply both your email address and password.');
      return;
    }

    const matched = users.find(u => u.email.toLowerCase() === loginEmail.toLowerCase());
    
    if (!matched) {
      setLoginError('No matching SwissArena account found with this email.');
      return;
    }

    if (matched.status === 'Suspended') {
      setLoginError('This account is suspended due to matchday security violation. Please coordinate with stewards.');
      return;
    }

    // Success
    const updatedUsers = users.map(u => u.id === matched.id ? { ...u, loginCount: u.loginCount + 1 } : u);
    setUsers(updatedUsers);
    
    const loggedUser: RegisteredUser = {
      ...matched,
      loginCount: matched.loginCount + 1
    };
    
    setCurrentUser(loggedUser);
  };

  // Handle Registration
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');

    if (!regFullName || !regEmail || !regMobile || !regPassword) {
      setRegError('Please fill out all mandatory fields marked with an asterisk (*).');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setRegError('Passwords do not match. Please verify your credentials.');
      return;
    }

    const emailExists = users.some(u => u.email.toLowerCase() === regEmail.toLowerCase());
    if (emailExists) {
      setRegError('An account with this email address is already registered.');
      return;
    }

    // Create and save
    const newUser: RegisteredUser = {
      id: 'USR' + Math.floor(Math.random() * 90000 + 10000),
      fullName: regFullName,
      email: regEmail,
      mobile: regMobile,
      country: regCountry,
      status: 'Active',
      registrationDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      loginCount: 1
    };

    setUsers([...users, newUser]);
    setCurrentUser(newUser);
  };

  // Profile update settings
  const [settingsMobile, setSettingsMobile] = useState(currentUser?.mobile || '');
  const [settingsCountry, setSettingsCountry] = useState(currentUser?.country || '');
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  const handleUpdateSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const updatedUser = {
      ...currentUser,
      mobile: settingsMobile,
      country: settingsCountry
    };

    const updatedUsersList = users.map(u => u.id === currentUser.id ? updatedUser : u);
    setUsers(updatedUsersList);
    setCurrentUser(updatedUser);
    setSettingsSuccess(true);
    setTimeout(() => setSettingsSuccess(false), 4000);
  };

  // Dynamic user specific orders
  const userOrders = foodOrders.filter(order => {
    // If logged in, match by name or phone or standard ticket
    if (!currentUser) return false;
    return order.customerName.toLowerCase() === currentUser.fullName.toLowerCase() || 
           order.phone === currentUser.mobile ||
           order.ticketId === ticketId;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* 1. GUEST / AUTHENTICATION PORTAL SCREEN */}
      {!currentUser ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center justify-center py-6 animate-fade-in">
          
          {/* Pitch Info Left Panel */}
          <div className="lg:col-span-5 space-y-6 text-left hidden lg:block">
            <div className="space-y-2">
              <span className="text-[10px] font-black text-[#2E7D32] dark:text-[#66BB6A] uppercase tracking-widest block">SWISSARENA FAN NETWORK</span>
              <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">YOUR DIGITAL PORTAL TO THE FIFA MATCHDAY</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Unlock automated in-seat catering, dynamic S-Bahn travel trackers, and VIP stadium seating recommendations with a single centralized account.
              </p>
            </div>

            <div className="space-y-4">
              {[
                { title: 'In-Seat Direct Concessions', desc: 'Place orders to your specific gate and seat. Tracks runner GPS in real-time.', icon: Utensils },
                { title: 'Dynamic Ticket Wallet', desc: 'Secure high-fidelity QR codes automatically synced with arena turnstile nodes.', icon: Ticket },
                { title: 'Match-Day Loyalty Points', desc: 'Earn stadium multiplier points for early turnstile check-ins and eco commutes.', icon: Award }
              ].map((benefit, i) => {
                const Icon = benefit.icon;
                return (
                  <div key={i} className="flex gap-4 items-start bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/60">
                    <div className="p-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white">{benefit.title}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-normal">{benefit.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Login/Sign Up Box Right Panel */}
          <div className="lg:col-span-7 bg-white/60 dark:bg-slate-950/40 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-[32px] p-6 md:p-8 shadow-2xl space-y-6 text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#2E7D32]/10 blur-3xl pointer-events-none rounded-full" />
            
            {/* Header / Tabs */}
            <div className="flex justify-between items-center border-b border-slate-200/50 dark:border-slate-800/60 pb-4">
              <div>
                <span className="text-[9px] font-bold uppercase text-[#2E7D32] tracking-widest block">SECURE CREDENTIALS</span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                  {isSignUp ? 'Create Fan Profile' : 'Sign In To Switzerland 2026'}
                </h3>
              </div>
              <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                <button
                  onClick={() => { setIsSignUp(false); setForgotPasswordStep(false); }}
                  className={`px-3.5 py-1.5 text-3xs font-black uppercase rounded-lg transition cursor-pointer ${!isSignUp && !forgotPasswordStep ? 'bg-[#2E7D32] text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
                >
                  Login
                </button>
                <button
                  onClick={() => { setIsSignUp(true); setForgotPasswordStep(false); }}
                  className={`px-3.5 py-1.5 text-3xs font-black uppercase rounded-lg transition cursor-pointer ${isSignUp ? 'bg-[#2E7D32] text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
                >
                  Register
                </button>
              </div>
            </div>

            {/* FORGOT PASSWORD OVERLAY FORM */}
            {forgotPasswordStep ? (
              <div className="space-y-4 animate-fade-in text-xs">
                <p className="text-xs text-slate-500 leading-relaxed">
                  Enter your registered email address below. We will simulate sending a FIFA One-Time-Password (OTP) to restore your credentials.
                </p>
                <div className="space-y-1">
                  <label htmlFor="forgot-email" className="font-extrabold text-slate-400 uppercase text-3xs tracking-wider block">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      id="forgot-email"
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="reto.gasser@zuerich.ch"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#2E7D32] text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => {
                      if (!forgotEmail) { alert('Please enter your email.'); return; }
                      alert(`Simulation: Secure reset link sent to ${forgotEmail}. Please check your inbox (or local spam filter).`);
                      setForgotPasswordStep(false);
                    }}
                    className="flex-1 py-2.5 bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-extrabold rounded-xl transition cursor-pointer text-center"
                  >
                    Request OTP Code
                  </button>
                  <button
                    onClick={() => setForgotPasswordStep(false)}
                    className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-200 font-bold rounded-xl transition cursor-pointer text-center"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : isSignUp ? (
              
              /* SIGN-UP FORM */
              <form onSubmit={handleRegister} className="space-y-4 text-xs">
                {regError && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-500 p-3 rounded-xl font-bold text-3xs">
                    ⚠️ {regError}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="reg-name" className="font-extrabold text-slate-400 uppercase text-3xs tracking-wider block">Full Name *</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        id="reg-name"
                        type="text"
                        required
                        value={regFullName}
                        onChange={(e) => setRegFullName(e.target.value)}
                        placeholder="Marcus Vance"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#2E7D32] text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="reg-email" className="font-extrabold text-slate-400 uppercase text-3xs tracking-wider block">Email Address *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        id="reg-email"
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="marcus.vance@fifa.com"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#2E7D32] text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="reg-mobile" className="font-extrabold text-slate-400 uppercase text-3xs tracking-wider block">Mobile Number *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        id="reg-mobile"
                        type="text"
                        required
                        value={regMobile}
                        onChange={(e) => setRegMobile(e.target.value)}
                        placeholder="+41 79 123 4567"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#2E7D32] text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="reg-country" className="font-extrabold text-slate-400 uppercase text-3xs tracking-wider block">Home Country</label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        id="reg-country"
                        type="text"
                        value={regCountry}
                        onChange={(e) => setRegCountry(e.target.value)}
                        placeholder="Switzerland"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#2E7D32] text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="reg-pass" className="font-extrabold text-slate-400 uppercase text-3xs tracking-wider block">Password *</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        id="reg-pass"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#2E7D32] text-slate-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="reg-confirm" className="font-extrabold text-slate-400 uppercase text-3xs tracking-wider block">Confirm Password *</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        id="reg-confirm"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#2E7D32] text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-black text-xs uppercase tracking-wider rounded-xl transition shadow-lg shadow-emerald-950/20 cursor-pointer pt-3.5 pb-3.5 mt-2"
                >
                  Create My SwissArena Account
                </button>
              </form>
            ) : (
              
              /* LOGIN FORM */
              <form onSubmit={handleLogin} className="space-y-5 text-xs">
                {loginError && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-500 p-3 rounded-xl font-bold text-3xs">
                    ⚠️ {loginError}
                  </div>
                )}

                <div className="space-y-1">
                  <label htmlFor="login-email" className="font-extrabold text-slate-400 uppercase text-3xs tracking-wider block">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="claudia.alpin@glarus.ch"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#2E7D32] text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label htmlFor="login-pass" className="font-extrabold text-slate-400 uppercase text-3xs tracking-wider block">Password</label>
                    <button
                      type="button"
                      onClick={() => setForgotPasswordStep(true)}
                      className="text-3xs font-black text-[#2E7D32] hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      id="login-pass"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#2E7D32] text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 font-bold text-slate-550 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 text-[#2E7D32] border-slate-300 rounded focus:ring-[#2E7D32]"
                    />
                    Remember my credentials
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-black text-xs uppercase tracking-wider rounded-xl transition shadow-lg shadow-emerald-950/20 cursor-pointer pt-3.5 pb-3.5 mt-2"
                >
                  Authorize Secure Session
                </button>
              </form>
            )}

            <div className="text-3xs text-slate-400 leading-normal text-center border-t border-slate-200/50 dark:border-slate-800/60 pt-4">
              Authorized credentials provide hardware-validated access keys to VIP boxes, standard stands, and digital token transfers. Swiss Arena Security Node is fully compliant with encryption directives.
            </div>
          </div>
        </div>
      ) : (
        
        /* 2. PERSONALIZED REGISTERED USER PROFILE SYSTEM */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left animate-fade-in">
          
          {/* PROFILE CARD LEFT RAIL */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-3xl p-6 shadow-md relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-20 bg-gradient-to-r from-emerald-600 to-teal-500" />
              
              <div className="relative pt-6 flex flex-col items-center text-center space-y-3">
                <div className="w-20 h-20 rounded-full border-4 border-white dark:border-slate-900 bg-emerald-100 flex items-center justify-center text-[#2E7D32] font-black text-3xl shadow-sm uppercase select-none">
                  {currentUser.fullName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight">{currentUser.fullName}</h3>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{currentUser.id}</span>
                </div>

                <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-3xs font-black uppercase rounded-full tracking-wider">
                  Validated Fan Profile
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-900 text-xs font-semibold mt-6 pt-2">
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-400">Email Address</span>
                  <span className="text-slate-800 dark:text-slate-300 truncate max-w-[180px]">{currentUser.email}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-400">Mobile Phone</span>
                  <span className="text-slate-800 dark:text-slate-300">{currentUser.mobile}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-400">Home Nation</span>
                  <span className="text-slate-800 dark:text-slate-300 uppercase tracking-wide">{currentUser.country}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-400">Logins count</span>
                  <span className="font-mono font-bold text-emerald-500">{currentUser.loginCount}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  if (confirm('Disconnect matchday session? Your ticket reference and local cart remains intact.')) {
                    setCurrentUser(null);
                  }
                }}
                className="w-full mt-6 py-2.5 border border-red-200 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 text-xs font-extrabold uppercase rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-4 h-4" />
                Sign Out Of Session
              </button>
            </div>

            {/* QUICK ACTIONS CARD */}
            <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest block">Explore SwissArena</span>
              <div className="space-y-2">
                {[
                  { label: 'Re-open 3D Ticket Booking', tab: 'Booking', color: 'bg-emerald-500/10 text-emerald-600' },
                  { label: 'Browse Food Concessions', tab: 'Food', color: 'bg-indigo-500/10 text-indigo-600' },
                  { label: 'S-Bahn Travel Navigator', tab: 'Travel', color: 'bg-blue-500/10 text-blue-600' },
                  { label: 'Consult AI Smart Companion', tab: 'AI', color: 'bg-violet-500/10 text-violet-600' }
                ].map((act, idx) => (
                  <button
                    key={idx}
                    onClick={() => onNavigateToTab(act.tab)}
                    className="w-full p-2.5 rounded-xl border border-slate-100 dark:border-slate-900 hover:bg-slate-50 dark:hover:bg-slate-900/40 transition flex items-center justify-between text-left cursor-pointer"
                  >
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{act.label}</span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* DYNAMIC DASHBOARD CONTENT ON RIGHT */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Nav Header inside user profile tab */}
            <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1.5 rounded-2xl border border-slate-200/20 dark:border-slate-800/20 max-w-lg">
              {[
                { id: 'Dashboard', label: 'Dashboard', icon: Compass },
                { id: 'Tickets', label: 'My Digital Ticket', icon: Ticket },
                { id: 'Orders', label: 'Food Trackings', icon: Utensils },
                { id: 'Settings', label: 'Profile Settings', icon: Settings }
              ].map((sub) => {
                const Icon = sub.icon;
                return (
                  <button
                    key={sub.id}
                    onClick={() => setProfileSubTab(sub.id as any)}
                    className={`flex-1 py-2 rounded-xl text-3xs font-black uppercase tracking-wider transition cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1.5 ${
                      profileSubTab === sub.id
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{sub.label}</span>
                  </button>
                );
              })}
            </div>

            {/* SUB-TAB 1: LOYALTY & DASHBOARD STATS */}
            {profileSubTab === 'Dashboard' && (
              <div className="space-y-6 animate-fade-in text-xs">
                {/* WELCOME LOYALTY CARD */}
                <div className="bg-gradient-to-r from-slate-950 to-[#1B5E20] border border-[#2E7D32]/30 rounded-3xl p-6 text-white shadow-xl space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest block">MATCHDAY LOYALTY ENGINE</span>
                      <h4 className="text-xl font-black uppercase mt-1">SWISS GOLD LEVEL PASS</h4>
                    </div>
                    <Award className="w-10 h-10 text-yellow-400 animate-pulse" />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between font-bold text-3xs text-emerald-300">
                      <span>LEVEL PROGRESSION</span>
                      <span>1,240 XP OF 1,500 XP (GOLD MEDAL TIER)</span>
                    </div>
                    <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400 rounded-full w-[82.6%]" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-2">
                    <div className="bg-white/5 border border-white/10 p-3 rounded-2xl text-center">
                      <span className="text-[10px] text-emerald-300 font-extrabold uppercase tracking-wider block">XP Balance</span>
                      <span className="text-lg font-black font-mono">1,240</span>
                    </div>
                    <div className="bg-white/5 border border-white/10 p-3 rounded-2xl text-center">
                      <span className="text-[10px] text-emerald-300 font-extrabold uppercase tracking-wider block">Match Visited</span>
                      <span className="text-lg font-black font-mono">3</span>
                    </div>
                    <div className="bg-white/5 border border-white/10 p-3 rounded-2xl text-center">
                      <span className="text-[10px] text-emerald-300 font-extrabold uppercase tracking-wider block">F&B Combos</span>
                      <span className="text-lg font-black font-mono">4</span>
                    </div>
                  </div>
                </div>

                {/* HISTORIC OVERVIEWS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-5 space-y-3">
                    <h4 className="font-extrabold text-slate-800 dark:text-white uppercase tracking-wider text-[10px]">RECENTLY RESERVED STANDS</h4>
                    {seatInfo ? (
                      <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl">
                        <div className="w-9 h-9 rounded-lg bg-[#2E7D32]/10 text-[#2E7D32] flex items-center justify-center font-black">
                          {seatInfo.charAt(0)}
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-900 dark:text-white">Active Stadium Seat Booking</p>
                          <p className="text-[10px] text-slate-450 font-bold">{seatInfo} (Ticket: #{ticketId || '940294'})</p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6 text-slate-450 font-semibold">
                        No active seats bookmarked. Hit "Seats" to book live.
                      </div>
                    )}
                  </div>

                  <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-5 space-y-3">
                    <h4 className="font-extrabold text-slate-800 dark:text-white uppercase tracking-wider text-[10px]">ACTIVE CONCESSIONS TRACKING</h4>
                    {userOrders.length > 0 ? (
                      <div className="space-y-2">
                        {userOrders.slice(0, 2).map((ord) => (
                          <div key={ord.id} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900 p-2.5 rounded-xl border border-slate-100 dark:border-slate-905">
                            <div>
                              <p className="font-bold text-slate-800 dark:text-white">Order #{ord.id}</p>
                              <p className="text-3xs text-slate-400">Total: CHF {ord.totalPrice}</p>
                            </div>
                            <span className="px-2 py-0.5 bg-yellow-100 dark:bg-yellow-950/30 text-yellow-600 text-4xs font-black uppercase rounded-lg">
                              {ord.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-6 text-slate-450 font-semibold">
                        No active concession orders tracking.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 2: HIGH FIDELITY DIGITAL TICKET */}
            {profileSubTab === 'Tickets' && (
              <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[32px] p-6 shadow-xl space-y-6 animate-fade-in">
                <div className="border-b border-slate-100 dark:border-slate-900 pb-4">
                  <h4 className="font-extrabold text-slate-900 dark:text-white uppercase text-xs tracking-wider">YOUR SECURE SWISS DIGITAL SMART TICKET</h4>
                  <p className="text-3xs text-slate-450 font-bold uppercase mt-1">FIFA WORLD CUP ZURICH - SWISSARENA STAGE</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                  
                  {/* Left QR Area */}
                  <div className="md:col-span-5 flex flex-col items-center p-4 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-200/40 dark:border-slate-800/60 relative overflow-hidden">
                    <div className="p-3 bg-white dark:bg-slate-950 rounded-2xl shadow-md border border-slate-100 dark:border-slate-900">
                      <QrCode className="w-36 h-36 text-slate-900 dark:text-white" />
                    </div>
                    <span className="text-[9px] font-mono font-bold text-slate-500 mt-3 tracking-widest">#{ticketId || '98402194'}</span>
                    
                    <span className="mt-2 text-[8px] font-black uppercase tracking-wider text-emerald-500 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Encrypted Steward Key
                    </span>
                  </div>

                  {/* Right Ticket Info area */}
                  <div className="md:col-span-7 space-y-4 text-xs">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-2xl">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">ASSIGNED BLOCK</span>
                        <p className="text-sm font-extrabold text-slate-800 dark:text-white mt-1">
                          {seatInfo ? seatInfo.split(',')[0] : 'North Supporter Stand'}
                        </p>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-2xl">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">SEATING LOCATION</span>
                        <p className="text-sm font-extrabold text-slate-800 dark:text-white mt-1">
                          {seatInfo ? seatInfo.split(',').slice(1).join(',') : 'Row B, Seat 21'}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 text-[11px] leading-normal font-semibold text-slate-500">
                      <p>● **Assigned Turnstile Portal**: Gate Gate Terminus 2 North Entrance.</p>
                      <p>● **Fast-track Transit access**: Shows S-Bahn ticket checkers this screen to claim Swiss eco free rail.</p>
                      <p>● **Gates opening**: Exactly 120 minutes prior to official kick-off.</p>
                    </div>

                    <button
                      onClick={() => {
                        alert('Secure high-fidelity vector PDF ticket downloaded. Present barcode to arena Turnstiles.');
                      }}
                      className="w-full py-3 bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-extrabold rounded-xl transition cursor-pointer text-center uppercase tracking-wider"
                    >
                      Download Vector PDF Ticket
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 3: ACTIVE FOOD TRACKING AND HISTORY */}
            {profileSubTab === 'Orders' && (
              <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[32px] p-6 shadow-xl space-y-4 animate-fade-in text-xs">
                <div className="border-b border-slate-100 dark:border-slate-900 pb-4">
                  <h4 className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider text-xs">IN-SEAT CONCESSIONS REALTIME TRACKER</h4>
                  <p className="text-3xs text-slate-450 font-bold uppercase mt-1">SWISSARENA DRONE-SHUTTLE & RUNNER ROUTING TERMINUS</p>
                </div>

                {userOrders.length > 0 ? (
                  <div className="space-y-4">
                    {userOrders.map((ord) => (
                      <div key={ord.id} className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 space-y-3">
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="text-[10px] text-[#2E7D32] font-black uppercase tracking-wider">Order #{ord.id}</span>
                            <p className="text-3xs text-slate-400 mt-0.5">Dispatched on: {ord.createdAt}</p>
                          </div>
                          <span className={`px-2.5 py-1 text-3xs font-black uppercase rounded-lg ${
                            ord.status === 'Delivered' 
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                              : 'bg-yellow-50 dark:bg-yellow-950/40 text-yellow-600 dark:text-yellow-400 animate-pulse'
                          }`}>
                            {ord.status}
                          </span>
                        </div>

                        {/* Order items listing */}
                        <div className="bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-900 space-y-1.5">
                          {ord.items.map((item, id) => (
                            <div key={id} className="flex justify-between text-3xs font-bold text-slate-600 dark:text-slate-350">
                              <span>{item.quantity}x {item.name}</span>
                              <span className="font-mono">CHF {item.price * item.quantity}</span>
                            </div>
                          ))}
                          <div className="border-t border-slate-100 dark:border-slate-900 pt-1.5 mt-1.5 flex justify-between font-black text-xs text-slate-900 dark:text-white">
                            <span>TOTAL PAID</span>
                            <span>CHF {ord.totalPrice}</span>
                          </div>
                        </div>

                        {/* Progress Tracker Visual */}
                        {ord.status !== 'Cancelled' && ord.status !== 'Delivered' && (
                          <div className="space-y-2 pt-2 text-3xs">
                            <div className="flex justify-between font-black text-slate-400 uppercase tracking-widest">
                              <span>Live Routing Progress</span>
                              <span className="text-yellow-500 animate-pulse">Est. 8 Mins remaining</span>
                            </div>
                            <div className="grid grid-cols-4 gap-1">
                              {[
                                { step: 'Received', label: 'Preparing', act: ['Received', 'Preparing', 'Cooking', 'Out for Delivery'].includes(ord.status) },
                                { step: 'Cooking', label: 'Kitchen Cook', act: ['Cooking', 'Out for Delivery'].includes(ord.status) },
                                { step: 'Out for Delivery', label: 'In-Seat Runner', act: ord.status === 'Out for Delivery' },
                                { step: 'Delivered', label: 'Enjoy food', act: false }
                              ].map((step, idx) => (
                                <div key={idx} className="flex flex-col gap-1 text-center">
                                  <div className={`h-1.5 rounded-full ${step.act ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'}`} />
                                  <span className={`font-bold uppercase tracking-wider ${step.act ? 'text-emerald-500 font-extrabold' : 'text-slate-400'}`}>{step.label}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-450 font-semibold">
                    No matching food concessions recorded. Go to "Food" tab to order delicious snacks to your seat location!
                  </div>
                )}
              </div>
            )}

            {/* SUB-TAB 4: UPDATE USER SETTINGS */}
            {profileSubTab === 'Settings' && (
              <form onSubmit={handleUpdateSettings} className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 rounded-[32px] p-6 shadow-xl space-y-4 animate-fade-in text-xs">
                <div className="border-b border-slate-100 dark:border-slate-900 pb-4">
                  <h4 className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider text-xs">UPDATE COMPANION PREFERENCES</h4>
                  <p className="text-3xs text-slate-450 font-bold uppercase mt-1">MODIFY STADIUM ROUTING CRITERIA AND ACCESSIBILITY TOGGLES</p>
                </div>

                {settingsSuccess && (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 p-3 rounded-xl font-bold">
                    ✓ Companion settings successfully compiled to SwissArena Turnstiles.
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="settings-mobile" className="font-extrabold text-slate-400 uppercase text-3xs tracking-wider block">Phone Number</label>
                    <input
                      id="settings-mobile"
                      type="text"
                      required
                      value={settingsMobile}
                      onChange={(e) => setSettingsMobile(e.target.value)}
                      placeholder="+41 79 123 4567"
                      className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-[#2E7D32] text-slate-900 dark:text-white"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label htmlFor="settings-country" className="font-extrabold text-slate-400 uppercase text-3xs tracking-wider block">Nation / Country</label>
                    <input
                      id="settings-country"
                      type="text"
                      required
                      value={settingsCountry}
                      onChange={(e) => setSettingsCountry(e.target.value)}
                      placeholder="Switzerland"
                      className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-[#2E7D32] text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <label className="flex items-center gap-2.5 font-bold text-slate-600 dark:text-slate-300">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-[#2E7D32] border-slate-300 rounded focus:ring-[#2E7D32]" />
                    Prioritize wheelchair accessibility ramps & elevator routes on my GPS navigator
                  </label>
                  <label className="flex items-center gap-2.5 font-bold text-slate-600 dark:text-slate-300">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-[#2E7D32] border-slate-300 rounded focus:ring-[#2E7D32]" />
                    Subscribe to real-time S-Bahn public transit timetable delays & gate warning notifications
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-extrabold rounded-xl transition cursor-pointer text-center uppercase tracking-wider mt-4"
                >
                  Apply Companion Settings
                </button>
              </form>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
