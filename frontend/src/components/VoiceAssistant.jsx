
import { useState, useEffect, useRef } from "react";

import {
  parseMeetingRequest,
  getMissingDetails,
  updateMeetingDetails,
} from "../services/meetingParser";

import {
  buildCalendarEventBody,
  buildDemoEvent,
} from "../services/calendarEvent";

import {
  createMeetingRemote,
  isBackendUnreachable,
  parseMeetingRemote,
  updateMeetingRemote,
} from "../services/api";

import { auth } from "../firebase/config";
import { saveMeeting } from "../firebase/meetingService";

function VoiceAssistant({ accessToken }) {
  const [isListening, setIsListening] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const [transcript, setTranscript] = useState("");
  const [textCommand, setTextCommand] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [meetingDetails, setMeetingDetails] = useState(null);
  const [missingQuestions, setMissingQuestions] = useState([]);
  const [answer, setAnswer] = useState("");

  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isCancelled, setIsCancelled] = useState(false);
  const [createdEvent, setCreatedEvent] = useState(null);
  const [createdMeta, setCreatedMeta] = useState(null);

  const recognitionRef = useRef(null);

  // Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Brauzer səs tanıma funksiyasını dəstəkləmir."
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "az-AZ";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let text = "";

      for (let i = 0; i < event.results.length; i++) {
        text += event.results[i][0].transcript + " ";
      }

      setTranscript(text.trim());
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      setError("Səs tanıma xətası: " + event.error);
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, []);

  // Mikrofonu idarə etmək
  const toggleListening = () => {
    if (!recognitionRef.current || isCreating) return;

    setError("");
    setSuccessMessage("");

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript("");

      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        setError("Mikrofonu başlatmaq mümkün olmadı.");
      }
    }
  };

  // Əmri analiz etmək: səs mətni və ya əl ilə yazılan mətn
  // (əvvəlcə backend, əlçatmazdırsa lokal)
  const analyzeRequest = async () => {
    const command = transcript.trim() || textCommand.trim();

    if (!command) {
      setError("Əvvəlcə görüş məlumatını daxil et.");
      return;
    }

    setError("");
    setSuccessMessage("");
    setCreatedEvent(null);
    setCreatedMeta(null);
    setIsConfirmed(false);
    setIsCancelled(false);

    try {
      const { details } = await parseMeetingRemote(command);

      setMeetingDetails(details);
      setMissingQuestions(getMissingDetails(details));

      setIsConfirmed(false);
      setIsCancelled(false);
      return;
    } catch (err) {
      if (!isBackendUnreachable(err)) {
        setError(err.message);
        return;
      }
    }

    try {
      const details = parseMeetingRequest(command);

      setMeetingDetails(details);
      setMissingQuestions(getMissingDetails(details));

      setIsConfirmed(false);
      setIsCancelled(false);
    } catch (err) {
      setError("Görüş məlumatlarını analiz etmək mümkün olmadı.");
    }
  };

  // Təsdiq kartında əl ilə düzəliş
  const handleFieldChange = (field, value) => {
    if (!meetingDetails) return;

    const updatedDetails = {
      ...meetingDetails,
      [field]: field === "duration" ? Number(value) || null : value || null,
    };

    setMeetingDetails(updatedDetails);
    setMissingQuestions(getMissingDetails(updatedDetails));
    setIsConfirmed(false);
    setIsCancelled(false);
    setCreatedEvent(null);
    setCreatedMeta(null);
    setError("");
  };

  // Əlavə məlumatları qəbul etmək (əvvəlcə backend, əlçatmazdırsa lokal)
  const handleAdditionalAnswer = async () => {
    if (!answer.trim() || !meetingDetails) return;

    try {
      const { details: updatedDetails } = await updateMeetingRemote(
        meetingDetails,
        answer
      );

      setMeetingDetails(updatedDetails);
      setMissingQuestions(getMissingDetails(updatedDetails));

      setIsConfirmed(false);
      setIsCancelled(false);
      setCreatedEvent(null);
      setCreatedMeta(null);
      setError("");
      setAnswer("");
      return;
    } catch (err) {
      if (!isBackendUnreachable(err)) {
        setError(err.message);
        return;
      }
    }

    try {
      const updatedDetails = updateMeetingDetails(
        meetingDetails,
        answer
      );

      setMeetingDetails(updatedDetails);
      setMissingQuestions(getMissingDetails(updatedDetails));

      setIsConfirmed(false);
      setIsCancelled(false);
      setCreatedEvent(null);
      setCreatedMeta(null);
      setError("");
      setAnswer("");
    } catch (err) {
      setError("Əlavə məlumatı emal etmək mümkün olmadı.");
    }
  };

  // Nəticəni ekranda göstərmək
  const showCreatedResult = (event, meta, demo) => {
    setCreatedEvent(event);
    setCreatedMeta({ ...meta, demo });
    setIsConfirmed(true);
    setIsCancelled(false);

    if (demo) {
      setSuccessMessage(
        "DEMO simulyasiya tamamlandı: real tədbir yaradılmadı."
      );
    } else if (meta.stored) {
      setSuccessMessage(
        "Görüş Google Calendar və Firestore-da uğurla saxlanıldı!"
      );
    } else if (meta.storeWarning) {
      setSuccessMessage(
        "Görüş Google Calendar-da yaradıldı, lakin Firestore-da saxlanılmadı: " +
          meta.storeWarning
      );
    } else {
      setSuccessMessage("Görüş Google Calendar-da yaradıldı!");
    }
  };

  // Görüş yaratmaq (əvvəlcə backend, əlçatmazdırsa birbaşa rejim)
  const confirmMeeting = async (demo = false) => {
    if (isCreating) return;

    if (!demo && !accessToken) {
      setError("Əvvəlcə Google hesabını qoşmalısan.");
      return;
    }

    if (!meetingDetails) {
      setError("Görüş məlumatları tapılmadı.");
      return;
    }

    if (getMissingDetails(meetingDetails).length > 0) {
      setError("Görüşün bütün məlumatlarını tamamla.");
      return;
    }

    try {
      setIsCreating(true);
      setError("");
      setSuccessMessage("");
      setCreatedEvent(null);
      setCreatedMeta(null);

      const idToken = await auth.currentUser?.getIdToken().catch(() => null);

      const data = await createMeetingRemote(
        meetingDetails,
        accessToken,
        idToken,
        { demo }
      );

      showCreatedResult(
        data.event,
        {
          meetingId: data.meetingId,
          stored: data.stored,
          storeWarning: data.storeWarning,
        },
        demo
      );

      return;
    } catch (err) {
      if (!isBackendUnreachable(err)) {
        console.error("Meeting creation error:", err);
        setError(err.message);
        return;
      }
      // Backend əlçatmazdır — aşağıdakı birbaşa rejimə keçirik.
    } finally {
      setIsCreating(false);
    }

    // Birbaşa DEMO simulyasiya (backend əlçatmazdırsa)
    if (demo) {
      try {
        setIsCreating(true);
        setError("");
        setSuccessMessage("");
        setCreatedEvent(null);
        setCreatedMeta(null);

        const event = buildDemoEvent(meetingDetails);

        let meetingId = null;
        let stored = false;
        let storeWarning = null;

        try {
          meetingId = await saveMeeting(meetingDetails, event, { demo: true });
          stored = true;
        } catch (firestoreError) {
          console.error("Firestore save error:", firestoreError);
          storeWarning = firestoreError.message;
        }

        showCreatedResult(event, { meetingId, stored, storeWarning }, true);
      } catch (err) {
        console.error("Demo creation error:", err);
        setError(err.message);
      } finally {
        setIsCreating(false);
      }

      return;
    }

    try {
      setIsCreating(true);
      setError("");
      setSuccessMessage("");
      setCreatedEvent(null);
      setCreatedMeta(null);

      // Tokenin Calendar icazəsini yoxlamaq
      const tokenResponse = await fetch(
        "https://www.googleapis.com/oauth2/v3/tokeninfo",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            access_token: accessToken,
          }),
        }
      );

      const tokenInfo = await tokenResponse.json();

      if (!tokenResponse.ok) {
        throw new Error(
          "Google giriş müddəti bitib. Yenidən hesabına qoşul."
        );
      }

      const requiredScope =
        "https://www.googleapis.com/auth/calendar.events";

      const grantedScopes = tokenInfo.scope?.split(" ") || [];

      if (!grantedScopes.includes(requiredScope)) {
        throw new Error(
          "Google Calendar üçün lazımi icazə yoxdur. Hesabdan çıxıb yenidən qoşul."
        );
      }

      // Google Calendar event (başlıq, attendees, məkan/Meet ilə)
      const event = buildCalendarEventBody(meetingDetails);

      // Calendar API sorğusu
      const response = await fetch(
        "https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(event),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error("Calendar API error:", data);

        throw new Error(
          data.error?.message ||
          "Google Calendar-da görüş yaratmaq mümkün olmadı."
        );
      }

      // Calendar görüşünü dərhal ekranda göstəririk
      let meetingId = null;
      let stored = false;
      let storeWarning = null;

      // Firestore-da saxlamaq
      try {
        meetingId = await saveMeeting(meetingDetails, data);
        stored = true;
      } catch (firestoreError) {
        console.error("Firestore save error:", firestoreError);
        storeWarning = firestoreError.message;
      }

      showCreatedResult(data, { meetingId, stored, storeWarning }, false);

    } catch (err) {
      console.error("Meeting creation error:", err);
      setError(err.message);
    } finally {
      setIsCreating(false);
    }
  };

  // Görüş yaratma prosesini ləğv etmək
  const cancelMeeting = () => {
    if (isCreating) return;

    setIsConfirmed(false);
    setIsCancelled(true);
    setCreatedEvent(null);
    setCreatedMeta(null);
    setSuccessMessage("");
    setError("");
  };

  return (
    <div className="assistant-card">

      <div className="assistant-heading">
        <div>
          <span className="live-badge">
            ● AI VOICE ASSISTANT
          </span>

          <h2>How can I help you today?</h2>

          <p>
            Speak naturally. I'll understand your request.
          </p>
        </div>

        <div className="assistant-icon">✦</div>
      </div>

      {/* Mikrofon */}
      <div className="voice-area">
        <button
          className={`voice-circle ${
            isListening ? "listening" : ""
          }`}
          onClick={toggleListening}
          disabled={isCreating}
        >
          <span>🎙</span>
        </button>

        <p className="voice-title">
          {isListening
            ? "Listening..."
            : "Tap to start speaking"}
        </p>

        <p className="voice-subtitle">
          {isListening
            ? "I'm listening to your voice"
            : "Your AI assistant is ready to listen"}
        </p>
      </div>

      {/* Tanınan mətn */}
      {transcript && (
        <div className="transcript-box">
          <strong>Recognized speech:</strong>
          <p>{transcript}</p>
        </div>
      )}

      {/* Mikrofon yoxdursa: əmri mətnlə yazmaq */}
      <div className="transcript-box">
        <strong>Or type your command:</strong>
        <input
          type="text"
          className="text-input"
          value={textCommand}
          onChange={(e) => setTextCommand(e.target.value)}
          placeholder="Məs: 3 dekabr saat 10:30-da Aysellə 45 dəqiqəlik Google Meet görüşü yarat"
          disabled={isCreating}
        />
      </div>

      {(transcript || textCommand.trim()) && (
        <button
          onClick={analyzeRequest}
          className="analyze-button"
          disabled={isCreating}
        >
          Analyze Meeting Request
        </button>
      )}

      {/* Görüş məlumatları (təsdiqdən əvvəl redaktə oluna bilər) */}
      {meetingDetails && (
        <div className="transcript-box">
          <h3>Meeting Details</h3>
          <p className="hint">
            Təsdiqdən əvvəl məlumatları yoxlayıb düzəldə bilərsiniz.
          </p>

          <div className="details-grid">
            <label>
              Başlıq
              <input
                type="text"
                value={meetingDetails.title || ""}
                onChange={(e) => handleFieldChange("title", e.target.value)}
              />
            </label>

            <label>
              Tarix
              <input
                type="date"
                value={meetingDetails.date || ""}
                onChange={(e) => handleFieldChange("date", e.target.value)}
              />
            </label>

            <label>
              Saat
              <input
                type="time"
                value={meetingDetails.time || ""}
                onChange={(e) => handleFieldChange("time", e.target.value)}
              />
            </label>

            <label>
              Müddət (dəq)
              <input
                type="number"
                min="1"
                value={meetingDetails.duration || ""}
                onChange={(e) =>
                  handleFieldChange("duration", e.target.value)
                }
              />
            </label>

            <label>
              İştirakçı
              <input
                type="text"
                value={meetingDetails.participant || ""}
                onChange={(e) =>
                  handleFieldChange("participant", e.target.value)
                }
                placeholder="Not detected"
              />
            </label>

            <label>
              E-poçt (dəvət üçün)
              <input
                type="email"
                value={meetingDetails.email || ""}
                onChange={(e) => handleFieldChange("email", e.target.value)}
                placeholder="Not detected"
              />
            </label>

            <label>
              Platforma
              <select
                value={meetingDetails.platform || ""}
                onChange={(e) =>
                  handleFieldChange("platform", e.target.value)
                }
              >
                <option value="">Seçin...</option>
                <option>Google Meet</option>
                <option>Zoom</option>
                <option>Microsoft Teams</option>
              </select>
            </label>

            <label>
              Fiziki ünvan
              <input
                type="text"
                value={meetingDetails.location || ""}
                onChange={(e) =>
                  handleFieldChange("location", e.target.value)
                }
                placeholder="Onlayndırsa boş saxlayın"
              />
            </label>
          </div>
        </div>
      )}

      {/* Görüş təsdiqi */}
      {missingQuestions.length === 0 &&
        meetingDetails &&
        !isConfirmed &&
        !isCancelled && (
          <div className="transcript-box">
            <h3>Confirm Your Meeting</h3>

            <p>
              <strong>{meetingDetails.title}</strong>
            </p>

            <p>
              {meetingDetails.date} tarixində, saat{" "}
              {meetingDetails.time}-da,{" "}
              {meetingDetails.duration} dəqiqəlik
            </p>

            <p>
              İştirakçı: {meetingDetails.participant} (
              {meetingDetails.email})
            </p>

            <p>
              Məkan:{" "}
              {meetingDetails.location || meetingDetails.platform}
            </p>

            {!accessToken && (
              <p className="hint">
                Google bağlı deyil — real yaratmaq üçün qoşulun və
                ya demo simulyasiyanı yoxlayın.
              </p>
            )}

            <p>Görüşü yaratmaq istəyirsiniz?</p>

            <div className="button-row">
              <button
                onClick={() => confirmMeeting(false)}
                className="analyze-button"
                disabled={isCreating}
              >
                {isCreating
                  ? "Creating Meeting..."
                  : "Confirm Meeting"}
              </button>

              <button
                onClick={() => confirmMeeting(true)}
                className="analyze-button demo-button"
                disabled={isCreating}
              >
                {isCreating
                  ? "Simulating..."
                  : "Demo simulyasiya"}
              </button>

              <button
                onClick={cancelMeeting}
                className="analyze-button"
                disabled={isCreating}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

      {/* Uğurlu yaradılmış görüş */}
      {isConfirmed && createdEvent && (
        <div className="transcript-box">
          <h3>
            {createdMeta?.demo
              ? "Demo Simulation Complete"
              : "Meeting Created Successfully!"}
          </h3>

          {createdMeta?.demo && (
            <p className="demo-badge">
              DEMO SİMULYASİYA — real tədbir yaradılmadı
            </p>
          )}

          {!createdMeta?.demo && (
            <p>Görüş Google Calendar-a əlavə edildi.</p>
          )}

          <p>
            <strong>{createdEvent.summary}</strong>
          </p>

          {meetingDetails && (
            <>
              <p>
                Tarix/saat: {meetingDetails.date},{" "}
                {meetingDetails.time} ({meetingDetails.duration}{" "}
                dəq, Asia/Baku)
              </p>
              <p>
                İştirakçı: {meetingDetails.participant} (
                {meetingDetails.email})
              </p>
              <p>
                Məkan:{" "}
                {meetingDetails.location || meetingDetails.platform}
              </p>
            </>
          )}

          <p>Tədbir ID-si: {createdEvent.id}</p>

          {createdEvent.hangoutLink ? (
            <p>
              Google Meet:{" "}
              <a
                href={createdEvent.hangoutLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                Görüşə qoşul
              </a>
            </p>
          ) : meetingDetails?.location ? (
            <p>Fiziki görüş — onlayn link yoxdur.</p>
          ) : (
            <p>
              Google Meet linki hələ yaradılır və ya mövcud deyil.
            </p>
          )}

          {createdEvent.htmlLink ? (
            <p>
              <a
                href={createdEvent.htmlLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Calendar-da aç
              </a>
            </p>
          ) : (
            createdMeta?.demo && <p>Təqvim linki: demo rejimdə yoxdur.</p>
          )}

          {createdMeta?.stored && (
            <p>
              Status: Calendar ✓, Firestore ✓ (ID:{" "}
              {createdMeta.meetingId})
            </p>
          )}

          {!createdMeta?.stored && createdMeta?.storeWarning && (
            <p>Status: Calendar ✓, Firestore ✗ — {createdMeta.storeWarning}</p>
          )}
        </div>
      )}

      {/* Ləğv */}
      {isCancelled && (
        <div className="transcript-box">
          <h3>Meeting Cancelled</h3>
          <p>Görüş yaratmaq prosesi ləğv edildi.</p>
        </div>
      )}

      {/* Əlavə məlumat */}
      {missingQuestions.length > 0 && (
        <div className="transcript-box">
          <h3>Additional Information Required</h3>

          {missingQuestions.map((question, index) => (
            <p key={index}>
              {index + 1}. {question}
            </p>
          ))}

          <input
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Cavabınızı daxil edin..."
          />

          <button
            onClick={handleAdditionalAnswer}
            className="analyze-button"
          >
            Submit Answer
          </button>
        </div>
      )}

      {missingQuestions.length === 0 && meetingDetails && (
        <p>All meeting details are ready!</p>
      )}

      {/* Xəta və uğur mesajları */}
      {error && (
        <p className="error-message">
          {error}
        </p>
      )}

      {successMessage && (
        <p className="success-message">
          {successMessage}
        </p>
      )}

      {/* Nümunə */}
      <div className="example-prompt">
        <span>Try saying:</span>
        "3 dekabr saat 10:30-da Aysellə görüş yarat"
      </div>

    </div>
  );
}

export default VoiceAssistant;
