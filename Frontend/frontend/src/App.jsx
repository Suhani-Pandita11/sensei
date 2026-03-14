import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import WelcomeScreen from './pages/Welcome.jsx';
import Login from './pages/login.jsx'; // Split AuthScreen into Login/Signup
import Signup from './pages/signup.jsx';
import Dashboard from './pages/dashboard.jsx';
import Chat from './pages/chat.jsx';
import { Navigate } from 'react-router-dom';
import NewFriends from './pages/NewFriends.jsx';
import AddFriends from './pages/AddFriend.jsx';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<WelcomeScreen />} />                           {/* root */}
        <Route path="/welcome" element={<WelcomeScreen />} />


        <Route path="/register" element={<Navigate to="/auth/register" replace />} /> {/* legacy /register */}
        <Route path="/login" element={<Navigate to="/auth/login" replace />} />       {/* legacy /login */}
        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/register" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/chat" element={<Chat />} />
        
        
        <Route path="/signup" element={<Navigate to="/auth/register" replace />} /> {/* <--- FIXES YOUR ERROR */}


        <Route path="/friends/list" element={<NewFriends />} />
        <Route path="/friends/add" element={<AddFriends />} />      
        
      </Routes>
    </Router>
  );
}

export default App;