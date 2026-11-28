import { Router } from "express";
import { createCalendarEvent } from "../services/calendarService.js";
import {
  getMeetingsByUser,
  isFirestoreReady,
  saveMeeting,
} from "../services/firestoreService.js";
import {
  getMissingDetails,
  parseMeetingRequest,
  updateMeetingDetails,
} from "../services/meetingParser.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";

const router = Router();

// POST /api/meetings/parse — səsli mətni görüş məlumatına çevir
router.post("/parse", (req, res) => {
  const { text } = req.body || {};

  if (!text || !String(text).trim()) {
    return res.status(400).json({ error: "Əvvəlcə görüş məlumatını daxil et." });
  }

  const details = parseMeetingRequest(text);

  return res.json({ details, missing: getMissingDetails(details) });
});

// POST /api/meetings/parse/update — əskik məlumatı cavabla tamamla
router.post("/parse/update", (req, res) => {
  const { details, answer } = req.body || {};

  if (!details || !answer || !String(answer).trim()) {
    return res
      .status(400)
      .json({ error: "Əlavə məlumatı emal etmək mümkün olmadı." });
  }

  const updated = updateMeetingDetails(details, answer);

  return res.json({ details: updated, missing: getMissingDetails(updated) });
});

// POST /api/meetings — Calendar-da görüş yarat, Firestore-da saxla
router.post("/", optionalAuth, async (req, res) => {
  const { details, calendarAccessToken } = req.body || {};

  if (!calendarAccessToken) {
    return res
      .status(401)
      .json({ error: "Əvvəlcə Google hesabını qoşmalısan." });
  }

  if (!details) {
    return res.status(400).json({ error: "Görüş məlumatları tapılmadı." });
  }

  const missing = getMissingDetails(details);

  if (missing.length > 0) {
    return res
      .status(400)
      .json({ error: "Görüşün bütün məlumatlarını tamamla.", missing });
  }

  try {
    const event = await createCalendarEvent(calendarAccessToken, details);

    let meetingId = null;
    let stored = false;
    let storeWarning = null;

    if (req.firebaseUser && isFirestoreReady()) {
      try {
        meetingId = await saveMeeting(req.firebaseUser.uid, details, event);
        stored = true;
      } catch (err) {
        storeWarning = err.message;
      }
    } else if (!isFirestoreReady()) {
      storeWarning =
        "Görüş Google Calendar-da yaradıldı, lakin backend-də Firestore konfiqurasiyası yoxdur.";
    }

    return res.status(201).json({ event, meetingId, stored, storeWarning });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// GET /api/meetings — istifadəçinin görüşlərini oxu
router.get("/", requireAuth, async (req, res) => {
  try {
    const meetings = await getMeetingsByUser(req.firebaseUser.uid);
    return res.json({ meetings });
  } catch (err) {
    return res.status(503).json({ error: err.message });
  }
});

export default router;
