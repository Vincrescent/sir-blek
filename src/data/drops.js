module.exports = {
  rarities: {
    common: { name: 'Common', icon: '⚪', dropRate: 0.60 },
    uncommon: { name: 'Uncommon', icon: '🟢', dropRate: 0.25 },
    rare: { name: 'Rare', icon: '🔵', dropRate: 0.10 },
    epic: { name: 'Epic', icon: '🟣', dropRate: 0.04 },
    legendary: { name: 'Legendary', icon: '🟠', dropRate: 0.009 },
    mythic: { name: 'Mythic', icon: '🔴', dropRate: 0.001 }
  },

  // Drop tables per World Tier
  tiers: {
    1: [
      { id: 'wolf_fang', name: 'Bulu Serigala (Wolf Fang)', rarity: 'common', price: 5 },
      { id: 'slime_jelly', name: 'Jeli Slime (Slime Jelly)', rarity: 'common', price: 4 },
      { id: 'rabbit_hide', name: 'Kulit Kelinci Liar', rarity: 'common', price: 3 },
      { id: 'mandrake_root', name: 'Akar Mandrake Muda', rarity: 'uncommon', price: 15 },
      { id: 'cracked_rune_stone', name: 'Batu Rune Retak', rarity: 'uncommon', price: 20 }
    ],
    2: [
      { id: 'goblin_claw', name: 'Cakar Goblin Perang', rarity: 'common', price: 8 },
      { id: 'cave_crystal', name: 'Kristal Gua Redup', rarity: 'uncommon', price: 25 },
      { id: 'skeleton_bone', name: 'Tulang Kerangka Kuno', rarity: 'uncommon', price: 30 },
      { id: 'fire_lizard_scale', name: 'Sisik Kadal Api', rarity: 'rare', price: 60 },
      { id: 'rusty_armor_frag', name: 'Fragmen Baju Zirah Karat', rarity: 'rare', price: 75 }
    ],
    3: [
      { id: 'ice_wolf_fur', name: 'Bulu Serigala Es', rarity: 'uncommon', price: 35 },
      { id: 'frozen_core', name: 'Inti Elemental Beku', rarity: 'rare', price: 90 },
      { id: 'yeti_horn', name: 'Tanduk Yeti', rarity: 'rare', price: 110 },
      { id: 'dragon_jade', name: 'Batu Giok Naga Muda', rarity: 'epic', price: 250 }
    ],
    4: [
      { id: 'vampire_blood', name: 'Darah Vampir Kental', rarity: 'rare', price: 130 },
      { id: 'dark_wizard_cloak', name: 'Jubah Penyihir Hitam Sobek', rarity: 'epic', price: 300 },
      { id: 'small_demon_eye', name: 'Mata Iblis Kecil', rarity: 'epic', price: 350 },
      { id: 'shadow_dragon_scale', name: 'Sisik Naga Bayangan', rarity: 'legendary', price: 700 }
    ],
    5: [
      { id: 'abyssal_dark_core', name: 'Inti Kegelapan Abyssal', rarity: 'epic', price: 400 },
      { id: 'demon_crown_frag', name: 'Pecahan Mahkota Iblis', rarity: 'legendary', price: 900 },
      { id: 'demon_king_blood', name: 'Darah Raja Iblis', rarity: 'mythic', price: 2500 }
    ]
  },

  // Helper to roll random drop from a World Tier
  rollDrop(worldNum) {
    const tierIndex = Math.min(5, Math.max(1, Math.ceil(worldNum / 2)));
    const tierDrops = this.tiers[tierIndex] || this.tiers[1];
    
    // Pick random item from tier pool
    const item = tierDrops[Math.floor(Math.random() * tierDrops.length)];
    return item;
  }
};
