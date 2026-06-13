import React, { createContext, useContext, useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { getToken, setToken, clearToken, getUser, setUser } from './auth.js';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';

// Session context — shared across the whole app.
export const SessionContext = createContext(null);

export function useSession() {
  return useContext(SessionContext);
}

function ProtectedRoute({ children }) {
  const { isLoggedIn } = useSession();
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  return children;
}

function PublicOnlyRoute({ children }) {
  const { isLoggedIn } = useSession();
  if (isLoggedIn) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  // Initialise session from localStorage — prevents redirect flicker on reload.
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(getToken()));
  const [user, setUserState] = useState(() => getUser());

  function signIn(token, userData) {
    setToken(token);
    setUser(userData);
    setIsLoggedIn(true);
    setUserState(userData);
  }

  function signOut() {
    clearToken();
    setIsLoggedIn(false);
    setUserState(null);
  }

  return (
    <SessionContext.Provider value={{ isLoggedIn, user, signIn, signOut }}>
      <Routes>
        <Route path="/" element={<Navigate to={isLoggedIn ? '/dashboard' : '/login'} replace />} />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <PublicOnlyRoute>
              <Signup />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </SessionContext.Provider>
  );
}
