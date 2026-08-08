const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const dbHandler = require('../database/db');
const classes = require('../data/classes');
const areas = require('../data/areas');
const drops = require('../data/drops');
const elements = require('../data/elements');
const config = require('../config');

// In-Memory Active Combat Sessions (key: userId)
const activeCombatSessions = new Map();

function createProgressBar(current, max, length = 10, fillChar = '█', emptyChar = '░') {
  const percent = Math.min(1, Math.max(0, current / (max || 1)));
  const filled = Math.round(length * percent);
  const empty = length - filled;
  return `[${fillChar.repeat(filled)}${emptyChar.repeat(empty)}]`;
}

function renderCombatEmbed(session) {
  const { enemy, player, logs, isBoss } = session;
  const playerClass = classes[player.classId] || classes.novice;

  const enemyHpBar = createProgressBar(enemy.hp, enemy.maxHp, 10, '🟥', '░');
  const enemyStaggerBar = createProgressBar(enemy.stagger, enemy.maxStagger, 10, '🌀', '░');
  const playerHpBar = createProgressBar(player.hp, player.maxHp, 10, '🟩', '░');
  const playerManaBar = createProgressBar(player.mana, player.maxMana, 10, '🟦', '░');

  const title = isBoss
    ? `👑 PERTARUNGAN BOSS: LANTAI ${enemy.floorNum} — ${enemy.name.toUpperCase()}`
    : `⚔️ PERBURUAN MONSTER: ${enemy.name.toUpperCase()}`;

  const recentLogs = logs.slice(-3).join('\n') || '_Pertarungan baru saja dimulai! Pilih skill Anda di bawah!_';

  const embed = new EmbedBuilder()
    .setTitle(title)
    .setColor(enemy.isStaggerBroken ? 0xffd700 : (isBoss ? (config.colors.secret || 0x991b1b) : (config.colors.primary || 0x38bdf8)))
    .setDescription(
      `👹 **STATUS MUSUH: ${enemy.name}**\n` +
      `❤️ **HP:** ${enemyHpBar} **${Math.max(0, enemy.hp).toLocaleString()} / ${enemy.maxHp.toLocaleString()}**\n` +
      `🌀 **Stagger:** ${enemyStaggerBar} **${enemy.stagger}/${enemy.maxStagger}** ${enemy.isStaggerBroken ? '💥 **[STAGGER BROKEN! +50% DMG]**' : ''}\n` +
      `🩸 **Bleed Stacks:** **${enemy.bleed} Stacks**\n\n` +
      `🛡️ **STATUS PAHLAWAN: ${player.username}** [\`${playerClass.name}\`]\n` +
      `💚 **HP:** ${playerHpBar} **${Math.max(0, player.hp).toLocaleString()} / ${player.maxHp.toLocaleString()}**\n` +
      `🔮 **Mana:** ${playerManaBar} **${Math.max(0, player.mana).toLocaleString()} / ${player.maxMana.toLocaleString()}**\n\n` +
      `📜 **LOG PERTARUNGAN REALTIME:**\n` +
      recentLogs
    )
    .setFooter({ text: 'RPG Kingdom 3.0 — Interactive Real-time Combat Engine' });

  return embed;
}

function buildCombatButtons(session) {
  const { player, enemy } = session;
  const playerClass = classes[player.classId] || classes.novice;
  const skill1 = playerClass.skills && playerClass.skills[0] ? playerClass.skills[0] : { name: 'Tebasan Fisik', icon: '⚔️', manaCost: 0 };
  const skill2 = playerClass.skills && playerClass.skills[1] ? playerClass.skills[1] : { name: 'Serangan Taktis', icon: '💥', manaCost: 15 };
  const ultimate = playerClass.ultimate || { name: 'Ultimate Burst', icon: '👑⚡' };

  const isUltimateReady = enemy.stagger >= 100 || enemy.isStaggerBroken;

  const btn1 = new ButtonBuilder()
    .setCustomId(`combat_act_s1_${player.userId}`)
    .setLabel(`${skill1.icon || '⚔️'} ${skill1.name.slice(0, 18)}`)
    .setStyle(ButtonStyle.Primary);

  const btn2 = new ButtonBuilder()
    .setCustomId(`combat_act_s2_${player.userId}`)
    .setLabel(`${skill2.icon || '💥'} ${skill2.name.slice(0, 18)}`)
    .setStyle(ButtonStyle.Secondary);

  const btnUlt = new ButtonBuilder()
    .setCustomId(`combat_act_ult_${player.userId}`)
    .setLabel(`${ultimate.icon || '👑'} ${ultimate.name.slice(0, 18)}`)
    .setStyle(isUltimateReady ? ButtonStyle.Success : ButtonStyle.Danger);

  const btnPot = new ButtonBuilder()
    .setCustomId(`combat_act_pot_${player.userId}`)
    .setLabel('🧪 Potion HP')
    .setStyle(ButtonStyle.Secondary);

  return new ActionRowBuilder().addComponents(btn1, btn2, btnUlt, btnPot);
}

