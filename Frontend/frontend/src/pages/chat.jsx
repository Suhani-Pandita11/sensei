import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Send, 
  LogOut, 
  ArrowLeft,
  MessageSquare,
  Code2
} from 'lucide-react';
import api from '../services/api';
import frog from '../assets/frog.png'
import title from '../assets/title.png'

const Chat = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const messagesEndRef = useRef(null);

  // Fetch user data and chat history on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get user info
        const userResponse = await api.get('/auth/me');
        setUser(userResponse.data);

        // Get chat history
        try {
          const chatLogsResponse = await api.get('/auth/chat/logs');
          const chatLogs = chatLogsResponse.data || [];
          
          // Convert chat logs to message format
          const formattedMessages = chatLogs.map(log => ({
            role: log.role,
            content: log.message,
            timestamp: log.timestamp
          }));
          
          if (formattedMessages.length > 0) {
            setMessages(formattedMessages);
          } else {
            // Start with welcome message if no history
            setMessages([{
              role: 'assistant',
              content: 'Hello! I\'m CodeSensei. Tell me what problems you\'ve solved today, or what concepts you\'ve learned! 🚀',
              timestamp: new Date().toISOString()
            }]);
          }
        } catch (err) {
          console.error("Failed to load chat history:", err);
          // Start with welcome message if error loading history
          setMessages([{
            role: 'assistant',
            content: 'Hello! I\'m CodeSensei. Tell me what problems you\'ve solved today, or what concepts you\'ve learned! 🚀',
            timestamp: new Date().toISOString()
          }]);
        }
      } catch (err) {
        console.error("Failed to fetch user:", err);
        if (err.response?.status === 401) {
          navigate('/auth/login');
        }
      }
    };

    fetchData();
  }, [navigate]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    
    // Add user message to UI immediately
    const newUserMessage = {
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, newUserMessage]);
    setLoading(true);

    try {
      // Send message to backend
      const response = await api.post('/chat', { user_input: userMessage });
      
      // Add assistant response
      const assistantMessage = {
        role: 'assistant',
        content: response.data.message || response.data,
        timestamp: new Date().toISOString(),
        xpGained: response.data.xp_gained,
        difficulty: response.data.difficulty
      };
      
      setMessages(prev => [...prev, assistantMessage]);

      // Refresh user data to get updated XP/streak
      if (response.data.xp_gained) {
        const userResponse = await api.get('/auth/me');
        setUser(userResponse.data);
      }
    } catch (err) {
      console.error("Failed to send message:", err);
      const errorMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/auth/login');
  };

  return (
    <div className="min-h-screen bg-[#334420] text-[#e2e8f0] font-sans flex flex-col">
      {/* --- TOP NAVIGATION --- */}
      <nav className="border-b border-[#2f3328]  bg-[#496d44] backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="p-2 hover:bg-[#2f3328] rounded-full text-[#84a59d] hover:text-[#ecfccb] transition-colors"
                title="Back to Dashboard"
              >
                <ArrowLeft size={20} />
              </button>
              <div className="flex items-center gap-2">
              <div className="shadow-lg shadow-lime-900/20">
                <img src= {frog}className='h-14 w-14 rounded-md'/>
                </div>

                 <div>
                  <img src={title} className="w-full h-14 rounded-md" />
              </div>
              </div>
            </div>

            <div className="flex items-center gap-6">
              {user && (
                <div className="hidden md:flex flex-col items-end mr-2">
                  <span className="text-sm font-medium text-[#ecfccb]">{user.name}</span>
                  <span className="text-xs text-[#84a59d] font-mono">{user.email}</span>
                </div>
              )}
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

      {/* --- CHAT CONTAINER --- */}
      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-[#f7fee7] flex items-center gap-3">
            <MessageSquare className="text-[#bef264]" />
            Chat with Sensei
          </h1>
          <p className="text-[#84a59d] mt-1">
            Share your progress and get personalized recommendations!
          </p>
        </div>

        {/* Messages Area */}
        <div className="flex-1 bg-[#21340f] rounded-2xl border border-[#2f3328] p-6 mb-4 overflow-y-auto">
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="text-center text-[#84a59d] py-12">
                <Code2 className="mx-auto w-12 h-12 mb-3 opacity-20" />
                <p>Start a conversation with Sensei!</p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl p-4 ${
                      msg.role === 'user'
                        ? 'bg-[#4d7c0f] text-white'
                        : msg.isError
                        ? 'bg-red-900/30 text-red-200 border border-red-800'
                        : 'bg-[#1c1c1a] text-[#e2e8f0] border border-[#2f3328]'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {msg.xpGained && (
                      <div className="mt-2 pt-2 border-t border-[#2f3328]">
                        <span className="text-xs text-[#bef264] font-mono">
                          +{msg.xpGained} XP {msg.difficulty && `(${msg.difficulty})`}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-[#1c1c1a] border border-[#2f3328] rounded-2xl p-4">
                  <div className="flex gap-2">
                    <div className="w-2 h-2 bg-[#bef264] rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-[#bef264] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-[#bef264] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <form onSubmit={handleSend} className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tell Sensei what you've solved today..."
            className="flex-1 bg-[#252822] border border-[#2f3328] rounded-xl px-4 py-3 text-[#e2e8f0] placeholder-[#84a59d] focus:outline-none focus:border-[#4d7c0f] transition-colors"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-[#57891e] hover:bg-[#4d7c0f] disabled:bg-[#2f3328] disabled:text-[#494d42] text-[#ecfccb] px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2 shadow-lg shadow-lime-900/10 border border-[#4d7c0f]/30 disabled:shadow-none"
          >
            <Send size={18} />
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;

