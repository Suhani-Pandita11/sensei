import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, UserPlus, CheckCircle2, ArrowLeft, AlertCircle } from 'lucide-react';
import api from '../services/api';


const AddFriends = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [message, setMessage] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    setMessage('');

    try {
      await api.post(`/auth/friends/add?friend_email=${encodeURIComponent(email)}`);
      setStatus('success');
      setMessage(`Successfully added friend!`);
      setEmail('');
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage(err.response?.data?.detail || "Could not find user.");
    }
  };

  return (
    <div className="min-h-screen bg-[#2a4527] flex items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full bg-[#252822] rounded-3xl border border-[#2f3328] p-8 shadow-2xl">
        
        <button 
          onClick={() => navigate('/friends/list')}
          className="flex items-center gap-2 text-[#84a59d] hover:text-[#ecfccb] mb-6 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Ranking
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#365314] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-lime-900/20">
            <UserPlus size={32} className="text-[#bef264]" />
          </div>
          <h2 className="text-2xl font-bold text-[#f7fee7]">Add a Coding Buddy</h2>
          <p className="text-[#84a59d] mt-2">Enter their email to start competing.</p>
        </div>

        <form onSubmit={handleAdd} className="space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#84a59d]" size={20} />
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="friend@example.com"
              className="w-full bg-[#1c1c1a] border border-[#2f3328] text-[#e2e8f0] py-4 pl-12 pr-4 rounded-xl focus:outline-none focus:border-[#bef264] focus:ring-1 focus:ring-[#bef264] transition-all placeholder:text-[#4b5563]"
            />
          </div>

          <button 
            disabled={status === 'loading'}
            className="w-full bg-[#bef264] hover:bg-[#a3e635] text-[#1a1c18] font-bold py-4 rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {status === 'loading' ? 'Searching...' : 'Send Request'}
          </button>
        </form>

        {/* Feedback Messages */}
        {status === 'success' && (
          <div className="mt-6 p-4 bg-[#365314]/30 border border-[#365314] rounded-xl flex items-center gap-3 animate-fade-in-up">
            <CheckCircle2 className="text-[#bef264]" size={20} />
            <p className="text-[#dbebb4] text-sm font-medium">{message}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="mt-6 p-4 bg-red-900/20 border border-red-900/50 rounded-xl flex items-center gap-3 animate-fade-in-up">
            <AlertCircle className="text-red-400" size={20} />
            <p className="text-red-200 text-sm font-medium">{message}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddFriends;