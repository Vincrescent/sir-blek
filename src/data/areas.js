const realms = [
  { id: 1, name: 'Hutan Pemula Crimson', icon: '🌲' },
  { id: 2, name: 'Lembah Batu Bayangan', icon: '🪨' },
  { id: 3, name: 'Rawa Air Mata Void', icon: '🌊' },
  { id: 4, name: 'Kuil Api Primordial', icon: '🔥' },
  { id: 5, name: 'Istana Badai Temporal', icon: '⚡' },
  { id: 6, name: 'Gurun Pasir Takdir', icon: '⏳' },
  { id: 7, name: 'Jurang Kelam Abyssal', icon: '🌌' },
  { id: 8, name: 'Benteng Cherubim Citadel', icon: '🏛️' },
  { id: 9, name: 'Kastil Kegelapan Iblis', icon: '💥' },
  { id: 10, name: 'Singgasana Raja Iblis Zenith', icon: '👑👿' }
];

const worldBossDefinitions = {
  10: {
    name: 'Serigala Taring Purba 🐺🦴 [BOSS WORLD 1]',
    lore: 'Pemimpin kawanan serigala Hutan Crimson yang menguji keberanian pahlawan pemula.',
    mechanics: 'Tutorial Boss: Memiliki HP & DEF seimbang, sangat rentan terhadap Stagger.',
    staggerInteraction: 'Sangat Rentan Stagger (+50% Damage saat Stagger Broken).',
    bleedInteraction: 'Rentan terhadap Bleed (+2 extra Bleed Stacks).',
    exclusiveDrop: { id: 'ancient_wolf_necklace', name: 'Kalung Taring Serigala Purba 📿', rarity: 'rare', price: 150, desc: 'Aksesoris serigala kuno (+15 ATK).' },
    bonusGold: 1000,
    bonusGems: 50,
    bonusExp: 2000
  },
  20: {
    name: 'Golem Batu Retak 🪨🗿 [BOSS WORLD 2]',
    lore: 'Pelindung reruntuhan Lembah Bayangan dengan perisai batu kuno yang tebal.',
    mechanics: 'Armor Shielded: DEF meningkat 2x lipat sebelum Stagger Gauge-nya hancur.',
    staggerInteraction: 'Wajib dihancurkan Stagger Gauge-nya untuk menembus pertahanan perisai.',
    bleedInteraction: 'Kebal Bleed (Batu tidak memiliki darah).',
    exclusiveDrop: { id: 'golem_rune_core', name: 'Batu Rune Golem Kuno 🪨', rarity: 'rare', price: 300, desc: 'Material penempaan perisai batu.' },
    bonusGold: 2500,
    bonusGems: 100,
    bonusExp: 5000
  },
  30: {
    name: 'Raja Goblin Perang Orgaz 👹⚔️ [BOSS WORLD 3]',
    lore: 'Panglima rawa yang memimpin legiun goblin perang dengan kejam.',
    mechanics: 'Minion Horde: Memanggil pasukan goblin pembantu yang memberikan debuff -20% ATK ke pemain.',
    staggerInteraction: 'Serangan AoE Penyihir Agung memukul mundur minion & menambah +40 Stagger.',
    bleedInteraction: 'Rentan Bleed (Darah Goblin cair).',
    exclusiveDrop: { id: 'goblin_iron_crown', name: 'Mahkota Besi Goblin 👑', rarity: 'epic', price: 500, desc: 'Mahkota perang goblin (+30 DEF).' },
    bonusGold: 5000,
    bonusGems: 150,
    bonusExp: 10000
  },
  40: {
    name: 'Kadal Api Magma Ignis 🦎🔥 [BOSS WORLD 4]',
    lore: 'Reptil raksasa bernapas magma yang bersemayam di dalam magma Kuil Api.',
    mechanics: 'Magma Aura: Membakar pemain yang mendekat (+10% Fire Damage/turn).',
    staggerInteraction: 'Dapat dilumpuhkan dengan skill es/penembus zirah Pemanah Jitu.',
    bleedInteraction: 'Kebal terhadap Bleed (Tubuhnya terbuat dari lahar cairan).',
    exclusiveDrop: { id: 'magma_flame_core', name: 'Inti Api Magma 🔮🔥', rarity: 'epic', price: 800, desc: 'Material crafting Pedang Api Primordial.' },
    bonusGold: 10000,
    bonusGems: 200,
    bonusExp: 20000
  },
  50: {
    name: 'Raja Yeti Frostbite 🦣❄️ [BOSS WORLD 5]',
    lore: 'Penguasa gunung salju yang mampu membekukan musuh dengan hembusan napas es.',
    mechanics: 'Frostbite Rampage: Saat HP di bawah 50%, meluncurkan serangan amuk beruntun (+50% ATK).',
    staggerInteraction: 'Ksatria Naga mampu mematahkan aura es dengan pengorbanan HP.',
    bleedInteraction: 'Menderita Bleed normal.',
    exclusiveDrop: { id: 'yeti_frost_horn', name: 'Tanduk Yeti Es Kuno 🦣', rarity: 'epic', price: 1200, desc: 'Material crafting Perisai Es Kristal.' },
    bonusGold: 20000,
    bonusGems: 300,
    bonusExp: 40000
  },
  60: {
    name: 'Naga Es Primordial 🧊🐉 [BOSS WORLD 6]',
    lore: 'Naga kuno pembawa badai salju abadi di puncak Gurun Takdir.',
    mechanics: 'Glacier Shield: Memunculkan perisai es 30% Max HP pada checkpoint HP 30%.',
    staggerInteraction: 'Stagger Gauge hancur instan oleh Ultimate Ksatria Naga atau Ksatria Pedang.',
    bleedInteraction: 'Rentan Bleed (+3 Bleed Stacks per turn).',
    exclusiveDrop: { id: 'frost_dragon_scale', name: 'Kristal Sisik Naga Es 🧊🐉', rarity: 'legendary', price: 2000, desc: 'Sisik naga es legendaris (+100 DEF, +500 HP).' },
    bonusGold: 40000,
    bonusGems: 500,
    bonusExp: 80000
  },
  70: {
    name: 'Lord Vampir Carmilla 🧛‍♀️🍷 [BOSS WORLD 7]',
    lore: 'Ratu kegelapan Kastil Terkutuk yang menyedot kehidupan setiap pahlawan.',
    mechanics: 'Life-Steal Bite: Menyedot 20% Damage yang diberikan untuk memulihkan HP-nya sendiri.',
    staggerInteraction: 'Ksatria Perisai Suci (Paladin) dapat memantulkan Lifesteal & memicu Stagger.',
    bleedInteraction: 'Dapat menderita Bleed, namun Bleed meledak instan oleh Pemburu Bayangan.',
    exclusiveDrop: { id: 'vampire_blood_cloak', name: 'Jubah Darah Vampir 🩸🧥', rarity: 'legendary', price: 3500, desc: 'Jubah vampir sakral (+150 ATK, Lifesteal +5%).' },
    bonusGold: 75000,
    bonusGems: 750,
    bonusExp: 150000
  },
  80: {
    name: 'Penyihir Rawa Gelap Malakor 🔮💀 [BOSS WORLD 8]',
    lore: 'Penyihir hitam legendaris yang menguasai racun kutukan rawa kelam.',
    mechanics: 'Curse of Decay: Menumpuk 5 Stack Bleed Poison ke pemain setiap turn.',
    staggerInteraction: 'Pemanah Jitu & Pelindung Suci dapat menghapus racun & menembus pertahanan Malakor.',
    bleedInteraction: 'Menderita +50% Damage ekstra dari Bleed Stacks pemain.',
    exclusiveDrop: { id: 'malakor_black_staff', name: 'Tongkat Hitam Malakor 🔮💀', rarity: 'legendary', price: 5000, desc: 'Tongkat penyihir kegelapan (+250 ATK, +500 Mana).' },
    bonusGold: 150000,
    bonusGems: 1000,
    bonusExp: 300000
  },
  90: {
    name: 'Jenderal Abyssal Azazel ⚔️🌌 [BOSS WORLD 9]',
    lore: 'Panglima tertinggi legiun Abyss, benteng pertahanan terakhir sebelum Singgasana Raja Iblis.',
    mechanics: 'Dual Phase Transition: Phase 1 Kebal Bleed (Zirah Void), Phase 2 Kebal Stagger (Aura Enrage).',
    staggerInteraction: 'Phase 1 wajib dipatahkan dengan Stagger Gauge.',
    bleedInteraction: 'Phase 2 wajib dihancurkan dengan Bleed Stacks & Critical Damage.',
    exclusiveDrop: { id: 'abyssal_shadow_blade', name: 'Pedang Bayangan Abyssal 🗡️🌌', rarity: 'mythic', price: 8000, desc: 'Pedang panglima Abyss (+500 ATK).' },
    bonusGold: 300000,
    bonusGems: 2000,
    bonusExp: 600000
  },
  100: {
    name: 'RAJA IBLIS — ABYSSAL DEMON KING 👑👿 [FINAL BOSS ZENITH]',
    lore: 'Penguasa kegelapan sejati yang mengancam seluruh Kerajaan. Musuh utama akhir seluruh Pahlawan!',
    mechanics: 'Zenith Multi-Phase Domain: Phase 1 Barrier, Phase 2 Enrage (+100% ATK), Phase 3 Ultimate Obliteration.',
    staggerInteraction: 'Stagger Gauge bernilai 500 Poin. Membutuhkan kombosi skill seluruh Pahlawan.',
    bleedInteraction: 'Rentan Bleed saat Stagger Broken. Meledakkan Bleed memberikan +1,000,000 True Damage!',
    exclusiveDrop: { id: 'demon_king_blood', name: 'Darah Raja Iblis 🩸👑', rarity: 'mythic', price: 15000, desc: 'Bahan kramat Mythic tertinggi pembasmi kegelapan.' },
    bonusGold: 1000000,
    bonusGems: 5000,
    bonusExp: 2000000
  }
};

