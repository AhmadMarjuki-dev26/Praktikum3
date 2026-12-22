import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const KUNCI_FAVORIT = '@cuacaapp/kota-favorit';

// `navigation` otomatis diberikan oleh React Navigation ke setiap layar.
export default function CariKota({ navigation }) {
  const [kata, setKata] = useState('');
  const [hasil, setHasil] = useState([]);
  const [favorit, setFavorit] = useState([]);
  const [memuat, setMemuat] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let aktif = true;
    AsyncStorage.getItem(KUNCI_FAVORIT)
      .then((tersimpan) => {
        if (aktif && tersimpan) setFavorit(JSON.parse(tersimpan));
      })
      .catch(() => {
        if (aktif) setError('Daftar kota favorit tidak dapat dibaca.');
      });
    return () => {
      aktif = false;
    };
  }, []);

  async function cari() {
    const q = kata.trim();
    if (q === '') return;

    setMemuat(true);
    setError('');
    try {
      // Template literal `...${variabel}` = f-string di Python.
      // encodeURIComponent mengamankan spasi/karakter khusus di URL.
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=id`;
      const res = await fetch(url); // mirip requests.get(url)
      if (!res.ok) throw new Error('Server bermasalah');
      const data = await res.json(); // mirip res.json() di Python

      // `??` = pakai nilai kanan jika kiri kosong (null/undefined)
      setHasil(data.results ?? []);
      if (!data.results) setError('Kota tidak ditemukan.');
    } catch (e) {
      setHasil([]);
      setError('Gagal mengambil data. Periksa koneksi internet.');
    } finally {
      setMemuat(false); // selalu dijalankan, berhasil maupun gagal
    }
  }

  async function ubahFavorit(kota) {
    const sudahAda = favorit.some((item) => item.id === kota.id);
    const terbaru = sudahAda
      ? favorit.filter((item) => item.id !== kota.id)
      : [...favorit, kota];

    try {
      await AsyncStorage.setItem(KUNCI_FAVORIT, JSON.stringify(terbaru));
      setFavorit(terbaru);
    } catch (e) {
      setError('Gagal menyimpan perubahan kota favorit.');
    }
  }

  function bukaCuaca(kota) {
    navigation.navigate('Cuaca', { kota });
  }

  const headerDaftar = (
    <View>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>LANGIT HARI INI</Text>
        <Text style={styles.judul}>Cuaca dekatmu</Text>
        <Text style={styles.deskripsi}>Temukan prakiraan kota yang ingin kamu pantau.</Text>
      </View>

      <View style={styles.barisCari}>
        <TextInput
          style={styles.input}
          value={kata}
          onChangeText={setKata}
          placeholder="Cari nama kota"
          placeholderTextColor="#8297A8"
          onSubmitEditing={cari}
          returnKeyType="search"
        />
        <Pressable style={styles.tombolCari} onPress={cari} accessibilityRole="button">
          <Text style={styles.teksTombolCari}>Cari</Text>
        </Pressable>
      </View>

      <View style={styles.judulBagian}>
        <Text style={styles.namaBagian}>Kota favorit</Text>
        <Text style={styles.jumlahFavorit}>{favorit.length}</Text>
      </View>
      {favorit.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gulirFavorit}>
          {favorit.map((item) => (
            <View key={String(item.id)} style={styles.kartuFavorit}>
              <Pressable
                style={styles.isiFavorit}
                onPress={() => bukaCuaca(item)}
                accessibilityRole="button"
                accessibilityLabel={`Lihat cuaca ${item.name}`}
              >
                <Text style={styles.namaFavorit} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.detailFavorit} numberOfLines={1}>
                  {[item.admin1, item.country].filter(Boolean).join(', ')}
                </Text>
              </Pressable>
              <Pressable
                style={styles.hapusFavorit}
                onPress={() => ubahFavorit(item)}
                accessibilityRole="button"
                accessibilityLabel={`Hapus ${item.name} dari favorit`}
              >
                <Text style={styles.teksHapus}>×</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.kosongFavorit}>
          <Text style={styles.teksKosong}>Kota yang kamu simpan akan muncul di sini.</Text>
        </View>
      )}

      <View style={[styles.judulBagian, styles.judulHasil]}>
        <Text style={styles.namaBagian}>{kata.trim() ? 'Hasil pencarian' : 'Jelajahi kota'}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={hasil}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.daftar}
        ListHeaderComponent={headerDaftar}
        ListEmptyComponent={
          memuat ? null : kata.trim() && error === '' ? (
            <Text style={styles.kosongHasil}>Kota belum ditemukan.</Text>
          ) : null
        }
        ListFooterComponent={
          <View>
            {memuat && <ActivityIndicator size="large" color="#8270B8" style={styles.memuat} />}
            {error !== '' && <Text style={styles.error}>{error}</Text>}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Pressable
              style={styles.isiHasil}
              onPress={() => bukaCuaca(item)}
              accessibilityRole="button"
            >
              <Text style={styles.namaHasil}>{item.name}</Text>
              <Text style={styles.detailHasil}>
                {[item.admin1, item.country].filter(Boolean).join(', ')}
              </Text>
            </Pressable>
            <Pressable
              style={[styles.tombolSimpan, favorit.some((kota) => kota.id === item.id) && styles.tombolTersimpan]}
              onPress={() => ubahFavorit(item)}
              accessibilityRole="button"
              accessibilityLabel={favorit.some((kota) => kota.id === item.id) ? 'Hapus dari favorit' : 'Simpan ke favorit'}
            >
              <Text style={styles.teksSimpan}>
                {favorit.some((kota) => kota.id === item.id) ? 'Tersimpan' : '+ Simpan'}
              </Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3FAFD' },
  daftar: { padding: 20, paddingBottom: 36 },
  hero: { paddingTop: 8, paddingBottom: 24 },
  eyebrow: { color: '#8270B8', fontSize: 11, fontWeight: '800', letterSpacing: 1.4 },
  judul: { color: '#17344D', fontSize: 32, fontWeight: '700', marginTop: 8 },
  deskripsi: { color: '#61798B', fontSize: 15, lineHeight: 22, marginTop: 6 },
  barisCari: { flexDirection: 'row', gap: 10, marginBottom: 28 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D5E8F0',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#17344D',
  },
  tombolCari: { backgroundColor: '#8270B8', borderRadius: 12, paddingHorizontal: 20, justifyContent: 'center' },
  teksTombolCari: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  judulBagian: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 12 },
  namaBagian: { color: '#17344D', fontSize: 19, fontWeight: '700' },
  jumlahFavorit: { color: '#8270B8', fontSize: 13, fontWeight: '700' },
  gulirFavorit: { marginHorizontal: -20, paddingHorizontal: 20, marginBottom: 26 },
  kartuFavorit: {
    width: 190,
    minHeight: 92,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E4F4FA',
    borderColor: '#CDE6F0',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginRight: 10,
  },
  isiFavorit: { flex: 1, justifyContent: 'center', minWidth: 0 },
  namaFavorit: { color: '#17344D', fontWeight: '700', fontSize: 16 },
  detailFavorit: { color: '#61798B', fontSize: 12, marginTop: 4 },
  hapusFavorit: { width: 30, height: 36, alignItems: 'center', justifyContent: 'center' },
  teksHapus: { color: '#8270B8', fontSize: 25, fontWeight: '400' },
  kosongFavorit: { backgroundColor: '#EAF5F9', borderRadius: 12, padding: 16, marginBottom: 26 },
  teksKosong: { color: '#61798B', fontSize: 14 },
  judulHasil: { marginBottom: 12 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: '#E1EDF2',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 9,
  },
  isiHasil: { flex: 1, minWidth: 0, paddingVertical: 2 },
  namaHasil: { fontSize: 16, fontWeight: '700', color: '#17344D' },
  detailHasil: { fontSize: 13, color: '#718797', marginTop: 4 },
  tombolSimpan: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 9, backgroundColor: '#F0ECF8' },
  tombolTersimpan: { backgroundColor: '#E4F4FA' },
  teksSimpan: { color: '#7160A6', fontSize: 12, fontWeight: '700' },
  kosongHasil: { color: '#718797', fontSize: 14, paddingVertical: 18, textAlign: 'center' },
  memuat: { marginTop: 20 },
  error: { color: '#B4234D', marginTop: 16, textAlign: 'center' },
});
