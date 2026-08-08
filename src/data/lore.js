module.exports = {
  world: {
    id: 'world',
    title: '🏰 SEJARAH & LORE RPG KINGDOM 3.0: ERA ZERO POINT GENESIS',
    icon: '🏰⚔️👑',
    summary: 'Misi Suci Para Pahlawan Manusia untuk Mengalahkan Raja Iblis dan Membebaskan Kerajaan.',
    content:
      `Kerajaan RPG Kingdom 3.0 berada di bawah ancaman kegelapan **Raja Iblis (Abyssal Demon King 👑👿)** yang membakar negeri dari **Singgasana Area 100 Zenith**.\n\n` +
      `Para petualang manusia biasa (Ksatria, Penyihir, Pemburu Bayangan) membangkitkan takdir di Monolit **Patung Dewa ???!?!?!** untuk menembus 100 Area di 10 World!`
  },

  worldsLore: [
    {
      world: 1,
      name: 'Wilayah Perbatasan Hutan Crimson',
      history: 'Wilayah perbatasan hutan kuno tempat serigala dan slime purba berkeliaran akibat rembesan energi kegelapan pertama Raja Iblis.',
      currentCondition: 'Pepohonan merah darah yang rindang namun menyimpan cengkeraman serigala purba.',
      transition: 'Mengalahkan Serigala Taring Purba membendung jalur masuk menuju jurang rawa tua.'
    },
    {
      world: 2,
      name: 'Lembah Batu Bayangan',
      history: 'Reruntuhan benteng pertahanan kuno yang hancur saat invasi pertama legiun iblis 500 tahun lalu.',
      currentCondition: 'Batu-batu rune raksasa yang bergerak hidup membentengi jalan setapak lembah.',
      transition: 'Pecahan batu golem membuka gerbang terowongan bawah tanah rawa tua.'
    },
    {
      world: 3,
      name: 'Rawa Air Mata Void',
      history: 'Rawa beracun tempat tinggal suku goblin perang yang menyembah bayangan kegelapan Raja Iblis.',
      currentCondition: 'Kabut kabur beracun dengan suara guncangan genderang perang goblin.',
      transition: 'Kekalahan Orgaz memaksa sisa legiun goblin mundur ke pintu Kuil Api Primordial.'
    },
    {
      world: 4,
      name: 'Kuil Api Primordial',
      history: 'Kuil kuno penempaan baja sakral Kerajaan yang kini dikuasai kadal magma bernapas lahar.',
      currentCondition: 'Udara panas membakar kulit dengan sungai lahar merah membara di sepanjang koridor kuil.',
      transition: 'Padamnya lahar kuil membuka jalan menanjak ke Pegunungan Salju Es.'
    },
    {
      world: 5,
      name: 'Istana Badai Temporal',
      history: 'Puncak pegunungan beku tempat yeti dan suku es mempertahankan wilayah beku mereka.',
      currentCondition: 'Angin badai es bertiup kencang dengan jurang beku terjal.',
      transition: 'Tanduk Raja Yeti membuka gerbang perbatasan puncak naga es.'
    },
    {
      world: 6,
      name: 'Gurun Pasir Takdir',
      history: 'Wilayah gurun es abadi di mana naga es primordial mengisolasi puncak gurun dari peradaban manusia.',
      currentCondition: 'Badai salju tak bertepi yang membekukan darah setiap petualang yang tidak bersiap.',
      transition: 'Tumbuhnya naga es meruntuhkan dinding es penyekat Kastil Terkutuk.'
    },
    {
      world: 7,
      name: 'Jurang Kelam Abyssal',
      history: 'Kastil gothic terkutuk tempat Lord Vampir Carmilla bersemayam dan menyedot darah pahlawan.',
      currentCondition: 'Lorong-lorong kelam yang diterangi lilin merah dengan bisikan panggilan vampir.',
      transition: 'Darah Carmilla menuntun langkah pahlawan menuju rawa racun abadi.'
    },
    {
      world: 8,
      name: 'Benteng Cherubim Citadel',
      history: 'Reruntuhan rawa gelap bekas benteng suci Kerajaan yang diracuni sihir hitam Penyihir Malakor.',
      currentCondition: 'Air rawa hitam pembawa busuk dan racun kutukan yang merusak armor.',
      transition: 'Tongkat sihir Malakor memutus segel penyekat gerbang pintu utama Abyss.'
    },
    {
      world: 9,
      name: 'Kastil Kegelapan Iblis',
      history: 'Wilayah pertahanan terluar Abyss tempat Jenderal Azazel melatih legiun elit iblis.',
      currentCondition: 'Langit hitam pekat berpetir merah dengan hawa intimidasi perang absolut.',
      transition: 'Kekalahan Azazel membuka pintu emas Singgasana Area 100 Raja Iblis Zenith!'
    },
    {
      world: 10,
      name: 'Singgasana Raja Iblis Zenith',
      history: 'Puncak kejayaan kegelapan tempat Abyssal Demon King bersemayam memimpin seluruh invasi.',
      currentCondition: 'Ruangan singgasana megah bernuansa kristal hitam dengan api merah primordial.',
      transition: 'Misi Utama Selesai! Raja Iblis ditaklukkan dan Kerajaan dibebaskan!'
    }
  ],

  npcs: {
    guildMaster: {
      name: 'Master Cedric the Silver Shield 🛡️',
      role: 'Guild Master Adventurer',
      quote: '"Selamat atas kenaikan Rank milikmu, Petualang! Ingat, pedang tajam tanpa kehormatan hanyalah sebilah besi karat!"'
    },
    merchant: {
      name: 'Barnaby the Wandering Collector 🎒📜',
      role: 'Traveling Merchant',
      quote: '"Oho! Barang langka dari dasar Abyss? Beli dengan Gold milikmu sebelum stokku diambil petualang lain!"'
    },
    mentor: {
      name: 'Elder Eldrin of the Void Temple 👴',
      role: 'Penasihat Kuil Ancient',
      quote: '"Tanganmu telah menyentuh Monolit Dewa ???!?!?!. Bangkitlah dan emban takdir keselamatan Kerajaan!"'
    },
    antagonist: {
      name: 'Malphas the Demon Messenger 🦅👿',
      role: 'Utusan Raja Iblis',
      quote: '"Manusia bodoh... Kalian tidak akan pernah menembus Singgasana Area 100 Raja Iblis kami!"'
    }
  },

  slothSubplot: {
    disguiseMotivation: 'Sloth (Sang Arsitek Siklus) menyamar sebagai Warga Desa Lemah Level 1 Tanpa Class di buku registrasi Guild agar keberadaan dan kekuatannya tidak terdeteksi oleh pandangan mata Raja Iblis.',
    protectionTarget: 'Penyamaran ini dilakukan khusus untuk menjaga Lamy (Dewi Lenna) dari ancaman target pembantaian legiun iblis.',
    revelationArc: 'Seiring pahlawan menembus Area demi Area, jejak aura emas perlahan terpancar dari balik bayangan desa pemula.'
  }
};
