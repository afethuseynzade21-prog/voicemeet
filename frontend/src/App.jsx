import { useState, useEffect } from "react";
import Chat from "./components/Chat";
import GoogleCalendarAuth from "./components/GoogleCalendarAuth";
import SettingsMenu from "./components/SettingsMenu";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { Link, Navigate, Route, Router, Routes } from "./router";
import "./App.css";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase/config";

function App() {
  const [accessToken, setAccessToken] = useState(null);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("voicemeet-theme") || "light"
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("voicemeet-theme", theme);
  }, [theme]);

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <Landing
              firebaseUser={firebaseUser}
              theme={theme}
              onThemeChange={setTheme}
            />
          }
        />
        <Route
          path="/login"
          element={
            <Login
              firebaseUser={firebaseUser}
              theme={theme}
              onThemeChange={setTheme}
            />
          }
        />
        <Route
          path="/register"
          element={
            <Register
              firebaseUser={firebaseUser}
              theme={theme}
              onThemeChange={setTheme}
            />
          }
        />
        <Route
          path="/app"
          element={
            authLoading ? (
              <div className="app app-loading">Yüklənir...</div>
            ) : firebaseUser ? (
              <div className="app">
                <header className="chat-header">
                  <Link to="/" className="logo logo-link">
                    VoiceMeet
                  </Link>

                  <div className="header-right">
                    <GoogleCalendarAuth
                      isConnected={!!accessToken}
                      firebaseUser={firebaseUser}
                      onTokenReceived={setAccessToken}
                      onDisconnect={() => {
                        setAccessToken(null);
                        setFirebaseUser(null);
                      }}
                    />
                    <SettingsMenu theme={theme} onThemeChange={setTheme} />
                  </div>
                </header>

                <main className="chat-main">
                  <Chat accessToken={accessToken} />
                </main>
              </div>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
