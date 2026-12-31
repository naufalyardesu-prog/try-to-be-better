'use strict';
// Bacaan tiap amalan: lafaz, terjemah, keutamaan, dan sumbernya. Lafaz dan nomor haditsnya dicocokin ke kitabnya di uji/bacaan.py.
// n = judul, x = dibaca berapa kali, ar = lafaz, t = terjemah, k = keutamaan, r = sumber, c = catatan
// q = ayat: [halaman mushaf, kata ke berapa, berapa kata, nama surat, tanda waqaf dan nomor ayat]. Digambar pakai huruf mushaf halaman itu, bukan diketik ulang
const BACAAN = (() => {
  const TAHLIL = 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ';
  const T_TAHLIL = 'Tidak ada tuhan yang berhak disembah selain Allah semata, tanpa sekutu. Milik-Nya kerajaan dan segala pujian, dan Dia Mahakuasa atas segala sesuatu.';
  const KURSI = { n: 'Ayat Kursi', x: 1, q: [[42, 82, 59, '', [7, 13, 21, 29, 36, 45, 50, 54, 58]]], t: 'Allah, tidak ada tuhan yang berhak disembah selain Dia, Yang Mahahidup, Yang terus mengurus makhluk-Nya. Dia tidak mengantuk dan tidak tidur. Milik-Nya semua yang ada di langit dan di bumi. Siapa yang bisa memberi syafaat di sisi-Nya tanpa izin-Nya? Dia tahu apa yang di hadapan mereka dan apa yang di belakang mereka, sedangkan mereka tidak menjangkau ilmu-Nya sedikit pun kecuali yang Dia kehendaki. Kursi-Nya meliputi langit dan bumi, dan menjaga keduanya tidak berat bagi-Nya. Dialah Yang Mahatinggi, Yang Mahaagung.' };
  const TIGA = { n: 'Al-Ikhlas, Al-Falaq, An-Nas', q: [[604, 0, 19, 'Al-Ikhlas', [4, 7, 12, 18]], [604, 19, 28, 'Al-Falaq', [4, 9, 15, 21, 27]], [604, 47, 26, 'An-Nas', [4, 7, 10, 15, 21, 25]]], t: 'Katakanlah: Dialah Allah Yang Maha Esa. Allah tempat bergantung segala sesuatu. Dia tidak beranak dan tidak diperanakkan, dan tidak ada satu pun yang setara dengan-Nya.|Katakanlah: Aku berlindung kepada Tuhan yang menguasai fajar, dari kejahatan makhluk yang Dia ciptakan, dari kejahatan malam saat gelap menyelimuti, dari kejahatan tukang sihir yang meniup buhul, dan dari kejahatan orang dengki saat dia dengki.|Katakanlah: Aku berlindung kepada Tuhan manusia, Raja manusia, Sembahan manusia, dari kejahatan bisikan setan yang sembunyi, yang membisikkan ke dada manusia, dari golongan jin dan manusia.' };

  const pagiPetang = p => { // p = 1 kalau petang
    const w = (a, b) => p ? b : a;
    return [
      { ...KURSI, k: w('Dibaca waktu pagi, dijaga dari gangguan jin sampai petang.', 'Dibaca waktu petang, dijaga dari gangguan jin sampai pagi.'), r: "HR. An-Nasa'i dan Ath-Thabrani, shahih. Shahih At-Targhib 662" },
      { ...TIGA, x: 3, k: 'Dibaca tiga kali tiap pagi dan petang, cukup bagimu dari segala sesuatu.', r: 'HR. Abu Dawud 5082, Tirmidzi 3575, hasan' },
      {
        n: w('Ashbahna wa ashbahal mulku lillah', 'Amsaina wa amsal mulku lillah'), x: 1,
        ar: w('أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ', 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ') + '، وَالْحَمْدُ لِلَّهِ، ' + TAHLIL + '، رَبِّ أَسْأَلُكَ ' + w('خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ', 'خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا') + '، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
        t: `Kami masuk waktu ${w('pagi', 'petang')}, dan seluruh kerajaan tetap milik Allah. Segala puji bagi Allah. ${T_TAHLIL} Tuhanku, aku minta kepada-Mu kebaikan ${w('hari', 'malam')} ini dan kebaikan sesudahnya, dan aku berlindung kepada-Mu dari keburukan ${w('hari', 'malam')} ini dan keburukan sesudahnya. Tuhanku, aku berlindung kepada-Mu dari rasa malas dan buruknya masa tua. Tuhanku, aku berlindung kepada-Mu dari azab di neraka dan azab di kubur.`,
        k: 'Nabi ﷺ membacanya tiap pagi dan petang.', r: 'HR. Muslim 2723'
      },
      {
        n: w('Allahumma bika ashbahna', 'Allahumma bika amsaina'), x: 1,
        ar: w('اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ', 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ'),
        t: w('Ya Allah, dengan-Mu kami masuk waktu pagi, dengan-Mu kami masuk waktu petang, dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu kami dibangkitkan.', 'Ya Allah, dengan-Mu kami masuk waktu petang, dengan-Mu kami masuk waktu pagi, dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu tempat kembali.'),
        k: 'Nabi ﷺ membacanya tiap pagi dan petang, dan mengajarkannya ke para sahabat.', r: 'HR. Abu Dawud 5068, Tirmidzi 3391, Al-Adab Al-Mufrad 1199, shahih'
      },
      {
        n: 'Sayyidul istighfar', x: 1,
        ar: 'اللَّهُمَّ أَنْتَ رَبِّي، لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
        t: 'Ya Allah, Engkau Tuhanku, tidak ada tuhan yang berhak disembah selain Engkau. Engkau menciptakanku dan aku hamba-Mu. Aku memegang janjiku kepada-Mu dan percaya janji-Mu, semampuku. Aku berlindung kepada-Mu dari keburukan yang kuperbuat. Aku mengakui nikmat-Mu kepadaku dan aku mengakui dosaku, maka ampunilah aku, karena tidak ada yang bisa mengampuni dosa selain Engkau.',
        k: w('Siapa membacanya siang hari dengan yakin lalu meninggal sebelum petang, dia termasuk penghuni surga.', 'Siapa membacanya malam hari dengan yakin lalu meninggal sebelum pagi, dia termasuk penghuni surga.'), r: 'HR. Bukhari 6306'
      },
      {
        n: "Allahumma 'afini fi badani", x: 3,
        ar: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ',
        t: 'Ya Allah, sehatkan badanku. Ya Allah, sehatkan pendengaranku. Ya Allah, sehatkan penglihatanku. Tidak ada tuhan yang berhak disembah selain Engkau. Ya Allah, aku berlindung kepada-Mu dari kekufuran dan kefakiran. Ya Allah, aku berlindung kepada-Mu dari azab kubur. Tidak ada tuhan yang berhak disembah selain Engkau.',
        k: 'Doa Nabi ﷺ, diulang tiga kali tiap pagi dan tiga kali tiap petang.', r: 'HR. Abu Dawud 5090. Sanadnya hasan menurut Al-Albani, sebagian ahli hadits menilainya lemah'
      },
      {
        n: "As'alukal 'afwa wal 'afiyah", x: 1,
        ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ، وَمِنْ خَلْفِي، وَعَنْ يَمِينِي، وَعَنْ شِمَالِي، وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي',
        t: 'Ya Allah, aku minta kepada-Mu ampunan dan keselamatan di dunia dan akhirat. Ya Allah, aku minta kepada-Mu ampunan dan keselamatan dalam agamaku, duniaku, keluargaku, dan hartaku. Ya Allah, tutupi aibku dan tenangkan rasa takutku. Ya Allah, jagalah aku dari depan, dari belakang, dari kanan, dari kiri, dan dari atasku. Aku berlindung dengan keagungan-Mu supaya tidak dibinasakan dari bawahku.',
        k: 'Nabi ﷺ tidak pernah meninggalkan doa ini tiap pagi dan petang.', r: 'HR. Abu Dawud 5074, Ibnu Majah 3871, shahih'
      },
      {
        n: "'Alimal ghaibi wasy syahadah", x: 1,
        ar: 'اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ، فَاطِرَ السَّمَوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ',
        t: 'Ya Allah, Yang mengetahui yang gaib dan yang nyata, Pencipta langit dan bumi, Tuhan dan Penguasa segala sesuatu. Aku bersaksi tidak ada tuhan yang berhak disembah selain Engkau. Aku berlindung kepada-Mu dari kejahatan diriku, dari kejahatan setan dan ajakan syiriknya, dan dari berbuat buruk pada diriku atau menimpakannya ke seorang Muslim.',
        k: 'Abu Bakar minta diajari bacaan pagi dan petang, lalu Nabi ﷺ mengajarkan yang ini. Dibaca juga sebelum tidur.', r: 'HR. Tirmidzi 3392 dan 3529, Abu Dawud 5067, shahih'
      },
      {
        n: 'Bismillahilladzi la yadhurru', x: 3,
        ar: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ، وَهُوَ السَّمِيعُ الْعَلِيمُ',
        t: 'Dengan nama Allah, yang bersama nama-Nya tidak ada sesuatu pun di bumi dan di langit yang bisa membahayakan. Dialah Yang Maha Mendengar, Yang Maha Mengetahui.',
        k: 'Siapa membacanya tiga kali tiap pagi dan petang, tidak ada yang membahayakannya.', r: 'HR. Tirmidzi 3388, Abu Dawud 5088, shahih'
      },
      {
        n: 'Radhitu billahi rabba', x: 3,
        ar: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ نَبِيًّا',
        t: 'Aku ridha Allah sebagai Tuhanku, Islam sebagai agamaku, dan Muhammad sebagai nabiku.',
        k: 'Siapa membacanya pagi dan petang, Allah akan membuatnya ridha.', r: 'HR. Tirmidzi 3389. Dihasankan Ibnu Baz, dilemahkan Al-Albani',
        c: 'Tanpa batas waktu haditsnya shahih: siapa mengucapkannya, wajib baginya surga. HR. Abu Dawud 1529'
      },
      {
        n: 'Ya Hayyu ya Qayyum', x: 1,
        ar: 'يَا حَيُّ يَا قَيُّومُ، بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
        t: 'Wahai Yang Mahahidup, wahai Yang terus mengurus makhluk-Nya, dengan rahmat-Mu aku minta tolong. Perbaikilah semua urusanku, dan jangan serahkan aku kepada diriku sendiri walau sekejap mata.',
        k: 'Wasiat Nabi ﷺ ke Fatimah, supaya dibaca tiap pagi dan petang.', r: "HR. An-Nasa'i dan Al-Hakim, hasan. Shahih At-Targhib 661"
      },
      {
        n: w("Ashbahna 'ala fithratil Islam", "Amsaina 'ala fithratil Islam"), x: 1,
        ar: w('أَصْبَحْنَا', 'أَمْسَيْنَا') + ' عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ',
        t: `Kami masuk waktu ${w('pagi', 'petang')} di atas fitrah Islam, di atas kalimat ikhlas, di atas agama Nabi kami Muhammad ﷺ, dan di atas agama bapak kami Ibrahim, yang lurus dan berserah diri, dan dia bukan termasuk orang-orang musyrik.`,
        k: 'Nabi ﷺ membacanya tiap pagi dan petang.', r: "HR. Ahmad 15360, shahih. Shahih Al-Jami' 4674"
      },
      ...(p ? [{
        n: "A'udzu bikalimatillah", x: 3,
        ar: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
        t: 'Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari kejahatan makhluk yang Dia ciptakan.',
        k: 'Siapa membacanya tiga kali waktu petang, malam itu sengatan berbisa tidak membahayakannya.', r: 'HR. Tirmidzi 3604, hasan. Asalnya di Muslim 2709'
      }] : [{
        n: "Subhanallahi wa bihamdihi 'adada khalqih", x: 3,
        ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ',
        t: 'Mahasuci Allah dan segala puji bagi-Nya, sebanyak makhluk-Nya, sesuai ridha diri-Nya, seberat Arasy-Nya, dan sebanyak tinta kalimat-kalimat-Nya.',
        k: 'Empat kalimat yang dibaca tiga kali, timbangannya mengalahkan dzikir Juwairiyah dari Subuh sampai waktu Dhuha.', r: 'HR. Muslim 2726'
      }, {
        n: "As'aluka 'ilman nafi'an", x: 1,
        ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
        t: 'Ya Allah, aku minta kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amal yang diterima.',
        k: 'Doa Nabi ﷺ begitu salam dari shalat Subuh.', r: 'HR. Ibnu Majah 925, shahih menurut Al-Albani'
      }]),
      {
        n: 'Tahlil', x: 1, ar: TAHLIL, t: T_TAHLIL,
        k: `Sekali baca: seperti memerdekakan satu budak keturunan Ismail, dicatat 10 kebaikan, dihapus 10 dosa, naik 10 derajat, dan dijaga dari setan sampai ${w('petang', 'pagi')}.`, r: 'HR. Abu Dawud 5077, shahih',
        c: 'Sanggup 100 kali sehari? Pahalanya seperti memerdekakan 10 budak. HR. Bukhari 3293'
      },
      {
        n: 'Subhanallahi wa bihamdih', x: 100, ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', t: 'Mahasuci Allah dan segala puji bagi-Nya.',
        k: 'Dibaca 100 kali pagi dan petang: di hari kiamat tidak ada yang datang membawa lebih baik, kecuali yang membaca sebanyak itu atau lebih.', r: 'HR. Muslim 2692'
      }
    ];
  };

  const BUIH = 'Tasbih, tahmid, takbir masing-masing 33 kali lalu ditutup tahlil: kesalahan diampuni walau sebanyak buih di lautan.';
  return {
    dz_pagi: pagiPetang(0),
    dz_petang: pagiPetang(1),
    dz_shalat: [
      { n: 'Istighfar', x: 3, ar: 'أَسْتَغْفِرُ اللَّهَ', t: 'Aku minta ampun kepada Allah.', k: 'Tiap selesai shalat, Nabi ﷺ mulai dengan istighfar tiga kali.', r: 'HR. Muslim 591' },
      { n: 'Allahumma antas salam', x: 1, ar: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ', t: 'Ya Allah, Engkau Mahasejahtera dan dari-Mu kesejahteraan. Mahaberkah Engkau, wahai Pemilik keagungan dan kemuliaan.', k: 'Dibaca Nabi ﷺ begitu selesai salam, sebelum beranjak.', r: 'HR. Muslim 592' },
      { n: "La mani'a lima a'thait", x: 1, ar: TAHLIL + '، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ', t: T_TAHLIL + ' Ya Allah, tidak ada yang bisa menahan apa yang Engkau beri, tidak ada yang bisa memberi apa yang Engkau tahan, dan kekayaan tidak berguna bagi pemiliknya di hadapan-Mu.', k: 'Dibaca Nabi ﷺ di ujung tiap shalat wajib.', r: 'HR. Bukhari 844, Muslim 593' },
      { n: 'La haula wa la quwwata illa billah', x: 1, ar: TAHLIL + '، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، لَا إِلَهَ إِلَّا اللَّهُ، وَلَا نَعْبُدُ إِلَّا إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ، لَا إِلَهَ إِلَّا اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْكَافِرُونَ', t: T_TAHLIL + ' Tidak ada daya dan kekuatan kecuali dengan pertolongan Allah. Tidak ada tuhan yang berhak disembah selain Allah, dan kami tidak menyembah selain Dia. Milik-Nya nikmat, karunia, dan pujian yang baik. Tidak ada tuhan yang berhak disembah selain Allah, kami memurnikan agama untuk-Nya walau orang-orang kafir tidak suka.', k: 'Nabi ﷺ bertahlil dengan kalimat ini di ujung tiap shalat.', r: 'HR. Muslim 594' },
      { n: 'Tasbih', x: 33, ar: 'سُبْحَانَ اللَّهِ', t: 'Mahasuci Allah.', k: BUIH, r: 'HR. Muslim 597' },
      { n: 'Tahmid', x: 33, ar: 'الْحَمْدُ لِلَّهِ', t: 'Segala puji bagi Allah.', k: BUIH, r: 'HR. Muslim 597' },
      { n: 'Takbir', x: 33, ar: 'اللَّهُ أَكْبَرُ', t: 'Allah Mahabesar.', k: BUIH, r: 'HR. Muslim 597' },
      { n: 'Tahlil', x: 1, ar: TAHLIL, t: T_TAHLIL, k: BUIH, r: 'HR. Muslim 597' },
      { ...KURSI, k: 'Siapa membacanya tiap selesai shalat wajib, tidak ada yang menghalanginya masuk surga selain kematian.', r: "HR. An-Nasa'i di As-Sunan Al-Kubra 9928, shahih menurut Al-Albani" },
      { ...TIGA, x: 1, k: "Nabi ﷺ menyuruh 'Uqbah bin 'Amir membaca surat-surat perlindungan di ujung tiap shalat.", r: 'HR. Abu Dawud 1523, shahih', c: 'Habis Subuh dan Maghrib, tiga kalinya udah ada di dzikir pagi dan petang.' },
      { n: "Allahumma a'inni 'ala dzikrika", x: 1, ar: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', t: 'Ya Allah, tolong aku untuk mengingat-Mu, bersyukur kepada-Mu, dan beribadah kepada-Mu dengan baik.', k: "Wasiat Nabi ﷺ ke Mu'adz: jangan pernah tinggalkan ini di ujung tiap shalat.", r: 'HR. Abu Dawud 1522, shahih' }
    ],
    istighfar: [{ n: 'Istighfar', x: 100, ar: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', t: 'Aku minta ampun kepada Allah dan bertobat kepada-Nya.', k: 'Nabi ﷺ bersumpah beliau istighfar dan bertobat lebih dari 70 kali sehari, dan di riwayat lain 100 kali.', r: 'HR. Bukhari 6307, Muslim 2702' }],
    shalawat: [{ n: 'Shalawat', x: 100, ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ', t: 'Ya Allah, limpahkan shalawat kepada Muhammad dan keluarga Muhammad.', k: 'Siapa bershalawat sekali untuk Nabi ﷺ, Allah bershalawat sepuluh kali untuknya.', r: "HR. Muslim 408. Lafaznya HR. An-Nasa'i 1292, shahih",
      lain: { n: 'Yang paling lengkap: Shalawat Ibrahimiyah', ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ', t: 'Ya Allah, limpahkan shalawat kepada Muhammad dan keluarga Muhammad, sebagaimana Engkau limpahkan kepada Ibrahim dan keluarga Ibrahim. Engkau Maha Terpuji, Mahamulia. Ya Allah, berkahilah Muhammad dan keluarga Muhammad, sebagaimana Engkau berkahi Ibrahim dan keluarga Ibrahim. Engkau Maha Terpuji, Mahamulia.', r: 'HR. Bukhari 3370' } }]
  };
})();
// Doa pendek yang nempel di amalan lain, muncul di lembar rinciannya
const DOA = {
  witir: { n: 'Habis salam witir, tiga kali', ar: 'سُبْحَانَ الْمَلِكِ الْقُدُّوسِ', t: 'Mahasuci Raja Yang Mahasuci. Yang ketiga dibaca lebih keras.', r: "HR. An-Nasa'i 1732, shahih" },
  puasa: { n: 'Pas berbuka', ar: 'ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ', t: 'Dahaga sudah hilang, urat-urat sudah basah, dan pahalanya tetap, insyaallah.', r: 'HR. Abu Dawud 2357, hasan' }
};
// Amalan yang bacaannya mushaf. Al-Kahfi dan Al-Mulk cuma sebatas halamannya
const HALAMAN = { tilawah: [1, 604], murojaah: [1, 604], kahfi: [293, 304], mulk: [562, 564] };
