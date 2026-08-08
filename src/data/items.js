module.exports = {
  weapons: {
    holy_demon_slayer: { id: 'holy_demon_slayer', name: 'Pedang Suci Pembasmi Iblis ⚔️', rarity: 'legendary', attackBonus: 5000, description: 'Pedang suci warisan pahlawan kuno yang ditempa khusus untuk membelah perisai Raja Iblis.' },
    iron_sword_std: { id: 'iron_sword_std', name: 'Pedang Besi Standar 🗡️', rarity: 'common', attackBonus: 10, price: 150, description: 'Pedang besi standar prajurit pemula.' },
    steel_katana: { id: 'steel_katana', name: 'Katana Baja Tajam 🗡️', rarity: 'rare', attackBonus: 50, price: 600, description: 'Katana tajam buatan pandai besi kerajaan.' },
    crimson_blade: { id: 'crimson_blade', name: 'Pedang Darah Crimson 🩸', rarity: 'epic', attackBonus: 250, price: 2500, description: 'Pedang yang ditempa dari baja Crimson Ink.' }
  },

  armors: {
    royal_sacred_armor: { id: 'royal_sacred_armor', name: 'Zirah Kerajaan Sakral 🛡️', rarity: 'legendary', defenseBonus: 2500, hpBonus: 10000, description: 'Zirah baja suci pemberian Raja untuk menahan tebasan api Raja Iblis.' },
    leather_armor_thick: { id: 'leather_armor_thick', name: 'Zirah Kulit Tebal 🛡️', rarity: 'common', defenseBonus: 10, hpBonus: 50, price: 150, description: 'Baju pelindung dari kulit tebal.' },
    steel_plate: { id: 'steel_plate', name: 'Zirah Plat Baja Ksatria 🛡️', rarity: 'rare', defenseBonus: 35, hpBonus: 200, price: 600, description: 'Zirah kuat untuk menahan serangan monster.' }
  },

  items: {
    pot_hp_small: { id: 'pot_hp_small', name: 'Potion HP Kecil 🧪', type: 'consumable', price: 20, value: 50, desc: 'Memulihkan 50 HP.' },
    pot_hp_large: { id: 'pot_hp_large', name: 'Potion HP Besar 🧪', type: 'consumable', price: 80, value: 200, desc: 'Memulihkan 200 HP.' },
    pot_hp_super: { id: 'pot_hp_super', name: 'Super HP Potion 🧪', type: 'consumable', price: 500, value: 10000, desc: 'Memulihkan 10.000 HP.' },
    antibleed_salve: { id: 'antibleed_salve', name: 'Anti-Bleed Salve 🩸🩹', type: 'consumable', price: 50, value: 0, desc: 'Menghapus seluruh stack efek Bleed saat bertarung.' },
    adventurer_ration: { id: 'adventurer_ration', name: 'Ransum Petualang 🍞', type: 'consumable', price: 30, value: 25, desc: 'Memulihkan 25 Poin Stamina/Energy.' },
    whetstone: { id: 'whetstone', name: 'Whetstone (Batu Asah) 🪨', type: 'material', price: 100, desc: 'Material crafting untuk menempa upgrade senjata.' }
  },

  gachaPool: [
    { itemId: 'iron_sword_std', weight: 50 },
    { itemId: 'steel_katana', weight: 30 },
    { itemId: 'crimson_blade', weight: 15 },
    { itemId: 'holy_demon_slayer', weight: 5 }
  ]
};
