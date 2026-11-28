import { useState, useEffect } from "react";
import Chat from "./components/Chat";
import GoogleCalendarAuth from "./components/GoogleCalendarAuth";
import SettingsMenu from "./components/SettingsMenu";
import "./App.css";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase/config";

function App() {
  const [accessToken, setAccessToken] = useState(null);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("voicemeet-theme") || "light"
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("voicemeet-theme", theme);
  }, [theme]);

  return (
    <div className="app">
      <header className="chat-header">
        <div className="logo">VoiceMeet</div>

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
  );
}

export default App;
