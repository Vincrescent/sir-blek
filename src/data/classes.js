module.exports = {
  // CLASS STARTER PEMULA
  novice: {
    id: 'novice',
    name: 'Petualang Pemula 🎒',
    rarity: 'Common',
    description: 'Petualang pemula yang baru memulai perjalanan. Sentuh Patung Dewa ???!?!?! untuk membangkitkan takdir Class sejati Anda!',
    baseHp: 150,
    baseMana: 50,
    baseAttack: 25,
    baseDefense: 15,
    passiveTrait: {
      name: 'Semangat Pemula 🎒',
      description: 'Meningkatkan perolehan Gold sebesar +10% dari pertarungan.'
    },
    skills: [
      { id: 'novice_1', name: 'Tebasan Pedang Biasa', type: 'Active', cooldown: 10, manaCost: 0, multiplier: 1.2, staggerBonus: 10, bleedBonus: 0, icon: '⚔️', description: 'Tebasan fisik dasar 120% ATK (+10 Stagger).' }
    ],
    ultimate: {
      name: 'Pukulan Neff Pemula 👊',
      type: 'Ultimate',
      cooldown: 60,
      multiplier: 2.0,
      icon: '💥',
      flavorText: '"Serangan nekat seorang petualang yang belum mengenal rasa takut!"',
      description: 'Pukulan nekat memberikan 200% ATK.'
    }
  },

  // CLASS UNIQUE TUNGGAL (HANYA 1 ORANG DI SELURUH SERVER!)
  hero_chosen: {
    id: 'hero_chosen',
    name: 'Pahlawan Sejati 👑⚔️ [UNIQUE 1/1]',
    rarity: 'UNIQUE (1 Server)',
    isUniqueOneOfOne: true,
    description: 'Class Unik Tunggal Takdir Kerajaan! Hanya 1 petualang di seluruh server yang terpilih oleh Dewa ???!?!?! untuk menyandang gelar Pahlawan Sejati pembasmi Raja Iblis.',
    baseHp: 600,
    baseMana: 300,
    baseAttack: 110,
    baseDefense: 60,
    passiveTrait: {
      name: 'Takdir Tunggal Pahlawan 👑⚔️',
      description: 'Kebal terhadap Stagger Stun, bonus +30% ATK & DEF, serta setiap serangan otomatis memberikan +3 Bleed Stacks.'
    },
    skills: [
      { id: 'hero_1', name: 'Tebasan Cahaya Suci', type: 'Active', cooldown: 20, manaCost: 15, multiplier: 3.8, staggerBonus: 80, bleedBonus: 3, icon: '👑✨', description: 'Tebasan cahaya memberikan 380% ATK + 80 Stagger Gauge + 3 Bleed Stacks.' },
      { id: 'hero_2', name: 'Aegis Jiwa Pahlawan', type: 'Active', cooldown: 35, manaCost: 25, multiplier: 2.5, staggerBonus: 0, bleedBonus: 0, icon: '👑🛡️', description: 'Memulihkan 25% Max HP & memantulkan 30% damage musuh selama 1 turn.' }
    ],
    ultimate: {
      name: 'Puncak Kejayaan Pedang Pahlawan 👑⚡',
      type: 'Ultimate',
      cooldown: 75,
      multiplier: 6.0,
      staggerInstantBreak: true,
      bleedBonus: 10,
      icon: '👑⚡',
      flavorText: '"Satu-satunya tebasan takdir yang ditakdirkan untuk membelah tahta Raja Iblis!"',
      description: 'Tebasan takdir puncak memberikan 600% True Damage + Instant Stagger Break + 10 Bleed Stacks!'
    }
  },

  // CLASS RARE — KSATRIA PEDANG
  swordmaster: {
    id: 'swordmaster',
    name: 'Ksatria Pedang ⚔️',
    rarity: 'Rare',
    rarityRate: '24%',
    description: 'Petarung pedang terampil dengan teknik tebasan presisi tinggi.',
    baseHp: 300,
    baseMana: 100,
    baseAttack: 55,
    baseDefense: 30,
    passiveTrait: {
      name: 'Niat Pedang Berani ⚔️',
      description: 'Meningkatkan perolehan Stagger Gauge musuh sebesar +20% dari seluruh serangan.'
    },
    skills: [
      { id: 'sword_1', name: 'Tebasan Angin Tajam', type: 'Active', cooldown: 15, manaCost: 10, multiplier: 2.5, staggerBonus: 40, bleedBonus: 0, icon: '⚔️💨', description: 'Tebasan cepat memberikan 250% ATK + 40 Stagger Gauge.' },
      { id: 'sword_2', name: 'Tebasan Silang Ganda', type: 'Active', cooldown: 30, manaCost: 15, multiplier: 3.0, staggerBonus: 20, bleedBonus: 3, icon: '⚔️⚔️', description: 'Tebasan ganda memberikan 300% ATK + 3 Bleed Stacks.' }
    ],
    ultimate: {
      name: 'Tebasan Bintang Ksatria ⚔️⭐',
      type: 'Ultimate',
      cooldown: 80,
      multiplier: 4.5,
      staggerInstantBreak: true,
      icon: '⚔️⭐',
      flavorText: '"Tebasan lurus presisi tinggi yang membelah kegelapan malam Kerajaan!"',
      description: 'Tebasan bintang memberikan 450% ATK + Melumpuhkan Stagger Gauge Musuh secara Instan!'
    }
  },

  // CLASS RARE — PENYIHIR AGUNG
  archmage: {
    id: 'archmage',
    name: 'Penyihir Agung 🔮',
    rarity: 'Rare',
    rarityRate: '24%',
    description: 'Pengendali sihir elemen dengan daya hancur area yang kuat.',
    baseHp: 220,
    baseMana: 250,
    baseAttack: 60,
    baseDefense: 20,
    passiveTrait: {
      name: 'Resonansi Elemen 🔮✨',
      description: 'Memulihkan +10 Mana per turn & meningkatkan Spell Damage sebesar +25%.'
    },
    skills: [
      { id: 'mage_1', name: 'Ledakan Api Elemen', type: 'Active', cooldown: 15, manaCost: 15, multiplier: 2.8, staggerBonus: 30, bleedBonus: 2, icon: '🔥', description: 'Ledakan api memberikan 280% AoE Damage + 2 Bleed Stacks.' },
      { id: 'mage_2', name: 'Pembekuan Es Absolut', type: 'Active', cooldown: 35, manaCost: 25, multiplier: 2.0, staggerBonus: 60, bleedBonus: 0, icon: '🧊', description: 'Serangan es memberikan 200% Damage + Membekukan Stagger Gauge musuh (+60 Stagger).' }
    ],
    ultimate: {
      name: 'Badai Meteoric Primordial ☄️💥',
      type: 'Ultimate',
      cooldown: 85,
      multiplier: 5.0,
      bleedBonus: 10,
      icon: '☄️💥',
      flavorText: '"Hujan meteor pembakar bumi dipanggil dari puncak langit kuno!"',
      description: 'Hujan meteor memberikan 500% AoE Damage + 10 Bleed Stacks ke seluruh musuh!'
    }
  },

  // CLASS EPIC — PEMBURU BAYANGAN
  assassin: {
    id: 'assassin',
    name: 'Pemburu Bayangan 🗡️',
    rarity: 'Epic',
    rarityRate: '20%',
    description: 'Pembunuh cepat yang menyerang dari balik kegelapan dengan sinergi Bleed mendalam.',
    baseHp: 250,
    baseMana: 120,
    baseAttack: 65,
    baseDefense: 22,
    passiveTrait: {
      name: 'Seni Darah Bayangan 🗡️🩸',
      description: 'Setiap serangan fisik otomatis menambah +2 Bleed Stacks. Musuh yang menderita Bleed menerima +20% damage tambahan.'
    },
    skills: [
      { id: 'assassin_1', name: 'Tebasan Bayangan Gelap', type: 'Active', cooldown: 20, manaCost: 15, multiplier: 2.8, staggerBonus: 25, bleedBonus: 5, icon: '🗡️', description: 'Serangan bayangan memberikan 280% ATK + 5 Bleed Stacks.' },
      { id: 'assassin_2', name: 'Langkah Bayangan Penuh Racun', type: 'Active', cooldown: 35, manaCost: 20, multiplier: 2.2, staggerBonus: 50, bleedBonus: 3, icon: '👟💨', description: 'Tusukan racun memberikan 220% ATK + 50 Stagger Gauge.' }
    ],
    ultimate: {
      name: 'Eksplosivitas Crimson Bleed Burst 🩸💥',
      type: 'Ultimate',
      cooldown: 90,
      multiplier: 3.5,
      detonateBleed: true,
      icon: '🩸💥',
      flavorText: '"Tebasan tak terlihat yang meledakkan seluruh aliran darah musuh dalam sekejap!"',
      description: 'Meledakkan seluruh Bleed Stacks musuh instan! Memberikan 350% ATK + (100% ATK x Jumlah Bleed Stacks)!'
    }
  },

  // CLASS EPIC — PELINDUNG SUCI
  paladin: {
    id: 'paladin',
    name: 'Pelindung Suci 🛡️',
    rarity: 'Epic',
    rarityRate: '20%',
    description: 'Ksatria perisai suci dengan pertahanan kokoh pelindung kerajaan.',
    baseHp: 380,
    baseMana: 150,
    baseAttack: 45,
    baseDefense: 45,
    passiveTrait: {
      name: 'Benteng Perisai Kerajaan 🛡️✨',
      description: 'Mengurangi seluruh damage yang diterima sebesar 25% dan memantulkan 15% damage kembali ke musuh.'
    },
    skills: [
      { id: 'paladin_1', name: 'Hantaman Perisai Cahaya', type: 'Active', cooldown: 25, manaCost: 15, multiplier: 2.5, staggerBonus: 60, bleedBonus: 0, icon: '🛡️💥', description: 'Hantaman perisai memberikan 250% ATK + 60 Stagger Gauge.' },
      { id: 'paladin_2', name: 'Doa Pemulihan Kerajaan', type: 'Active', cooldown: 45, manaCost: 30, healPercent: 0.30, clearBleed: true, icon: '🧪✨', description: 'Memulihkan 30% Max HP & menghapus seluruh efek Bleed.' }
    ],
    ultimate: {
      name: 'Aegis Suci Pelindung Jiwa 🛡️☀️',
      type: 'Ultimate',
      cooldown: 110,
      multiplier: 4.0,
      invulnerable: true,
      icon: '🛡️☀️',
      flavorText: '"Dinding benteng suci yang tak pernah runtuh di hadapan kegelapan Raja Iblis!"',
      description: 'Memberikan 100% Invulnerability Shield selama 1 turn + Counter Attack 400% ATK!'
    }
  },

  // CLASS LEGENDARY — PEMANAH JITU
  ranger: {
    id: 'ranger',
    name: 'Pemanah Jitu 🏹',
    rarity: 'Legendary',
    rarityRate: '7%',
    description: 'Pemanah ulung yang mampu menembus titik lemah musuh dengan presisi Stagger.',
    baseHp: 320,
    baseMana: 180,
    baseAttack: 75,
    baseDefense: 28,
    passiveTrait: {
      name: 'Mata Elang Pemburu 🏹🎯',
      description: 'Bonus Critical Damage +40% dan memberikan +50% ekstra damage saat musuh dalam kondisi Stagger Broken.'
    },
    skills: [
      { id: 'ranger_1', name: 'Panah Penembus Zirah', type: 'Active', cooldown: 25, manaCost: 20, multiplier: 3.2, ignoreDef: 0.30, staggerBonus: 40, icon: '🏹🎯', description: 'Tembakan presisi memberikan 320% ATK + Mengabaikan 30% DEF musuh.' },
      { id: 'ranger_2', name: 'Jebakan Kawat Pembeli Bleed', type: 'Active', cooldown: 40, manaCost: 20, multiplier: 2.0, bleedBonus: 8, icon: '🕸️', description: 'Jebakan tajam memberikan 200% ATK + 8 Bleed Stacks.' }
    ],
    ultimate: {
      name: 'Panah Takdir Pembelah Langit 🏹🌌',
      type: 'Ultimate',
      cooldown: 100,
      multiplier: 5.5,
      staggerBonusMultiplier: 1.5,
      icon: '🏹🌌',
      flavorText: '"Satu tembakan panah yang tak pernah meleset dari menembus jantung takdir!"',
      description: 'Tembakan takdir memberikan 550% ATK (Jika musuh ter-Stagger, damage meningkat menjadi 825% True Damage)!'
    }
  },

  // CLASS MYTHIC — KSATRIA NAGA
  dragon_knight: {
    id: 'dragon_knight',
    name: 'Ksatria Naga 🐉',
    rarity: 'Mythic',
    rarityRate: '3%',
    description: 'Ksatria elit berdarah naga yang menguasai api primordial pembakar iblis.',
    baseHp: 500,
    baseMana: 250,
    baseAttack: 90,
    baseDefense: 50,
    passiveTrait: {
      name: 'Darah Naga Primordial 🐉🔥',
      description: 'Saat HP di bawah 50%, ATK bertambah +30% & Stagger Resistance meningkat +50%.'
    },
    skills: [
      { id: 'dragon_1', name: 'Tebasan Api Melahap', type: 'Active', cooldown: 30, manaCost: 25, selfHpCost: 0.10, multiplier: 3.8, staggerBonus: 100, icon: '🗡️🔥', description: 'Pengorbanan 10% HP sendiri untuk tebasan api 380% ATK + 100 Stagger Gauge!' },
      { id: 'dragon_2', name: 'Sisik Naga Pembakar', type: 'Active', cooldown: 45, manaCost: 30, reflectBleed: true, multiplier: 2.5, bleedBonus: 4, icon: '🛡️🔥', description: 'Baju naga memberikan 250% ATK + Reflek damage sebagai 4 Bleed Stacks.' }
    ],
    ultimate: {
      name: 'Semburan Kiamat Api Primordial 🐉💥',
      type: 'Ultimate',
      cooldown: 120,
      multiplier: 6.0,
      staggerInstantBreak: true,
      bleedBonus: 15,
      icon: '🐉💥',
      flavorText: '"Nafas sang naga kuno membakar seluruh negeri musuh hingga menjadi abu!"',
      description: 'Semburan naga kiamat memberikan 600% ATK + Instant Stagger Break + 15 Bleed Stacks!'
    }
  },

  // EKSKLUSIF SLOTH (CATALYST ENTITY ???!?!?!?)
  ryoshu_sloth: {
    id: 'ryoshu_sloth',
    name: 'Ryōshū — Crimson Artisan [???!!?!?] 🩸🎨⚔️',
    icon: '🩸🎨⚔️',
    element: 'crimson_art',
    exclusiveUserId: '379604922716389408',
    description: 'Class Eksklusif Entity ???!?!??? — Seniman Darah & Pedang (A.R.T. — Absolute Ruthless Termination).',
    baseHp: 50000000000000000000000000,
    baseMana: 1000000000000,
    baseAttack: 1e300,
    baseDefense: 2500000000000000000000000,
    passiveTrait: {
      name: 'Cataclysmic Catalyst Entity 🩸🎨',
      description: 'Tidakkah kau lihat? Seluruh pertarungan adalah mahakarya seni darah tak terbatas.'
    },
    skills: [
      { id: 'ryoshu_1', name: 'S.L.A.S.H.', type: 'Active', cooldown: 0, manaCost: 0, multiplier: 1000000.0, bleedBonus: 99, icon: '🩸⚔️', description: 'Slash. Lopping. All. Sinners. Here. 100,000,000% Crimson Bleed Damage!' }
    ],
    ultimate: {
      name: 'A.R.T. — Absolute Ruthless Termination 👑💥',
      type: 'Ultimate',
      cooldown: 0,
      multiplier: 10000000.0,
      staggerInstantBreak: true,
      icon: '👑💥',
      flavorText: '"Absolute Ruthless Termination. Instant One-Shot Obliteration!"',
      description: 'Instant One-Shot Obliteration ke seluruh musuh!'
    }
  }
};
