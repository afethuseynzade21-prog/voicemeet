# VoiceMeet AI — Backend

Express API: səsli mətnin təhlili, Google Calendar-da görüş yaratma,
Firestore-da saxlama.

## İşə salma

```bash
npm install
cp .env.example .env   # Windows-da: copy .env.example .env
npm run dev            # http://localhost:3001 (watch rejimi)
npm start              # production rejimi
```

## Endpoint-lər

| Metod | Yol                        | Auth              | Təyinat                          |
| ----- | -------------------------- | ----------------- | -------------------------------- |
| GET   | `/health`                  | —                 | Status + Firestore hazırlığı     |
| POST  | `/api/meetings/parse`      | —                 | `{text}` → `{details, missing}`  |
| POST  | `/api/meetings/parse/update` | —               | `{details, answer}` → tamamlanmış |
| POST  | `/api/meetings`            | Calendar token (body) + Firebase ID token (opsional, header) | Calendar-da yarat, Firestore-da saxla |
| GET   | `/api/meetings`            | `Authorization: Bearer <Firebase ID token>` | İstifadəçinin görüşləri |

### POST /api/meetings

Sorğu:

```json
{
  "details": {
    "date": "2026-12-03",
    "time": "10:30",
    "duration": 30,
    "participant": "Aysel",
    "platform": "Google Meet"
  },
  "calendarAccessToken": "<Google OAuth access token>"
}
```

Cavab (`201`):

```json
{
  "event": { "id": "...", "htmlLink": "...", "hangoutLink": "..." },
  "meetingId": "<firestore-id və ya null>",
  "stored": true,
  "storeWarning": null
}
```

## Firestore (opsional)

Firebase Admin credential-ı yoxdursa backend Firestore-suz işləyir:

- `POST /api/meetings` görüşü yaradır, `stored: false` + `storeWarning` qaytarır.
- `GET /api/meetings` `503` qaytarır (frontend birbaşa rejimə keçir).

Aktivləşdirmək üçün `.env`-də ya `GOOGLE_APPLICATION_CREDENTIALS`
(service account fayl yolu), ya da `FIREBASE_SERVICE_ACCOUNT_JSON`
(JSON mətni) doldurulmalıdır.
