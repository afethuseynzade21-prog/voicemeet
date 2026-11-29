import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";

const REQUIRED_ENV = [
  "VITE_GOOGLE_CLIENT_ID",
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_PROJECT_ID",
];

const missing = REQUIRED_ENV.filter((key) => !import.meta.env[key]);
const root = ReactDOM.createRoot(document.getElementById("root"));

async function start() {
  // Firebase açarı olmadan App import olunanda crash edir və ekran boş qalır.
  // Ona görə əvvəlcə konfiqurasiyanı yoxlayıb aydın mesaj göstəririk.
  if (missing.length > 0) {
    root.render(
      <div
        style={{
          maxWidth: 560,
          margin: "15vh auto",
          padding: 24,
          fontFamily: "system-ui, sans-serif",
          lineHeight: 1.5,
        }}
      >
        <h1>Konfiqurasiya çatışmır</h1>
        <p>
          <code>frontend/.env</code> faylı yoxdur və ya bu dəyərlər boşdur:{" "}
          <code>{missing.join(", ")}</code>
        </p>
        <p>
          Həll: <code>cp frontend/.env.example frontend/.env</code>, dəyərləri
          doldur və dev serveri yenidən başlat.
        </p>
      </div>
    );
    return;
  }

  const [{ default: App }, { GoogleOAuthProvider }] = await Promise.all([
    import("./App"),
    import("@react-oauth/google"),
  ]);

  root.render(
    <React.StrictMode>
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
        <App />
      </GoogleOAuthProvider>
    </React.StrictMode>
  );
}

start();
