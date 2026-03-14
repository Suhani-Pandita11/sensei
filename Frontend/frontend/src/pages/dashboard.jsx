import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Trophy, 
  Flame, 
  Target, 
  CalendarDays, 
  Zap, 
  LogOut, 
  Code2,
  Activity,
  Users,       // Added
  ArrowRight   // Added
} from 'lucide-react';
import frog from '../assets/frog.png';
import title from '../assets/title.png';

// Ensure this path is correct for your project structure
import api from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch User Data on Mount
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await api.get('/auth/me');
        setUser(response.data);
      } catch (err) {
        console.error("Failed to fetch user:", err);
        if (err.response?.status === 401) {
          if (navigate) navigate('/login');
        } else {
          setError('Failed to load dashboard data.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (navigate) navigate('/login');
  };

  const toggleMode = async () => {
    if (!user) return;
    const newMode = user.mode === 'casual' ? 'locked_in' : 'casual';
    
    try {
      setUser(prev => ({ ...prev, mode: newMode }));
      await api.post(`/auth/mode?mode=${newMode}`);
    } catch (err) {
      console.error("Failed to switch mode", err);
      setUser(prev => ({ ...prev, mode: user.mode }));
      alert("Failed to change mode. Please try again.");
    }
  };

  const toggleProveMeWrongMode = async () => {
    if (!user) return;
    const newValue = !user.prove_me_wrong_mode;
    
    try {
      setUser(prev => ({ ...prev, prove_me_wrong_mode: newValue }));
      await api.post('/auth/prove-me-wrong-mode', { enabled: newValue });
      const response = await api.get('/auth/me');
      setUser(response.data);
    } catch (err) {
      console.error("Failed to toggle Prove Me Wrong mode", err);
      setUser(prev => ({ ...prev, prove_me_wrong_mode: user.prove_me_wrong_mode }));
      alert("Failed to toggle mode. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1c1c1a] flex items-center justify-center">
        <div className="text-[#bef264] flex flex-col items-center gap-4">
          <Code2 className="w-12 h-12 animate-pulse" />
          <span className="font-mono text-lg text-[#ecfccb]">Initializing Environment...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#2a4527] text-[#e2e8f0] font-sans selection:bg-[#3f6212] selection:text-white">
      {/* --- TOP NAVIGATION --- */}
      <nav className="border-b border-[#2f3328] bg-[#496d44] backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="shadow-lg shadow-lime-900/20">
                <img src={frog} className='h-14 w-14 rounded-md' alt="Logo" />
              </div>
              <div>
                  <img src={title} className="w-full h-14 rounded-md" alt="AlgoMaster" />
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              {/* NEW: Community / Friends Button in Nav */}
              <button 
                onClick={() => navigate('/friends/list')}
                className="hidden md:flex items-center gap-2 bg-[#365314]/80 hover:bg-[#365314] text-[#dbebb4] px-4 py-2 rounded-full border border-[#4d7c0f]/30 transition-all text-sm font-medium shadow-sm"
              >
                <Users size={16} />
                <span>Community</span>
              </button>

              <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-sm font-medium text-[#ecfccb]">{user?.name}</span>
                <span className="text-xs text-[#84a59d] font-mono">{user?.email}</span>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 hover:bg-[#2f3328] rounded-full text-[#84a59d] hover:text-[#f87171] transition-colors"
                title="Sign out"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* --- WELCOME HEADER --- */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 animate-fade-in-up">
          <div>
            <h1 className="text-3xl font-bold text-[#dbebb4]">
              Dashboard
            </h1>
            <p className="text-[#d8e2ba] mt-1">
              Track what you code here and stay accountable
            </p>
          </div>
          
          {/* MODE TOGGLE */}
          <div className="flex items-center gap-3 bg-[#252822] p-1.5 rounded-xl border border-[#2f3328] shadow-inner">
            <button
              onClick={() => user?.mode === 'locked_in' && toggleMode()}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                user?.mode === 'casual' 
                  ? 'bg-[#365314] text-[#ecfccb] shadow-md shadow-lime-900/30' 
                  : 'text-[#84a59d] hover:text-[#ecfccb] hover:bg-[#2f3328]'
              }`}
            >
              Casual
            </button>
            <button
              onClick={() => user?.mode === 'casual' && toggleMode()}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                user?.mode === 'locked_in' 
                  ? 'bg-[#c71e1e] text-red-100 shadow-md shadow-red-900/30' 
                  : 'text-[#84a59d] hover:text-[#fca5a5] hover:bg-[#2f3328]'
              }`}
            >
              <LockIcon mode={user?.mode} />
              Locked In
            </button>
          </div>
        </div>

        {/* --- STATS GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard 
            title="Current Streak" 
            value={`${user?.streak || 0} Days`} 
            icon={Flame} 
            color="text-orange-400"
            bgColor="bg-orange-400/5"
            borderColor="border-orange-400/20"
          />
          <StatCard 
            title="Total XP" 
            value={user?.xp || 0} 
            icon={Zap} 
            color="text-[#bef264]" 
            bgColor="bg-[#bef264]/5"
            borderColor="border-[#bef264]/20"
          />
          <StatCard 
            title="Check-ins" 
            value={user?.total_checkins || 0} 
            icon={Activity} 
            color="text-blue-400"
            bgColor="bg-blue-400/5"
            borderColor="border-blue-400/20"
          />
          <StatCard 
            title="Missed Days" 
            value={user?.missed_days || 0} 
            icon={CalendarDays} 
            color="text-[#f87171]"
            bgColor="bg-[#f87171]/5"
            borderColor="border-[#f87171]/20"
          />
        </div>

        {/* --- MAIN CONTENT AREA --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Progress / Actions */}
          <div className="lg:col-span-2 space-y-8">
            {/* Daily Challenge Card */}
            <div className="bg-[#252822] rounded-2xl p-6 border border-[#2f3328] relative overflow-hidden group hover:border-[#365314] transition-colors duration-300">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity duration-500 transform group-hover:scale-110">
                <Trophy size={120} className="text-[#a3e635]" />
              </div>
              
              <h3 className="text-xl font-bold text-[#f7fee7] mb-2 flex items-center gap-2">
                <Target className="text-[#a3e635]" />
                Daily Goal
              </h3>
              <p className="text-[#84a59d] mb-6 max-w-lg leading-relaxed">
                Solve <span className="text-[#ecfccb] font-semibold">2 medium problems</span> today to keep your streak alive and earn 50 XP.
              </p>
              
              {/* Progress Bar */}
              <div className="w-full bg-[#1c1c1a] rounded-full h-3 mb-6 border border-[#2f3328]">
                <div 
                  className="bg-gradient-to-r from-[#4d7c0f] to-[#a3e635] h-3 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(163,230,53,0.3)]" 
                  style={{ width: '45%' }} 
                ></div>
              </div>
              
              <button 
                onClick={() => navigate('/chat')}
                className="bg-[#365314] hover:bg-[#4d7c0f] text-[#ecfccb] px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2 shadow-lg shadow-lime-900/10 border border-[#4d7c0f]/30"
              >
                Talk to Sensei! 
              </button>
              <p className="text-[#84a59d] mt-2 text-sm"> Talk to CodeSensei and get guidance on the next thing to learn!</p>
            </div>

            {/* Recent Activity Placeholder */}
            <div className="bg-[#252822] rounded-2xl border border-[#2f3328] overflow-hidden">
              <div className="p-6 border-b border-[#2f3328] flex justify-between items-center">
                <h3 className="font-semibold text-[#f7fee7]">Recent Activity</h3>
                <span className="text-xs text-[#84a59d] hover:text-[#ecfccb] cursor-pointer">View All</span>
              </div>
              <div className="p-6 text-center text-[#84a59d] py-12 bg-[#1c1c1a]/50">
                <Activity className="mx-auto w-12 h-12 mb-3 opacity-20" />
                <p>No recent activity logs found.</p>
                <p className="text-sm opacity-60 mt-1">Solve a problem to see it here!</p>
              </div>
            </div>
          </div>

          {/* Right Column: Profile / Details */}
          <div className="space-y-8">
            <div className="bg-[#252822] rounded-2xl p-6 border border-[#2f3328] hover:border-[#3f4536] transition-colors">
              <h3 className="font-semibold text-[#f7fee7] mb-4 flex items-center gap-2">
                <span className="w-2 h-6 bg-[#365314] rounded-full"></span>
                Account Status
              </h3>
              
              <div className="space-y-3 mb-3">
                <div className="flex justify-between items-center p-3 bg-[#1c1c1a] rounded-lg border border-[#2f3328]">
                  <span className="text-sm text-[#84a59d]">Account Type</span>
                  <span className="text-sm text-[#bef264] font-mono bg-[#365314]/30 px-2 py-0.5 rounded text-xs border border-[#365314]">PRO MEMBER</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-[#1c1c1a] rounded-lg border border-[#2f3328]">
                  <span className="text-sm text-[#84a59d]">Joined</span>
                  <span className="text-sm text-[#e2e8f0]">
                    {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                  </span>
                </div>

               
                {/* Prove Me Wrong Toggle */}
                <div 
                  className={`relative overflow-hidden rounded-xl border transition-all duration-500 mt-7 ${
                    user?.prove_me_wrong_mode 
                      ? 'bg-red-950/30 border-red-500/50 shadow-[0_0_30px_-5px_rgba(220,38,38,0.3)]' 
                      : 'bg-[#1c1c1a] border-[#2f3328]'
                  }`} 
                >
                  {/* Background Pulse Animation (Only visible when active) */}
                  <div className={`absolute inset-0 bg-red-500/5 transition-opacity duration-500 ${
                      user?.prove_me_wrong_mode ? 'opacity-100 animate-pulse' : 'opacity-0'
                  }`}></div>

                  <div className="relative z-10 flex justify-between items-center p-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-bold transition-colors duration-300 ${
                            user?.prove_me_wrong_mode ? 'text-red-400' : 'text-[#84a59d]'
                        }`}>
                          Prove Me Wrong
                        </span>
                        
                        {/* Little Badge that appears when active */}
                        <span className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded transition-all duration-300 ${
                            user?.prove_me_wrong_mode 
                            ? 'bg-red-600 text-white opacity-100 translate-x-0' 
                            : 'bg-transparent text-transparent opacity-0 -translate-x-2'
                        }`}>
                          ACTIVE
                        </span>
                      </div>
                      
                      <p className={`text-xs mt-1 transition-colors duration-300 ${
                          user?.prove_me_wrong_mode ? 'text-red-300/70' : 'text-[#84a59d]/70'
                      }`}>
                        {user?.prove_me_wrong_mode ? '⚠️ High stakes. No mercy.' : 'Extreme mode'}
                      </p>
                    </div>

                    {/* The Switch Itself */}
                    <button
                      onClick={toggleProveMeWrongMode}
                      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1c1c1a] ${
                        user?.prove_me_wrong_mode 
                          ? 'bg-red-600 focus:ring-red-500 shadow-[0_0_15px_rgba(220,38,38,0.7)]' // The Glow!
                          : 'bg-[#2f3328] focus:ring-[#365314]'
                      }`}
                    >
                      <span className="sr-only">Enable Extreme Mode</span>
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${
                          user?.prove_me_wrong_mode ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
                
                {user?.mode === 'locked_in' && (
                  <div className="relative w-full group mt-12">
                    
                    {/* 1. The Aggressive Red Glow (pulses faster) */}
                    <div className="absolute -inset-1 bg-red-600 rounded-lg blur opacity-25 animate-pulse transition duration-1000 group-hover:opacity-75 group-hover:duration-200"></div>

                    {/* 2. The Card Container */}
                    <div className="relative bg-[#2a0a0a] border border-red-600 rounded-lg shadow-2xl overflow-hidden">
                      
                      {/* 3. THE DRAMATIC HEADER */}
                      <div 
                        className="h-5 w-full bg-red-600"
                        style={{
                            backgroundImage: 'linear-gradient(45deg, #000 25%, transparent 25%, transparent 50%, #000 50%, #000 75%, transparent 75%, transparent)',
                            backgroundSize: '10px 10px'
                        }}
                      ></div>

                      <div className="p-5">
                        {/* The "Attention" Badge */}
                        <div className="flex items-center gap-3 mb-3">
                            <div className="bg-red-600 text-black font-black text-[10px] px-2 py-0.5 rounded uppercase tracking-widest animate-pulse">
                                Attention
                            </div>
                            <p className="text-yellow-200 text-s font-bold uppercase tracking-widest border-b-red-700">
                                Locked In Mode
                            </p>
                        </div>

                        <p className="text-red-400 text-sm mb-4 leading-relaxed font-medium">
                            <span className="text-white font-bold">Do not lose focus.</span> Penalties apply for missed days.
                        </p>

                        {/* The Stats Box */}
                        <div className="flex justify-between items-center p-3 bg-black/40 rounded border border-red-900/50">
                          <span className="text-xs text-red-400 font-mono">PENALTY_COUNT</span>
                          <span className="text-xl font-black text-white tracking-widest font-mono">
                            0{user?.penalty_remaining || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                )}
              </div>
            </div>

            {/* NEW: Coding Circle / Friends Card */}
            <div className="bg-[#252822] rounded-2xl p-6 border border-[#2f3328] hover:border-[#3f4536] transition-colors group">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-[#f7fee7] flex items-center gap-2">
                  <span className="w-2 h-6 bg-[#bef264] rounded-full"></span>
                  Coding Circle
                </h3>
                <Users className="text-[#84a59d] group-hover:text-[#bef264] transition-colors" size={20} />
              </div>
              
              <p className="text-[#84a59d] text-sm mb-6 leading-relaxed">
                Stay accountable. Compare your streak and XP with friends on the leaderboard.
              </p>

              <button 
                onClick={() => navigate('/friends/list')}
                className="w-full bg-[#1c1c1a] hover:bg-[#365314] text-[#ecfccb] border border-[#2f3328] hover:border-[#365314] py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 font-medium"
              >
                View Leaderboard <ArrowRight size={16} />
              </button>
            </div>

          </div>
          
        </div>
      </main>
    </div>
  );
};

// Helper Components
const StatCard = ({ title, value, icon: Icon, color, bgColor, borderColor }) => (
  <div className={`p-6 rounded-2xl border ${borderColor} ${bgColor} backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:bg-opacity-10`}>
    <div className="flex justify-between items-start">
      <div>
        <p className="text-[#84a59d] text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
        <h4 className="text-2xl font-bold text-[#f7fee7]">{value}</h4>
      </div>
      <div className={`p-2.5 rounded-xl ${color.replace('text-', 'bg-')}/10 border ${borderColor}`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
    </div>
  </div>
);

const LockIcon = ({ mode }) => {
  if (mode === 'locked_in') return <Target size={14} className="animate-pulse text-red-400" />;
  return <Target size={14} />;
}

export default Dashboard;