async function safeUpdateCombatMessage(interaction, data) {
  try {
    if (interaction.isButton && interaction.isButton()) {
      if (!interaction.replied && !interaction.deferred) {
        return await interaction.update(data);
      }
    }
  } catch (err) {
    // If interaction token expired (10062), fallback to editing the message directly
  }

  try {
    if (interaction.message && typeof interaction.message.edit === 'function') {
      return await interaction.message.edit(data);
    }
  } catch (msgErr) {
    console.error('Error editing message directly:', msgErr.message);
  }
}

module.exports = {
  activeCombatSessions,

  async startCombat(interaction, isBoss = true) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const username = interaction.user ? interaction.user.username : (interaction.author ? interaction.author.username : 'Hero');
    const userStats = dbHandler.getUserStatsWithEquipment(userId);

    if (!userStats) {
      const replyObj = { content: '❌ Anda belum mendaftar! Ketik `/start` atau `sir start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const currentAreaId = userStats.current_area || 1;
    const currentWorldNum = Math.min(10, Math.floor((currentAreaId - 1) / 10) + 1);
    const area = areas.find(a => a.id === currentAreaId) || areas[0];

    // Check stamina for hunt
    if (!isBoss) {
      const currentStamina = userStats.stamina !== undefined ? userStats.stamina : 100;
      if (currentStamina < 5) {
        const replyObj = { content: '⚡ **STAMINA HABIS!** Anda kehabisan tenaga (Stamina < 5). Beli **Ransum Petualang 🍞** di `/shop`!', ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }
      dbHandler.updateUserStats(userId, { stamina: currentStamina - 5 });
    }

    // Rank Gating for Boss
    if (isBoss) {
      const rankAreaLimits = { F: 20, E: 30, D: 44, C: 59, B: 74, A: 89, S: 100 };
      const userRank = userStats.adventurer_rank || 'F';
      const maxUnlocked = rankAreaLimits[userRank] || 20;

      if (userId !== '379604922716389408' && currentAreaId > maxUnlocked) {
        const lockEmbed = new EmbedBuilder()
          .setTitle('🔒 AKSES LANTAI TERKUNCI OLEH GUILD')
          .setColor(config.colors.danger || 0xef4444)
          .setDescription(
            `🚫 **AKSES TERKUNCI!** Lantai/Area **${currentAreaId}** membutuhkan Adventurer Rank yang lebih tinggi!\n\n` +
            `🛡️ **Rank Anda saat ini:** **Rank ${userRank}** (Batas Akses: **Lantai ${maxUnlocked}**)\n` +
            `📌 **PETUNJUK:** Lakukan \`/turnin\` material di Guild & ketik \`/rank\`!`
          );
        return interaction.reply ? interaction.reply({ embeds: [lockEmbed] }) : interaction.channel.send({ embeds: [lockEmbed] });
      }
    }

    // Create Enemy Data
    let enemyName = `${area.name} Monster`;
    let enemyHp = Math.floor(400 * Math.pow(1.08, currentAreaId));
    let enemyAtk = Math.floor(18 * Math.pow(1.07, currentAreaId));
    let enemyDef = Math.floor(12 * Math.pow(1.06, currentAreaId));
    let expReward = Math.floor(120 * Math.pow(1.08, currentAreaId));
    let goldReward = Math.floor(60 * Math.pow(1.08, currentAreaId));
    let gemReward = 2;
    let exclusiveDrop = null;
    let droppedItem = drops.rollDrop(currentWorldNum);

    if (isBoss && area.boss) {
      enemyName = area.boss.name;
      enemyHp = area.boss.hp || Math.floor(600 * Math.pow(1.09, currentAreaId));
      enemyAtk = area.boss.attack || Math.floor(22 * Math.pow(1.07, currentAreaId));
      enemyDef = area.boss.defense || Math.floor(16 * Math.pow(1.06, currentAreaId));
      expReward = area.boss.expReward || Math.floor(500 * Math.pow(1.09, currentAreaId));
      goldReward = area.boss.goldReward || Math.floor(250 * Math.pow(1.09, currentAreaId));
      gemReward = area.boss.gemReward || 5;
      exclusiveDrop = area.boss.exclusiveDrop || null;
    }

    const session = {
      isBoss,
      enemy: {
        name: enemyName,
        hp: enemyHp,
        maxHp: enemyHp,
        atk: enemyAtk,
        def: enemyDef,
        stagger: 0,
        maxStagger: 100,
        bleed: 0,
        isStaggerBroken: false,
        floorNum: currentAreaId,
        expReward,
        goldReward,
        gemReward,
        droppedItem,
        exclusiveDrop
      },
      player: {
        userId,
        username,
        classId: userStats.class,
        hp: userStats.effectiveMaxHp || userStats.hp || 200,
        maxHp: userStats.effectiveMaxHp || userStats.max_hp || 200,
        mana: userStats.mana || 100,
        maxMana: userStats.max_mana || 100,
        atk: userStats.totalAttack || userStats.attack || 30,
        def: userStats.totalDefense || userStats.defense || 15
      },
      logs: [`⚔️ Pertarungan melawan **${enemyName}** dimulai! Pilih skill di tombol bawah!`]
    };

    activeCombatSessions.set(userId, session);

    const embed = renderCombatEmbed(session);
    const row = buildCombatButtons(session);

    return interaction.reply
      ? interaction.reply({ embeds: [embed], components: [row] })
      : interaction.channel.send({ embeds: [embed], components: [row] });
  },

  async handleButtonAction(interaction, actionType) {
    const userId = interaction.user.id;
    const session = activeCombatSessions.get(userId);

    if (!session) {
      return interaction.reply({ content: '❌ Sesi pertarungan telah selesai atau kadaluarsa! Ketik `/hunt` atau `/boss` untuk memulai kembali.', ephemeral: true });
    }

    const { enemy, player, isBoss } = session;
    const playerClass = classes[player.classId] || classes.novice;
    const isGodUser = userId === '379604922716389408';

    const skill1 = playerClass.skills && playerClass.skills[0] ? playerClass.skills[0] : { name: 'Tebasan Fisik', multiplier: 1.5, staggerBonus: 25, bleedBonus: 0, icon: '⚔️', manaCost: 0 };
    const skill2 = playerClass.skills && playerClass.skills[1] ? playerClass.skills[1] : { name: 'Serangan Taktis', multiplier: 2.2, staggerBonus: 35, bleedBonus: 3, icon: '💥', manaCost: 15 };
    const ultimate = playerClass.ultimate || { name: 'Puncak Kejayaan', multiplier: 4.5, icon: '👑⚡' };

    let playerDamage = 0;
    let logMsg = '';

    // Action 1: Skill 1
    if (actionType === 's1') {
      const staggerAdd = (skill1.staggerBonus || 25);
      enemy.stagger = Math.min(100, enemy.stagger + staggerAdd);
      const staggerMult = enemy.isStaggerBroken ? 1.5 : 1.0;
      playerDamage = isGodUser ? 999999999999 : Math.floor((player.atk * (skill1.multiplier || 1.5)) * (100 / (100 + enemy.def)) * staggerMult);
      enemy.hp -= playerDamage;
      logMsg = `🗡️ **${player.username}** menggunakan **${skill1.name}**! Menghasilkan **${playerDamage.toLocaleString()} DMG** (+${staggerAdd} Stagger)!`;
    }

    // Action 2: Skill 2
    else if (actionType === 's2') {
      const staggerAdd = (skill2.staggerBonus || 35);
      const bleedAdd = (skill2.bleedBonus || 3);
      enemy.stagger = Math.min(100, enemy.stagger + staggerAdd);
      enemy.bleed += bleedAdd;
      const staggerMult = enemy.isStaggerBroken ? 1.5 : 1.0;
      playerDamage = isGodUser ? 999999999999 : Math.floor((player.atk * (skill2.multiplier || 2.2)) * (100 / (100 + enemy.def)) * staggerMult);
      enemy.hp -= playerDamage;
      logMsg = `💥 **${player.username}** melancarkan **${skill2.name}**! Memberikan **${playerDamage.toLocaleString()} DMG** & +${bleedAdd} Bleed Stacks 🩸!`;
    }

    // Action 3: Ultimate
    else if (actionType === 'ult') {
      const staggerMult = enemy.isStaggerBroken ? 1.8 : 1.2;
      const bleedBurst = enemy.bleed * Math.floor(player.atk * 0.5);
      playerDamage = isGodUser ? 999999999999 : Math.floor((player.atk * (ultimate.multiplier || 4.5)) * (100 / (100 + enemy.def)) * staggerMult + bleedBurst);
      enemy.hp -= playerDamage;
      enemy.stagger = 100;
      enemy.isStaggerBroken = true;
      logMsg = `👑⚡ **ULTIMATE DILEPASKAN!** **${player.username}** mengerahkan **${ultimate.name}**! Menghasilkan **${playerDamage.toLocaleString()} CRITICAL BURST DMG**!`;
    }

    // Action 4: Potion
    else if (actionType === 'pot') {
      const healAmount = Math.floor(player.maxHp * 0.40);
      player.hp = Math.min(player.maxHp, player.hp + healAmount);
      logMsg = `🧪 **${player.username}** meminum Potion Penyembuh! Memulihkan **+${healAmount.toLocaleString()} HP**!`;
    }

    // Check Stagger Break
    if (enemy.stagger >= 100 && !enemy.isStaggerBroken) {
      enemy.isStaggerBroken = true;
      logMsg += `\n🌀 **STAGGER GAUGE BROKEN!** ${enemy.name} lumpuh total (+50% Damage taken)!`;
    }

    // Bleed Damage tick at end of turn
    if (enemy.bleed > 0 && enemy.hp > 0) {
      const bleedTick = Math.floor(enemy.bleed * (player.atk * 0.25));
      enemy.hp -= bleedTick;
      logMsg += `\n🩸 Bleed Tick merusak darah musuh sebesar **-${bleedTick.toLocaleString()} HP**!`;
    }

    // Enemy Retaliation (if still alive)
    if (enemy.hp > 0 && !isGodUser) {
      const enemyDmg = Math.max(5, Math.floor(enemy.atk * (100 / (100 + player.def))));
      player.hp -= enemyDmg;
      logMsg += `\n👹 **${enemy.name}** menyerang balik dan memberikan **-${enemyDmg.toLocaleString()} DMG** ke HP Anda!`;
    }

    session.logs.push(logMsg);

    // VICTORY CHECK
    if (enemy.hp <= 0) {
      activeCombatSessions.delete(userId);

      dbHandler.addExpAndGold(userId, enemy.expReward, enemy.goldReward, enemy.gemReward);

      let lootMsg = '';
      if (enemy.droppedItem) {
        dbHandler.addItemToInventory(userId, enemy.droppedItem.id, 1);
        lootMsg += `\n• 📦 **Drop Material:** **${enemy.droppedItem.name}** [\`${enemy.droppedItem.rarity.toUpperCase()}\`]`;
      }
      if (isBoss && enemy.exclusiveDrop) {
        dbHandler.addItemToInventory(userId, enemy.exclusiveDrop.id, 1);
        lootMsg += `\n• 👑 **World Boss Loot:** **${enemy.exclusiveDrop.name}** [\`${enemy.exclusiveDrop.rarity.toUpperCase()}\`]`;
      }

      if (isBoss) {
        const nextFloor = enemy.floorNum + 1;
        dbHandler.updateUserStats(userId, { current_area: nextFloor });
        lootMsg += `\n• 🚪 **Progres:** Berhasil menaklukkan lantai dan naik ke **Lantai ${nextFloor}**!`;
      }

      const victoryEmbed = new EmbedBuilder()
        .setTitle(`🏆 KEMENANGAN TELAH DIRAIH — ${enemy.name.toUpperCase()} DITAKLUKKAN!`)
        .setColor(config.colors.success || 0x22c55e)
        .setDescription(
          `💥 **PERTARUNGAN SELESAI DENGAN KEMENANGAN MUTLAK!**\n\n` +
          `🎁 **HADIAH DIPEROLEH:**\n` +
          `• ⭐ **+${enemy.expReward.toLocaleString()} EXP**\n` +
          `• 🪙 **+${enemy.goldReward.toLocaleString()} Gold**\n` +
          `• 💎 **+${enemy.gemReward} Gems**` +
          lootMsg
        )
        .setFooter({ text: 'RPG Kingdom 3.0 — Interactive Real-time Combat Engine' });

      return safeUpdateCombatMessage(interaction, { embeds: [victoryEmbed], components: [] });
    }

    // DEFEAT CHECK
    if (player.hp <= 0) {
      activeCombatSessions.delete(userId);
      const defeatEmbed = new EmbedBuilder()
        .setTitle(`💀 ANDA TELAH GUGUR DALAM PERTEMPURAN`)
        .setColor(config.colors.danger || 0xdc2626)
        .setDescription(
          `Pertahanan Anda runtuh di hadapan **${enemy.name}**!\n\n` +
          `📌 **SARAN PENINGKATAN:**\n` +
          `• Beli Potion & Peralatan baru di \`/shop\`.\n` +
          `• Tempa pedang & zirah yang lebih kuat di \`/craft\`.\n` +
          `• Grinding EXP monster di \`/hunt\` untuk menaikkan level!`
        )
        .setFooter({ text: 'RPG Kingdom 3.0 — Defeat & Recovery Engine' });

      return safeUpdateCombatMessage(interaction, { embeds: [defeatEmbed], components: [] });
    }

    // Next Turn update
    const updatedEmbed = renderCombatEmbed(session);
    const updatedRow = buildCombatButtons(session);

    return safeUpdateCombatMessage(interaction, { embeds: [updatedEmbed], components: [updatedRow] });
  }
};
