# CuacaApp

Aplikasi prakiraan cuaca berbasis React Native dan Expo. Cari kota, simpan kota favorit, lalu lihat kondisi saat ini dan prakiraan cuaca per jam maupun harian.

## Fitur

- Cari kota menggunakan Open-Meteo Geocoding API.
- Simpan dan hapus kota favorit; daftar disimpan di perangkat dengan AsyncStorage.
- Lihat suhu saat ini, kelembapan, dan kecepatan angin.
- Ganti satuan suhu antara Celsius dan Fahrenheit.
- Lihat prakiraan per jam untuk 24 jam ke depan dan prakiraan harian selama 7 hari.
- Tarik layar cuaca ke bawah untuk memperbarui data.
- Antarmuka berbahasa Indonesia dengan tema biru es dan aksen lembayung.

Data cuaca disediakan oleh [Open-Meteo](https://open-meteo.com/).

## Teknologi

- Expo SDK 58
- React Native 0.88
- React Navigation native stack
- AsyncStorage

## Persyaratan

- Node.js 22.13 atau lebih baru
- npm
- Expo Go untuk menjalankan aplikasi di perangkat fisik, atau Android Emulator untuk pengembangan Android

## Menjalankan aplikasi

1. Clone repository dan masuk ke folder proyek:

   ```bash
   git clone https://github.com/AhmadMarjuki-dev26/Praktikum3.git
   cd Praktikum3
   ```

2. Pasang dependensi:

   ```bash
   npm install
   ```

3. Jalankan server pengembangan Expo:

   ```bash
   npm start
   ```

4. Pindai QR code dengan Expo Go, atau tekan `a` di terminal untuk membuka aplikasi di Android Emulator.

Untuk menjalankan langsung di Android atau iOS, gunakan `npm run android` atau `npm run ios`. Build iOS lokal memerlukan macOS.

## Struktur proyek

```text
├── App.js              # Navigasi dan konfigurasi tampilan header
├── screens/
│   ├── CariKota.js     # Beranda, pencarian kota, dan kota favorit
│   └── Cuaca.js        # Kondisi cuaca dan prakiraan
├── app.json
├── package.json
└── index.js
```