const areas = [];
for (let i = 1; i <= 100; i++) {
  const realmIndex = Math.min(10, Math.floor((i - 1) / 10) + 1);
  const currentRealm = realms.find(r => r.id === realmIndex) || realms[0];
  
  // Smooth Boss Scaling Formula
  const bossHp = Math.floor(500 * Math.pow(1.09, i));
  const bossAtk = Math.floor(20 * Math.pow(1.07, i));
  const bossDef = Math.floor(15 * Math.pow(1.06, i));

  const isWorldBossArea = (i % 10 === 0);
  const worldBossData = isWorldBossArea ? worldBossDefinitions[i] : null;

  const bossName = worldBossData
    ? worldBossData.name
    : `Guardian Boss Area ${i} ${currentRealm.icon}`;

  areas.push({
    id: i,
    realmId: realmIndex,
    name: `${currentRealm.name} — Floor ${i}`,
    icon: currentRealm.icon,
    rebirthReq: i > 30 ? Math.floor(i / 10) : 0,
    isWorldBoss: isWorldBossArea,
    boss: {
      id: `boss_${i}`,
      name: bossName,
      lore: worldBossData ? worldBossData.lore : `Guardian penjaga batas Area ${i}.`,
      mechanics: worldBossData ? worldBossData.mechanics : 'Standard Combat Mechanics.',
      staggerInteraction: worldBossData ? worldBossData.staggerInteraction : 'Normal Stagger.',
      bleedInteraction: worldBossData ? worldBossData.bleedInteraction : 'Normal Bleed.',
      levelReq: Math.max(1, (i - 1) * 10),
      hp: bossHp,
      attack: bossAtk,
      defense: bossDef,
      expReward: (worldBossData ? worldBossData.bonusExp : 0) + Math.floor(1000 * Math.pow(1.08, i)),
      goldReward: (worldBossData ? worldBossData.bonusGold : 0) + Math.floor(500 * Math.pow(1.08, i)),
      gemReward: (worldBossData ? worldBossData.bonusGems : 0) + (i === 100 ? 5000 : 10 + i * 2),
      exclusiveDrop: worldBossData ? worldBossData.exclusiveDrop : null
    }
  });
}

module.exports = areas;
