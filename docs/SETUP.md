# Setup awal

## Prasyarat
- Akun Cloudflare dengan Worker, KV, dan R2.
- Google Colab dengan runtime GPU jika tersedia.
- Node.js dan Wrangler untuk deploy Worker.

## Cloudflare
1. Buat Worker baru bernama `hery-ai-video-bridge`.
2. Buat KV namespace baru dan R2 bucket baru `hery-ai-video-results`.
3. Perbarui ID KV pada `wrangler.toml`; jangan gunakan namespace milik aplikasi lama.
4. Dari folder `cloudflare-worker`, jalankan `npx wrangler secret put COLAB_WORKER_TOKEN` dan masukkan token acak panjang.
5. Deploy dengan `npx wrangler deploy`.
6. Atur `PUBLIC_BASE_URL` ke URL Worker sebenarnya.

## Colab
Notebook runner akan ditambahkan pada tahap integrasi model. Colab gratis bukan server 24/7; GPU, durasi sesi, dan kuota tidak dijamin.

## Peringatan sebelum publik
Kode saat ini adalah starter/demo, bukan sistem produksi. Endpoint pembuatan job masih belum memiliki login dan rate limit. Jangan menghubungkan pembayaran atau menjual kredit sebelum autentikasi, otorisasi job, ledger kredit server-side, mekanisme refund, dan kontrol biaya selesai diuji. Jangan commit secret ke repository publik.

## Model video
Pilih model berdasarkan VRAM GPU yang benar-benar tersedia dan lisensinya. Implementasi `generate_video(job)` belum tersedia. Target 1080p/60 detik belum dijamin oleh paket ini.
