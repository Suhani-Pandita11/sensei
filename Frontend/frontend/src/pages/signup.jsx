import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Loader2, AlertCircle } from 'lucide-react';
import AuthInput from '../components/AuthInput';
import { registerUser } from '../services/authService'; // Make sure to import registerUser
import logo from '../assets/CodeSenseii.png';


const Signup = () => {
  const navigate = useNavigate();
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  // Added 'username' assuming you need it for signup
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await registerUser(formData);
      
      // Redirect to Login with a success message
      navigate('/auth/login', { 
        state: { message: 'Account created successfully! Please log in.' } 
      });
    } catch (err) {
      const errorMessage = err.response?.data?.detail || 'Registration failed. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (

    <div className="min-h-screen flex flex-col items-center justify-center bg-lime-900 px-4">
      <div> <img src={logo} className="h-64 w-110 rounded-3xl" /></div>
      <h2 className="text-3xl font-bold text-yellow-50 mt-10">Join Us Today!</h2>
      <p className="mt-2 text-slate-400 mb-5">And lock in!</p>
      <div className="max-w-md w-full space-y-8 bg-lime-700 p-8 rounded-2xl shadow-2xl border border-slate-700">
        <div className="text-center">
          
          
        </div>

        {error && (
          <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-4 flex items-center space-x-3 text-red-200">
            <AlertCircle size={20} />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
           {/* Username Input - Common for Signup */}
          <AuthInput
            icon={User}
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
          />
          <AuthInput
            icon={Mail}
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
          />
          <AuthInput
            icon={Lock}
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
          />

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-3 px-4 rounded-lg text-yellow-100 bg-green-800 hover:bg-green-900 disabled:opacity-50 transition-all"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : 'Sign Up'}
          </button>
        </form>

        <div className="text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/auth/login" className="text-yellow-100 hover:text-yellow-200">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;