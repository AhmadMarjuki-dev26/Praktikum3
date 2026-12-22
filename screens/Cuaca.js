import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

// Kode cuaca dari API (standar WMO) diubah menjadi teks Indonesia.
function deskripsi(kode) {
  if (kode === 0) return 'Cerah';
  if (kode <= 3) return 'Berawan';
  if (kode === 45 || kode === 48) return 'Berkabut';
  if (kode >= 51 && kode <= 57) return 'Gerimis';
  if (kode >= 61 && kode <= 67) return 'Hujan';
  if (kode >= 71 && kode <= 77) return 'Salju';
  if (kode >= 80 && kode <= 82) return 'Hujan lebat';
  if (kode >= 95) return 'Badai petir';
  return 'Tidak diketahui';
}

// `route.params` berisi data yang dikirim dari layar sebelumnya.
export default function Cuaca({ route }) {
  const { kota } = route.params;
  const [satuan, setSatuan] = useState('C');

  // Tiga keadaan yang selalu ada saat mengambil data dari internet:
  const [data, setData] = useState(null);   // berhasil
  const [memuat, setMemuat] = useState(true); // sedang memuat
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');   // gagal

  async function ambilCuaca(pemuatanAwal = false) {
    if (pemuatanAwal) setMemuat(true);
    else setRefreshing(true);
    setError('');

    try {
      const url =
        'https://api.open-meteo.com/v1/forecast' +
        `?latitude=${kota.latitude}&longitude=${kota.longitude}` +
        '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code' +
        '&hourly=temperature_2m,weather_code' +
        '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
        '&timezone=auto';
      const res = await fetch(url);
      if (!res.ok) throw new Error('Server bermasalah');
      setData(await res.json());
    } catch (e) {
      setError('Gagal mengambil data cuaca. Periksa koneksi internet.');
    } finally {
      setMemuat(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    ambilCuaca(true);
  }, [kota.latitude, kota.longitude]); // jalan lagi jika koordinat berubah

  if (memuat && !data) {
    return (
      <View style={styles.tengah}>
        <ActivityIndicator size="large" color="#8270B8" />
      </View>
    );
  }

  const { current, daily, hourly } = data ?? {};
  const suhu = (nilai) =>
    Math.round(satuan === 'C' ? nilai : (nilai * 9) / 5 + 32);
  const indeksJam = hourly?.time.findIndex(
    (waktu) => new Date(waktu).getTime() >= new Date(current.time).getTime(),
  ) ?? -1;
  const jamMulai = Math.max(indeksJam, 0);
  const prakiraanJam = hourly
    ? hourly.time.slice(jamMulai, jamMulai + 24).map((waktu, i) => ({
        waktu,
        suhu: hourly.temperature_2m[jamMulai + i],
        kode: hourly.weather_code[jamMulai + i],
      }))
    : [];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.konten}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => ambilCuaca()}
          colors={['#8270B8']}
          tintColor="#8270B8"
          progressBackgroundColor="#FFFFFF"
        />
      }
    >
      {!data ? (
        <View style={styles.pesanError}>
          <Text style={styles.error}>{error}</Text>
          <Pressable style={styles.tombolCoba} onPress={() => ambilCuaca()}>
            <Text style={styles.teksTombolCoba}>Coba lagi</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.kartuCuaca}>
            <View style={styles.barisAtas}>
              <View style={styles.labelLokasi}>
                <Text style={styles.eyebrow}>KONDISI SAAT INI</Text>
                <Text style={styles.kota} numberOfLines={1}>
                  {[kota.name, kota.admin1].filter(Boolean).join(', ')}
                </Text>
              </View>
              <View style={styles.pilihanSatuan}>
                {['C', 'F'].map((pilihan) => (
                  <Pressable
                    key={pilihan}
                    accessibilityRole="button"
                    accessibilityState={{ selected: satuan === pilihan }}
                    onPress={() => setSatuan(pilihan)}
                    style={[
                      styles.tombolSatuan,
                      satuan === pilihan && styles.tombolSatuanAktif,
                    ]}
                  >
                    <Text style={[styles.teksSatuan, satuan === pilihan && styles.teksSatuanAktif]}>
                      °{pilihan}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <Text style={styles.suhu}>{suhu(current.temperature_2m)}°{satuan}</Text>
            <Text style={styles.kondisi}>{deskripsi(current.weather_code)}</Text>
            <View style={styles.garisInfo} />
            <Text style={styles.detail}>
              Kelembapan {current.relative_humidity_2m}%  ·  Angin {current.wind_speed_10m} km/jam
            </Text>
          </View>

          <View style={styles.kepalaBagian}>
            <Text style={styles.judulBagian}>24 jam ke depan</Text>
            <Text style={styles.subjudulBagian}>Per jam</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gulirJam}>
            {prakiraanJam.map((item, i) => (
              <View key={item.waktu} style={[styles.kartuJam, i === 0 && styles.kartuJamKini]}>
                <Text style={styles.waktuJam}>{i === 0 ? 'Sekarang' : item.waktu.slice(11, 16)}</Text>
                <Text style={styles.kondisiJam}>{deskripsi(item.kode)}</Text>
                <Text style={styles.suhuJam}>{suhu(item.suhu)}°</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.kepalaBagian}>
            <Text style={styles.judulBagian}>7 hari ke depan</Text>
            <Text style={styles.subjudulBagian}>Harian</Text>
          </View>
          {daily.time.map((tgl, i) => (
            <View key={tgl} style={styles.barisHari}>
              <Text style={styles.hari}>{HARI[new Date(tgl + 'T00:00:00').getDay()]}</Text>
              <Text style={styles.kondisiHari}>{deskripsi(daily.weather_code[i])}</Text>
              <Text style={styles.rentang}>
                {suhu(daily.temperature_2m_min[i])}° / {suhu(daily.temperature_2m_max[i])}°{satuan}
              </Text>
            </View>
          ))}
          {error !== '' && <Text style={styles.errorRefresh}>{error}</Text>}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3FAFD' },
  konten: { padding: 20, paddingBottom: 36 },
  tengah: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3FAFD', padding: 24 },
  pesanError: { flex: 1, minHeight: 260, alignItems: 'center', justifyContent: 'center' },
  error: { color: '#A64268', textAlign: 'center', lineHeight: 22 },
  tombolCoba: { backgroundColor: '#8270B8', borderRadius: 10, paddingHorizontal: 18, paddingVertical: 11, marginTop: 16 },
  teksTombolCoba: { color: '#FFFFFF', fontWeight: '700' },
  kartuCuaca: { backgroundColor: '#E4F4FA', borderColor: '#CDE6F0', borderWidth: 1, borderRadius: 18, padding: 22, marginBottom: 28 },
  barisAtas: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  labelLokasi: { flex: 1, minWidth: 0 },
  eyebrow: { color: '#8270B8', fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  pilihanSatuan: { flexDirection: 'row', backgroundColor: '#D5EAF2', borderRadius: 9, padding: 3 },
  tombolSatuan: { minWidth: 38, alignItems: 'center', paddingVertical: 6, borderRadius: 7 },
  tombolSatuanAktif: { backgroundColor: '#8270B8' },
  teksSatuan: { color: '#607A8D', fontWeight: '700' },
  teksSatuanAktif: { color: '#FFFFFF' },
  kota: { color: '#17344D', fontSize: 16, fontWeight: '600', marginTop: 5 },
  suhu: { color: '#17344D', fontSize: 66, fontWeight: '700', marginTop: 14 },
  kondisi: { color: '#7160A6', fontSize: 20, fontWeight: '600', marginTop: -4 },
  garisInfo: { height: 1, backgroundColor: '#CDE3EC', marginTop: 20, marginBottom: 12 },
  detail: { color: '#587286', fontSize: 13, lineHeight: 20 },
  kepalaBagian: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 },
  judulBagian: { fontSize: 19, fontWeight: '700', color: '#17344D' },
  subjudulBagian: { color: '#8270B8', fontSize: 12, fontWeight: '700' },
  gulirJam: { marginHorizontal: -20, paddingHorizontal: 20, marginBottom: 28 },
  kartuJam: {
    width: 104,
    minHeight: 124,
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0EDF2',
    borderRadius: 13,
    padding: 12,
    marginRight: 9,
  },
  kartuJamKini: { backgroundColor: '#F0ECF8', borderColor: '#DCD3EF' },
  waktuJam: { color: '#17344D', fontSize: 12, fontWeight: '700' },
  kondisiJam: { color: '#718797', fontSize: 11, marginTop: 12 },
  suhuJam: { color: '#7160A6', fontSize: 24, fontWeight: '700', marginTop: 4 },
  barisHari: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5EFF3',
    borderRadius: 11,
    padding: 14,
    marginBottom: 9,
  },
  hari: { width: 48, fontWeight: '700', color: '#17344D' },
  kondisiHari: { flex: 1, color: '#61798B', fontSize: 13 },
  rentang: { color: '#7160A6', fontWeight: '700' },
  errorRefresh: { color: '#A64268', textAlign: 'center', marginTop: 10 },
});
