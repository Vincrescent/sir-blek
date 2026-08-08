module.exports = {
  rarities: {
    ZAYIN: { name: 'ZAYIN', color: '#94a3b8', rate: 0.50, icon: '⚪' },
    TETH: { name: 'TETH', color: '#22c55e', rate: 0.30, icon: '🟢' },
    HE: { name: 'HE', color: '#38bdf8', rate: 0.14, icon: '🔵' },
    WAW: { name: 'WAW', color: '#a855f7', rate: 0.05, icon: '🟣' },
    ALEPH: { name: 'ALEPH', color: '#ef4444', rate: 0.01, icon: '🔴' }
  },

  cards: [
    // ZAYIN TIER
    { id: 'ego_penitence', name: 'Penitence — Mahkota Duri Truth', rarity: 'ZAYIN', atkBonus: 50, defBonus: 20, desc: 'E.G.O Mahkota Duri. Mengembalikan 5% HP saat memukul musuh.' },
    { id: 'ego_one_sin', name: 'One Sin — Tengkorak Pengakuan', rarity: 'ZAYIN', atkBonus: 80, defBonus: 30, desc: 'E.G.O Pengakuan Dosa. Menyerap kegelapan dan menambah 10% EXP.' },
    { id: 'ego_spark_match', name: 'Fourth Match Flame — Percikan Api', rarity: 'ZAYIN', atkBonus: 100, defBonus: 10, desc: 'Percikan awal api neraka. Memberikan 5% Burn Damage.' },

    // TETH TIER
    { id: 'ego_red_eyes_teth', name: 'Red Eyes — Spiderweb Slash', rarity: 'TETH', atkBonus: 500, defBonus: 250, desc: 'E.G.O Jaring Laba-laba Merah. Memiliki 15% kesempatan melumpuhkan (Stagger) musuh.' },
    { id: 'ego_soda', name: 'Soda — Lautan Berbusa', rarity: 'TETH', atkBonus: 400, defBonus: 400, desc: 'E.G.O Gelembung Samudra. Memulihkan 10% Mana per turn.' },
    { id: 'ego_lantern', name: 'Meat Lantern — Lentera Daging', rarity: 'TETH', atkBonus: 700, defBonus: 150, desc: 'E.G.O Umpan Daging. Meningkatkan Critical Chance sebesar 10%.' },

    // HE TIER
    { id: 'ego_fourth_match_he', name: 'Fourth Match Flame — Api Neraka', rarity: 'HE', atkBonus: 2500, defBonus: 800, desc: 'E.G.O Kebakaran Neraka. Menyebabkan 25% Hellfire Burn Stacks.' },
    { id: 'ego_laetitia', name: 'Laetitia — Boneka Air Mata', rarity: 'HE', atkBonus: 3000, defBonus: 1000, desc: 'E.G.O Boneka Hadiah. Memberikan 20% bonus Gold dari pertempuran.' },
    { id: 'ego_fell_bullet', name: 'Fell Bullet — Peluru Penembak Takdir', rarity: 'HE', atkBonus: 4500, defBonus: 500, desc: 'E.G.O Peluru Penembak. Mengabaikan 30% Defense musuh.' },

    // WAW TIER
    { id: 'ego_ardor_blossom', name: 'Ardor Blossom Star — Mawar Berapi Crimson', rarity: 'WAW', atkBonus: 20000, defBonus: 8000, desc: 'E.G.O Mawar Kebakaran Crimson. Menyebabkan 100% Critical Flame Damage.' },
    { id: 'ego_blind_obsession', name: 'Blind Obsession — Kompas Samudra Abyssal', rarity: 'WAW', atkBonus: 25000, defBonus: 10000, desc: 'E.G.O Obsesi Kebutaan. Meningkatkan seluruh status karakter sebesar 50%.' },
    { id: 'ego_solemn_lament', name: 'Solemn Lament — Kupu-kupu Pemakaman', rarity: 'WAW', atkBonus: 35000, defBonus: 12000, desc: 'E.G.O Ratapan Pemakaman. Mengeluarkan tebasan ganda Hitam & Putih.' },

    // ALEPH TIER (PUNCAK E.G.O)
    { id: 'ego_slash_zenith', name: 'S.L.A.S.H. — Crimson Zenith Executioner', rarity: 'ALEPH', atkBonus: 1000000, defBonus: 500000, desc: 'E.G.O Puncak Terinspirasi Ryōshū Sloth. Absolute Ruthless Termination yang memusnahkan seluruh boss secara instan!' },
    { id: 'ego_justitia', name: 'Justitia — Timbangan Keadilan Absolut', rarity: 'ALEPH', atkBonus: 800000, defBonus: 800000, desc: 'E.G.O Timbangan Keadilan. Mengubah 100% True Damage menjadi serangan abadi.' },
    { id: 'ego_sound_star', name: 'Sound of a Star — Paduan Suara Kosmis Kiamat', rarity: 'ALEPH', atkBonus: 1500000, defBonus: 300000, desc: 'E.G.O Suara Bintang Kiamat. Memikat realita dan memberikan 100,000,000% Damage!' }
  ]
};
