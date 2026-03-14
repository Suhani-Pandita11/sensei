import React from 'react';

const AuthInput = ({ icon: Icon, type, placeholder, value, onChange, name }) => (
  <div className="relative">
    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <Icon className="h-5 w-5 text-slate-400" />
    </div>
    <input
      type={type}
      name={name}
      required
      className="block w-full pl-10 pr-3 py-3 border border-slate-600 rounded-lg leading-5 bg-slate-700/50 text-slate-100 placeholder-slate-400 focus:outline-none focus:bg-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 sm:text-sm transition-colors duration-200"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
    />
  </div>
);

export default AuthInput;