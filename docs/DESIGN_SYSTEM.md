# VoiceMeet AI — Design System (v0.1)

Mənbə: `frontend/src/App.css` (`:root` və `[data-theme="dark"]`), `frontend/src/index.css`.
Yeni komponent yazanda rəngi **yalnız CSS dəyişənindən** götür (`var(--...)`), sərt hex yazma.

## 1. Tema
- İki tema: `light` (default) və `dark`. `document.documentElement.dataset.theme` ilə dəyişir, seçim `localStorage["voicemeet-theme"]`-də saxlanılır.
- Hər yeni rəng dəyişəni həm `:root`-da, həm `[data-theme="dark"]`-da təyin olunmalıdır.

## 2. Rənglər (light → dark)
| Token | Light | Dark | İstifadə |
|---|---|---|---|
| `--bg` | `#f6f7fb` | `#000000` | Səhifə fonu |
| `--card-bg` | `#ffffff` | `#111111` | Kart, panel |
| `--text` | `#20243a` | `#ededed` | Əsas mətn |
| `--text-soft` | `#45445b` | `#d4d4d4` | İkinci dərəcəli mətn |
| `--muted` / `--faint` | `#60647a` / `#8a89a3` | `#a3a3a3` / `#737373` | Köməkçi mətn, placeholder |
| `--border` | `#ededf4` | `#262626` | Kart və bölmə sərhədi |
| `--input-border` / `--input-bg` | `#d9d4f5` / `#ffffff` | `#3d3d3d` / `#1a1a1a` | Input |
| `--accent` / `--accent-hover` | `#7967ed` / `#6250d0` | `#8472f2` / `#9385ff` | Əsas vurğu, `btn-primary` |
| `--link` | `#7865e9` | `#a89bff` | Keçidlər |
| `--btn-dark-bg` | `#17182c` | `#ededed` | Landing CTA düymələri |
| `--error-bg/-border/-text` | `#fdecec / #f5c2c2 / #b42318` | `#3a2124 / #7a3434 / #ffa09e` | Xəta mesajı |

## 3. Tipoqrafiya
- Şrift: **Inter** (400/500/600/700/800), ehtiyat `Arial, sans-serif`.
- Düymə mətni: 14px / 600. Başlıqlar 600–800 çəki. Landing H1 böyük (hero), H2 bölmə başlığı.

## 4. Forma və məsafə
- Kart: `border-radius: 16px`, `padding: 18px`, `border: 1px solid var(--border)`, kölgə `0 2px 12px var(--shadow-soft)`.
- Düymə: `border-radius: 10px`, `padding: 11px 20px`.
- Söhbət balonları: istifadəçi `18px 18px 4px 18px`, asistent `4px 18px 18px 18px`.

## 5. Komponentlər
| Class | Təyinat |
|---|---|
| `.btn` | Baza düymə (həmişə digər variantla birlikdə) |
| `.btn-primary` | Əsas əməliyyat (accent rəngi) |
| `.btn-ghost` | İkinci dərəcəli əməliyyat (kənarlıq, fon `--ghost-bg`) |
| `.btn-demo` | Demo/simulyasiya əməliyyatı (kəhrəba `#b7791f`) — real əməliyyatdan vizual fərqlənir |
| `.card`, `.card-head` | Görüş kartı və başlığı |
| `SettingsDrawer` | Tema və hesab ayarları (yan panel) |
| `Landing`, `Login`, `Register` | Səhifə şablonları (`pages/`) |

## 6. Responsive
- Landing: `860px` və `640px` breakpoint-lər. Auth: `860px`. Chat/App: `650px`. SettingsDrawer: `720px`.
- Qayda: mobil (≥ 360px) və desktop-da üfüqi scroll olmamalıdır.
- `prefers-reduced-motion` hörmət olunur (Landing, SettingsDrawer).

## 7. Qaydalar (PR yoxlaması)
- [ ] Yeni rəng `var(--...)` ilə, light və dark üçün təyin olunub.
- [ ] Düymələr `.btn` + variant class-ı ilə yazılıb.
- [ ] Demo rejimi `.btn-demo` və ya "DEMO" nişanı ilə aydın etiketlənib.
- [ ] 390px və 1366px-də yoxlanılıb.

## 8. Məlum uyğunsuzluq (növbəti sprint)
Landing CTA-ları tünd düymə (`--btn-dark-bg`), tətbiqin daxilində isə əsas düymə bənövşəyi `--accent`-dir. Bunu bir standarta gətirmək tövsiyə olunur.
