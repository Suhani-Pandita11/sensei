import React from 'react';
import { useNavigate } from 'react-router-dom'; // Use Router hook
import { Code2, ArrowRight, Terminal } from 'lucide-react';
//importing logo image
import logo from '../assets/CodeSenseii.png';

const WelcomeScreen = () => {
  const navigate = useNavigate();
  const onStart = () => {
    navigate('/login'); // Navigate to Login page
  };

  return (
    
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-green-950 text-white">
      <div className="animate-fade-in-up space-y-8 max-w-lg w-full">
        
        
       
        <div className="relative mx-auto justify-center flex">
          <img  src={logo} alt="CodeSensei Logo" className= "rounded-xl"  />

        </div>

        <div className="space-y-3">
          <h1 className="text-4xl md:text-3xl font-extrabold tracking-tight bg-clip-text text-green-100">
            Are you ready to code and commit?
          </h1>
          
        </div>

        <button 
          onClick={onStart}
          className="group relative inline-flex items-center justify-center px-8 py-4 font-semibold text-white transition-all duration-200 bg-lime-600 rounded-full hover:bg-lime-700 hover:shadow-lg hover:shadow-lime-500/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-600 focus:ring-offset-slate-900"
        >
          <span>Join Us Now Mortals!</span>
          <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
        </button>

        <p className="text-sm text-slate-500 pt-8">
          v1.0.0 • Powered by Python Backend
        </p>
        <p className="text-sm text-slate-500 pt-8">
          The website and it's features are still under construction, please bear with us
        </p>
      </div>
    </div>
  );
};
export default WelcomeScreen;