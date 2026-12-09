# English Roleplay Coach

Aplikasi latihan speaking & listening bahasa Inggris: ngobrol bebas pakai suara dengan teman native speaker (AI), dengan koreksi untuk setiap kalimat.

- Otak AI: Gemini API (free tier, model Flash-Lite)
- Mic: speech recognition bawaan Chrome
- Suara: text-to-speech bawaan HP/browser
- Hosting: Vercel (gratis)

## Setting di Vercel (Environment Variables)

| Nama | Isi |
|---|---|
| `GEMINI_API_KEY` | API key dari Google AI Studio |
| `APP_PASSWORD` | Password bebas, biar orang lain nggak bisa makai jatah Gemini kamu |
| `GEMINI_MODEL` | (opsional) nama model, default `gemini-3.5-flash-lite`. Kalau salah atau kosong, server otomatis memilih model Flash-Lite yang tersedia. |

Setelah mengubah environment variable, lakukan **Redeploy** di Vercel.

## Pasang di HP

Buka URL Vercel di Chrome Android → menu titik tiga → **Install app** / **Add to Home screen**.
