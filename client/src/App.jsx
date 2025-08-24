import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import MyNavbar from './CustomComponents/Navbar.jsx';
import './App.css';
import Home from './CustomComponents/Home.jsx';
import SingleRound from './CustomComponents/SingleRound.jsx';
import LoginForm from './CustomComponents/LoginForm.jsx';
import { Login, Logout, Auth } from './CustomComponents/API/API.js';
import RegisterForm from './CustomComponents/RegisterForm.jsx';
import History from './CustomComponents/History.jsx';
import Game from './CustomComponents/Game.jsx';
import NewGame from './CustomComponents/NewGame.jsx';
import Admin from './CustomComponents/Admin.jsx';

function App() {
  const [isLogged, setIsLogged] = useState(false);
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState({ msg: "", type: "" });
  const [Role, setRole] = useState("");
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await Auth();
        if (response.message === "Not authenticated") {
          setIsLogged(false);
          setUsername("");
          setRole("");
        } else {
          setUsername(response.Username);
          setIsLogged(true);
          setRole(response.Role);
        }
      } catch (error) {
        setIsLogged(false);
        setUsername("");
        setRole("");
      }
    }
    checkAuth();
  }, []);

  const handleLogin = async (credentials) => {
    try {
      const response = await Login(credentials.username, credentials.password);
      if (response.ok) {
        const user = await response.json();
        setIsLogged(true);
        setUsername(user.Username);
        setRole(user.Role)
        return response
      } else {
        console.error('Login failed');
      }
    }
    catch (error) {
      setMessage({ msg: error, type: 'danger' });
    }
  }
  const handleLogOut = async () => {
    try {
      const response = await Logout();
      if (response.ok) {
        setIsLogged(false);
        setUsername("");
        setRole("");
      } else {
        console.error('Logout failed');
      }
    }
    catch (error) {
      console.error('Logout error:', error);
    }
  }

  return (
    <Router>
      <MyNavbar isLogged={isLogged} username={username} Role={Role} handleLogOut={handleLogOut} />
      <Routes>
        <Route path="/" element={<Home isLogged={isLogged} />} />
        <Route path="SingleRound" element={<SingleRound />} />
        <Route path='login' element={isLogged ? <Navigate replace to="/" /> : <LoginForm handleLogin={handleLogin} isLogged={isLogged} />} />
        <Route path='register' element={<RegisterForm />} />
        <Route path='/game/:idGame' element={<Game />} />
        <Route path="History" element={<History />} />
        <Route path="newGame" element={<NewGame />} />
        <Route path="admin" element={<Admin/>}/>
      </Routes>
    </Router>
  );
}

export default App