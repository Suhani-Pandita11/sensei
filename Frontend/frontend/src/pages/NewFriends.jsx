import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  UserPlus, 
  Flame, 
  Zap, 
  ShieldAlert, 
  ArrowLeft,
  Swords,
  Gavel
   // New icon for "Prove Me Wrong" mode
} from 'lucide-react';
import api from '../services/api';

const NewFriends = () => {
  const navigate = useNavigate();
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFriends();
  }, []);

  const fetchFriends = async () => {
    try {
      const response = await api.get('/auth/friends/list');
      
      // Robust data handling to prevent crashes
      let friendsData = [];
      if (Array.isArray(response.data)) {
        friendsData = response.data;
      } else if (response.data && Array.isArray(response.data.friends)) {
        friendsData = response.data.friends;
      }

      // Sort by XP (Highest first)
      const sorted = friendsData.sort((a, b) => (b.xp || 0) - (a.xp || 0));
      setFriends(sorted);
      
    } catch (err) {
      console.error("Failed to fetch friends", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#2a4527] text-[#e2e8f0] font-sans p-6">
      
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 bg-[#365314] rounded-full hover:bg-[#4d7c0f] text-[#ecfccb] transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-[#dbebb4]">Ranking</h1>
            <p className="text-[#84a59d]">Compete with your peers</p>
          </div>
        </div>
        
        <button 
          onClick={() => navigate('/friends/add')}
          className="flex items-center gap-2 bg-[#bef264] hover:bg-[#a3e635] text-[#1a1c18] px-5 py-2.5 rounded-xl font-bold transition-transform hover:scale-105 shadow-lg shadow-lime-900/20"
        >
          <UserPlus size={18} /> Add Friend
        </button>
      </div>

      {/* List Container */}
      <div className="max-w-4xl mx-auto space-y-4">
        {loading ? (
            <div className="text-center py-20 text-[#84a59d]">Loading rankings...</div>
        ) : friends.length === 0 ? (
            <div className="text-center py-20 bg-[#252822] rounded-3xl border border-[#2f3328]">
                <Users className="mx-auto h-16 w-16 text-[#365314] mb-4" />
                <h3 className="text-xl text-[#dbebb4] font-bold">No friends yet</h3>
                <p className="text-[#84a59d] mb-6">Add friends to compare streaks and XP!</p>
                <button 
                  onClick={() => navigate('/friends/add')}
                  className="text-[#bef264] hover:underline"
                >
                  Find someone now &rarr;
                </button>
            </div>
        ) : (
            friends.map((friend, index) => (
                <div 
                  key={index} 
                  className="group relative bg-[#252822] p-4 rounded-2xl border border-[#2f3328] hover:border-[#bef264]/50 transition-all hover:-translate-y-1 flex items-center justify-between"
                >
                    {/* Rank Badge */}
                    <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-[#365314] text-[#dbebb4] font-bold rounded-full border border-[#4d7c0f] shadow-lg z-10">
                        #{index + 1}
                    </div>

                    <div className="flex items-center gap-4 pl-4">
                        {/* Avatar Placeholder */}
                        <div className="w-12 h-12 rounded-full bg-[#1c1c1a] border-2 border-[#365314] flex items-center justify-center text-[#84a59d] font-bold text-lg shrink-0">
                            {(friend.username || friend.name || "U").charAt(0).toUpperCase()}
                        </div>
                        
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-bold text-[#f7fee7]">
                                    {friend.username || friend.name}
                                </h3>

                                {/* STATUS BADGES */}
                                <div className="flex items-center gap-2">
                                    {/* Locked In Badge (Red) */}
                                    {friend.mode === 'locked_in' && (
                                        <span className="text-[10px] bg-red-900/40 text-red-400 border border-red-800/50 px-1.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-1 shadow-sm shadow-red-900/20">
                                            <ShieldAlert size={10} /> Locked In
                                        </span>
                                    )}

                                    {/* Prove Me Wrong Badge (Orange/Extreme) */}
                                    {friend.prove_me_wrong_mode && (
                                        <span className="text-[10px] bg-orange-900/40 text-orange-400 border border-orange-800/50 px-1.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-1 shadow-sm shadow-orange-900/20">
                                            <Swords size={10} /> Extreme
                                        </span>
                                    )}
                                </div>
                            </div>
                            
                            <p className="text-xs text-[#84a59d]">@{ (friend.username || friend.name || "user").toLowerCase().replace(/\s/g, '') }</p>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-4 md:gap-8 shrink-0">
                        <div className="text-center">
                            <div className="flex items-center justify-center gap-1 text-orange-400 font-bold text-lg">
                                <Flame size={18} fill="currentColor" />
                                {friend.streak || 0}
                            </div>
                            <p className="text-[10px] text-[#84a59d] uppercase tracking-wider">Streak</p>
                        </div>
                        
                        <div className="text-center">
                            <div className="flex items-center justify-center gap-1 text-red-400 font-bold text-lg">
                                <Gavel size={18} fill="currentColor" />
                                {friend.penalty_remaining || 0}
                            </div>
                            <p className="text-[10px] text-[#84a59d] uppercase tracking-wider">Penalty Remaining</p>
                        </div>

                        <div className="text-center min-w-[50px]">
                            <div className="flex items-center justify-center gap-1 text-[#bef264] font-bold text-lg">
                                <Zap size={18} fill="currentColor" />
                                {friend.xp || 0}
                            </div>
                            <p className="text-[10px] text-[#84a59d] uppercase tracking-wider">XP</p>
                        </div>
                    </div>
                </div>
            ))
        )}
      </div>
    </div>
  );
};

export default NewFriends;