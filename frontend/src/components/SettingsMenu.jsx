import { useState } from "react";
import { FiMoon, FiSettings, FiSun } from "react-icons/fi";

function SettingsMenu({ theme, onThemeChange }) {
  const [open, setOpen] = useState(false);

  const selectTheme = (value) => {
    onThemeChange(value);
    setOpen(false);
  };

  return (
    <div className="settings-wrap">
      <button
        className="icon-btn"
        onClick={() => setOpen((value) => !value)}
        title="Tənzimləmələr"
      >
        <FiSettings />
      </button>

      {open && (
        <div className="settings-menu">
          <p className="settings-title">Tənzimləmələr</p>
          <div className="settings-row">
            <span>Tema</span>
            <div className="theme-switch">
              <button
                className={theme === "light" ? "active" : ""}
                onClick={() => selectTheme("light")}
                title="İşıqlı"
              >
                <FiSun />
                İşıqlı
              </button>
              <button
                className={theme === "dark" ? "active" : ""}
                onClick={() => selectTheme("dark")}
                title="Qaranlıq"
              >
                <FiMoon />
                Qaranlıq
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SettingsMenu;
