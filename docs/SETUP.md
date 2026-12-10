# Setup awal

## Firebase email authentication
1. Buat project baru di Firebase Console: https://console.firebase.google.com/ (atau pilih project khusus aplikasi ini).
2. Tambahkan Web App pada project Firebase dan salin **Web API Key**.
3. Authentication → Sign-in method → aktifkan **Email/Password**.
4. Authentication → Settings → Authorized domains: tambahkan domain website yang akan digunakan.
5. Pada `website/index.html`, ganti `GANTI_DENGAN_FIREBASE_WEB_API_KEY` dengan Web API Key Firebase. Web API Key bukan password; jangan pernah memasukkan service-account private key ke website.
6. Aktifkan email verification dan sesuaikan template verifikasi email pada Firebase Authentication → Templates.
7. Pada Cloudflare Worker, jalankan `npx wrangler secret put FIREBASE_API_KEY` lalu masukkan Web API Key yang sama. Worker memakai Firebase `accounts:lookup` untuk memeriksa token dan status verifikasi email sebelum mengizinkan akses API.

## Cloudflare
1. Buat Worker baru bernama `hery-ai-video-bridge`.
2. Buat KV namespace baru dan R2 bucket baru `hery-ai-video-results`.
3. Perbarui ID KV pada `wrangler.toml`; jangan gunakan namespace milik aplikasi lama.
4. Dari folder `cloudflare-worker`, jalankan `npx wrangler secret put COLAB_WORKER_TOKEN` dan masukkan token acak panjang.
5. Jalankan `npx wrangler deploy`.
6. Atur `PUBLIC_BASE_URL` ke URL Worker sebenarnya.
7. Pastikan `FIREBASE_API_KEY` sudah terpasang sebagai Worker secret sebelum membuka aplikasi.

## Catatan keamanan
- Semua endpoint pembuatan dan pembacaan job memerlukan token Firebase valid dan email terverifikasi.
- Job hanya dapat dibaca oleh akun pembuatnya.
- Colab memakai token rahasia terpisah. Jangan menaruh token itu di frontend atau GitHub.
- CORS masih perlu dibatasi ke domain website final sebelum layanan publik.
- Tambahkan rate limit, batas kuota, kontrol biaya, dan sistem kredit server-side sebelum menerima pengguna umum atau pembayaran.
- Untuk produksi, siapkan proses pemulihan akun, kebijakan privasi, serta perlindungan spam pendaftaran.

## Colab dan model
Colab gratis bukan server 24/7; GPU dan kuota tidak dijamin. Pipeline model video masih harus dipilih, dipasang, dan diuji. Target 1080p/60 detik belum dijamin.
