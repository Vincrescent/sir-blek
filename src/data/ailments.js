module.exports = {
  ailments: {
    bleed: {
      id: 'bleed',
      name: 'Bleed (Pendarahan) 🩸',
      icon: '🩸',
      stackable: true,
      maxStacks: 15,
      description: 'Damage Over Time yang menumpuk. Semakin banyak stack, damage berlipat ganda & dapat diledakkan oleh Pemburu Bayangan.'
    },
    poison: {
      id: 'poison',
      name: 'Poison (Racun Saraf) ☠️',
      icon: '☠️',
      stackable: false,
      durationTurns: 3,
      description: 'Damage Over Time stabil 10% Max HP tanpa perlu menumpuk stack. Refresh durasi jika diterapkan kembali.'
    },
    stun: {
      id: 'stun',
      name: 'Stun (Lumpuh Total) 💫',
      icon: '💫',
      skipTurn: true,
      damageWindowMultiplier: 1.50,
      description: 'Target mengalami kelumpuhan total (skip giliran) & menerima +50% ekstra damage saat Stagger Broken!'
    },
    weaken: {
      id: 'weaken',
      name: 'Weaken (Pelemahan ATK) 📉',
      icon: '📉',
      stackable: false,
      atkDebuffPercent: 0.20,
      durationTurns: 3,
      description: 'Mengurangi ATK target sebesar -20% selama 3 turn. Sangat berguna untuk menahan amukan World Boss.'
    }
  },

  // Apply Ailment Helper
  applyAilment(targetAilmentsObj, ailmentId, stacksToAdd = 1) {
    if (!targetAilmentsObj) targetAilmentsObj = {};
    const ailment = this.ailments[ailmentId];
    if (!ailment) return targetAilmentsObj;

    if (ailment.stackable) {
      const current = targetAilmentsObj[ailmentId] || 0;
      targetAilmentsObj[ailmentId] = Math.min(ailment.maxStacks, current + stacksToAdd);
    } else {
      targetAilmentsObj[ailmentId] = ailment.durationTurns || 1;
    }

    return targetAilmentsObj;
  }
};
