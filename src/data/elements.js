module.exports = {
  elements: {
    fire: { id: 'fire', name: 'Api (Ignis)', icon: '🔥', weakTo: 'ice', countersTo: 'ice', desc: 'Membakar musuh es & naga' },
    ice: { id: 'ice', name: 'Es (Glacier)', icon: '❄️', weakTo: 'fire', countersTo: 'fire', desc: 'Membekukan monster magma & gua' },
    thunder: { id: 'thunder', name: 'Petir (Thunder)', icon: '⚡', weakTo: 'dark', countersTo: 'neutral', desc: 'Mengguncang monster hutan & rawa' },
    dark: { id: 'dark', name: 'Gelap (Umbral)', icon: '🌑', weakTo: 'light', countersTo: 'bleed', desc: 'Melipatgandakan efek Bleed Stacks' },
    light: { id: 'light', name: 'Cahaya (Sacred)', icon: '✨', weakTo: 'dark', countersTo: 'dark', desc: 'Menembus perisai iblis & vampir' },
    neutral: { id: 'neutral', name: 'Fisik Netral', icon: '⚔️', weakTo: 'none', countersTo: 'none', desc: 'Serangan fisik serbaguna seimbang' },
    omni: { id: 'omni', name: 'Omni-Element', icon: '👑', weakTo: 'none', countersTo: 'all', desc: 'Meng-counter seluruh elemen takdir' }
  },

  // Class to Element Mapping
  classElements: {
    dragon_knight: 'fire',
    ranger: 'thunder',
    assassin: 'dark',
    paladin: 'light',
    swordmaster: 'neutral',
    archmage: 'fire', // Flexible tri-element
    hero_chosen: 'omni',
    novice: 'neutral',
    ryoshu_sloth: 'dark'
  },

  // World Weaknesses
  worldWeaknesses: {
    1: 'thunder', // World 1: Hutan -> Weak to Petir
    2: 'thunder', // World 2: Lembah -> Weak to Petir
    3: 'ice',     // World 3: Rawa -> Weak to Es
    4: 'ice',     // World 4: Kuil Magma -> Weak to Es
    5: 'fire',    // World 5: Pegunungan Es -> Weak to Api
    6: 'fire',    // World 6: Gurun Es -> Weak to Api
    7: 'light',   // World 7: Kastil Vampir -> Weak to Cahaya
    8: 'light',   // World 8: Rawa Gelap -> Weak to Cahaya
    9: 'light',   // World 9: Abyss -> Weak to Cahaya
    10: 'omni'    // World 10: Singgasana Raja Iblis -> Demands Multi-Element Synergy
  },

  // Helper to calculate Elemental Bonus Multiplier
  calculateElementalMultiplier(attackerClassId, worldNum) {
    const attackerElem = this.classElements[attackerClassId] || 'neutral';
    const worldWeakness = this.worldWeaknesses[worldNum] || 'neutral';

    if (attackerElem === 'omni' || attackerElem === worldWeakness) {
      return {
        multiplier: 1.30,      // +30% Damage Bonus
        staggerBonus: 30,     // +30 Stagger Gauge
        text: '⚡ SUPER EFEKTIF! (+30% Damage & +30 Stagger)'
      };
    }

    return {
      multiplier: 1.00,
      staggerBonus: 0,
      text: '⚔️ Damage Netral'
    };
  }
};
