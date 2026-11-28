import { FiMoon, FiSun } from "react-icons/fi";
import { Link } from "../router";
import "./Landing.css";

function Landing({ firebaseUser, theme, onThemeChange }) {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Link to="/" className="landing-logo">
          VoiceMeet
        </Link>

        <div className="landing-nav-actions">
          <button
            className="icon-btn"
            onClick={() =>
              onThemeChange(theme === "light" ? "dark" : "light")
            }
            title={theme === "light" ? "Qaranlıq tema" : "İşıqlı tema"}
          >
            {theme === "light" ? <FiMoon /> : <FiSun />}
          </button>

          {firebaseUser ? (
            <Link to="/app" className="btn btn-primary landing-cta">
              Tətbiqə keç
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost landing-cta">
                Daxil ol
              </Link>
              <Link to="/register" className="btn btn-primary landing-cta">
                Pulsuz başla
              </Link>
            </>
          )}
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <h1>
              Sadəcə <span className="hl">danış</span>,
              <br /> görüşün hazır olsun.
            </h1>
            <p>
              VoiceMeet sənin dediklərini anlayır, Google Calendar-da
              görüş yaradır.
            </p>
            <div className="landing-hero-actions">
              <Link
                to={firebaseUser ? "/app" : "/register"}
                className="btn btn-primary btn-lg"
              >
                İndi sına
              </Link>
              <a href="#nece-isleyir" className="landing-secondary">
                Necə işləyir?
              </a>
            </div>
          </div>

          <div className="landing-mock" aria-hidden="true">
            <div className="landing-mock-chat">
              <div className="landing-mock-user">
                Sabah saat 10-da Elvinlə ofisdə görüş təyin et
              </div>
              <div className="landing-mock-card">
                <p className="landing-mock-title">Görüş kartı</p>
                <dl>
                  <div>
                    <dt>Tarix</dt>
                    <dd>Sabah, 10:00</dd>
                  </div>
                  <div>
                    <dt>Müddət</dt>
                    <dd>60 dəq</dd>
                  </div>
                  <div>
                    <dt>İştirakçı</dt>
                    <dd>Elvin</dd>
                  </div>
                  <div>
                    <dt>Ünvan</dt>
                    <dd>Ofis</dd>
                  </div>
                </dl>
                <span className="landing-mock-btn">Təsdiqlə</span>
              </div>
            </div>
          </div>
        </section>

        <section id="nece-isleyir" className="landing-steps">
          <h2>Üç addım və görüş hazırdır</h2>
          <ol>
            <li>
              <span className="step-no">01</span>
              <h3>De və ya yaz</h3>
              <p>
                Mikrofonu bas və de: “Cümə saat 3-də Aysel ilə Zoom
                görüşü”.
              </p>
            </li>
            <li>
              <span className="step-no">02</span>
              <h3>Yoxla</h3>
              <p>
                Bir şey əskikdirsə VoiceMeet bunu təyin edir və səndən
                əskik məlumatı soruşur. Sən yalnız hazır görüş kartını
                yoxlayırsan.
              </p>
            </li>
            <li>
              <span className="step-no">03</span>
              <h3>Təsdiqlə</h3>
              <p>
                Bir kliklə tədbir Calendar-a düşür. Dəvət göndərilir,
                Meet linki yaranır.
              </p>
            </li>
          </ol>
        </section>

        <section id="imkanlar" className="landing-features">
          <h2>Nə bacarır?</h2>
          <ul>
            <li>
              <h3>Azərbaycan dilində səsli idarə</h3>
              <p>
                Sərbəst danış. Tarix, saat, iştirakçı və platformanı
                özü seçir.
              </p>
            </li>
            <li>
              <h3>Ağıllı dəqiqləşdirmə</h3>
              <p>
                Saat və ya e-poçt əskikdirsə, konkret sualla soruşur.
              </p>
            </li>
            <li>
              <h3>Google Calendar + Meet</h3>
              <p>
                Tədbiri yaradır, dəvəti göndərir, Meet linkini hazır
                edir. Sən heç nəyə toxunmursan.
              </p>
            </li>
            <li>
              <h3>Görüş tarixçəsi</h3>
              <p>
                “Görüşlərim” yaz. Yaxınlaşan görüşləri və son
                fəaliyyəti dərhal gör.
              </p>
            </li>
          </ul>
        </section>

        <section className="landing-final">
          <h2>İlk görüşünü səslə yarat</h2>
          <p>Qeydiyyat bir dəqiqə çəkir. Google hesabın kifayətdir.</p>
          <Link
            to={firebaseUser ? "/app" : "/register"}
            className="btn btn-light btn-lg"
          >
            {firebaseUser ? "Tətbiqə keç" : "Pulsuz başla"}
          </Link>
        </section>
      </main>
    </div>
  );
}

export default Landing;
