import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Mail, Lock, Loader2, AlertCircle } from 'lucide-react';
import AuthInput from '../components/AuthInput';
import { loginUser } from '../services/authService';
import logo from '../assets/CodeSenseii.png'


const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ email: '', password: '' });

  // Check for success message passed from Signup page
  const successMessage = location.state?.message;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // 1. Call the Login Service
      await loginUser(formData);
      
      // 2. Navigate to Dashboard on success
      navigate('/dashboard');
    } catch (err) {
      // 3. Handle Errors
      const errorMessage = err.response?.data?.detail || 'Invalid email or password';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-lime-900 px-4  ">
      <div> <img src = {logo} alt="" className="h-64 w-110 rounded-3xl"  /> </div>
      <div className="text-center m-10"> <h2 className="text-4xl font-bold text-yellow-50 font-serif">Welcome Back!!</h2>
      <div className="text-center mt-5"> <p className="text-2xl font-bold text-yellow-50 font-serif">Code and complete today's streak</p> </div>
      </div>

      <div className="max-w-md w-full space-y-8 bg-lime-700 p-8 rounded-2xl shadow-2xl border border-slate-700">
        <div className="text-center">
        </div>

        {/* Success Message (from redirection) */}
        {successMessage && (
          <div className="bg-green-900/30 border border-green-500/50 rounded-lg p-3 text-green-200 text-sm text-center">
            {successMessage}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-4 flex items-center space-x-3 text-red-200">
            <AlertCircle size={20} />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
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
            className="w-full flex justify-center py-3 px-4 rounded-lg text-yellow-50 bg-green-800 hover:bg-green-900 disabled:opacity-50 transition-all"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : 'Continue with the grind'}
          </button>
        </form>

        <div className="text-center text-sm text-slate-400">
          Don't have an account?{' '}
          {/* Ensure this route exists in your App.js */}
          <Link to="/auth/register" className="text-green-400 hover:text-green-300">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;