# VoiceMeet AI

Səsli idarə olunan görüş köməkçisi. İstifadəçi Azərbaycan dilində danışır,
tətbiq Google Calendar-da görüş yaradır və Firestore-da saxlayır.

## Struktur

```text
voicemeet/
├── frontend/          # React + Vite tətbiqi
│   ├── public/
│   ├── src/
│   │   ├── components/    # Chat (söhbət UI), GoogleCalendarAuth
│   │   ├── firebase/      # Auth + Firestore (birbaşa rejim üçün)
│   │   └── services/      # api.js (backend klienti), meetingParser.js (fallback)
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── backend/           # Express API
│   └── src/
│       ├── server.js          # giriş nöqtəsi
│       ├── app.js             # Express tətbiqi
│       ├── routes/            # /api/meetings endpoint-ləri
│       ├── services/          # parser, calendar, firestore
│       └── middleware/        # Firebase auth
└── package.json       # root skriptlər (hər iki tərəfi idarə edir)
```

## İş rejimləri

Frontend **backend-öncəlikli** işləyir:

1. Backend əlçatandırsa (`VITE_API_URL`) — bütün əməliyyatlar API üzərindən gedir.
2. Backend əlçatmazdırsa — frontend köhnə birbaşa rejimə keçir
   (brauzerdən Google Calendar + Firestore-a birbaşa sorğu).

Backend-də Firestore opsionaldır: Firebase Admin credential-ı verilməyibsə
görüşlər yalnız Google Calendar-da yaradılır, siyahı endpoint-i 503 qaytarır
və frontend siyahını birbaşa Firestore-dan oxuyur.

## Tez başlanğıc

```bash
# 1. Asılılıqlar (root-dan bir dəfə)
npm run install:all
npm install

# 2a. Hər ikisini bir yerdə
npm run dev:all

# 2b. və ya ayrı terminallarda
npm run dev:frontend   # http://localhost:5173
npm run dev:backend    # http://localhost:3001
```

## Konfiqurasiya

| Fayl                  | Mənbə              | Təyinat                                   |
| --------------------- | ------------------ | ----------------------------------------- |
| `frontend/.env`       | `frontend/.env.example` | Google OAuth + Firebase (client) + `VITE_API_URL` |
| `backend/.env`        | `backend/.env.example`  | `PORT`, `FRONTEND_URL`, Firebase Admin (opsional) |

Backend-də Firestore yaddaşını aktivləşdirmək üçün ya
`GOOGLE_APPLICATION_CREDENTIALS` (service account faylı), ya da
`FIREBASE_SERVICE_ACCOUNT_JSON` (JSON mətni) doldurulmalıdır.

## Skriptlər (root)

| Skript             | Təyinat                          |
| ------------------ | -------------------------------- |
| `npm run dev:all`  | frontend + backend birlikdə      |
| `npm run build`    | frontend production build-i      |
| `npm run lint`     | frontend lint (oxlint)           |
| `npm run preview`  | build-i lokalda önizləmə         |
| `npm run start:backend` | backend production rejimdə  |

API sənədi üçün bax: [backend/README.md](backend/README.md)
