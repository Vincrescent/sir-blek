const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const config = require('../config');

const WORLD_BOSS_ID = 'primordial_chaos_leviathan';
const MAX_HP = 1_000_000_000_000_000; // 1 Quadrillion — big, finite, safe for BIGINT/JS math
const RESET_INTERVAL_MS = 60 * 60 * 1000; // 1 hour, matches the original flavor text
const ATTACK_COOLDOWN_MS = 5 * 60 * 1000; // 5 min/player so "per pukulan" can't be spammed for infinite currency — tune to taste

function getOrResetBoss() {
  let boss = dbHandler.db.prepare('SELECT * FROM world_boss WHERE boss_id = ?').get(WORLD_BOSS_ID);
  const now = Date.now();

  if (!boss) {
    dbHandler.db
      .prepare('INSERT INTO world_boss (boss_id, current_hp, max_hp, last_reset_timestamp) VALUES (?, ?, ?, ?)')
      .run(WORLD_BOSS_ID, MAX_HP, MAX_HP, now);
    boss = dbHandler.db.prepare('SELECT * FROM world_boss WHERE boss_id = ?').get(WORLD_BOSS_ID);
  } else if (now - boss.last_reset_timestamp >= RESET_INTERVAL_MS) {
    dbHandler.db.prepare('UPDATE world_boss SET current_hp = ?, last_reset_timestamp = ? WHERE boss_id = ?').run(MAX_HP, now, WORLD_BOSS_ID);
    dbHandler.db.prepare('DELETE FROM world_boss_damage').run(); // fresh contribution board each reset
    boss = dbHandler.db.prepare('SELECT * FROM world_boss WHERE boss_id = ?').get(WORLD_BOSS_ID);
  }

  return boss;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('wb')
    .setDescription('🐉 Serang World Boss Server Primordial Chaos Leviathan (RPG Kingdom 3.0).'),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const username = interaction.user ? interaction.user.username : (interaction.author ? interaction.author.username : 'Hero');
    const userStats = dbHandler.getUserStatsWithEquipment(userId);

    if (!userStats) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const isGodUser = ['379604922716389408', '537185634742304768', '662864068750606346'].includes(userId);

    const lastHit = dbHandler.db.prepare('SELECT last_attack FROM world_boss_damage WHERE user_id = ?').get(userId);
    if (!isGodUser && lastHit && lastHit.last_attack && Date.now() - lastHit.last_attack < ATTACK_COOLDOWN_MS) {
      const waitMin = Math.ceil((ATTACK_COOLDOWN_MS - (Date.now() - lastHit.last_attack)) / 60000);
      const replyObj = { content: `⏳ Boss masih memulihkan diri dari serangan Anda! Coba lagi dalam ~${waitMin} menit.`, ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const boss = getOrResetBoss();

    if (boss.current_hp <= 0) {
      const replyObj = { content: '💀 World Boss sudah tumbang! Tunggu reset otomatis setiap jam untuk menyerang lagi.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const rawDamage = isGodUser ? 1000000000000000 : Math.floor((userStats.totalAttack || 20) * 150);
    const damageDealt = Math.min(rawDamage, boss.current_hp);
    const newHp = Math.max(0, boss.current_hp - damageDealt);

    dbHandler.db.prepare('UPDATE world_boss SET current_hp = ? WHERE boss_id = ?').run(newHp, WORLD_BOSS_ID);
    dbHandler.db
      .prepare(
        `INSERT INTO world_boss_damage (user_id, username, total_damage, last_attack)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET
           total_damage = total_damage + excluded.total_damage,
           username = excluded.username,
           last_attack = excluded.last_attack`
      )
      .run(userId, username, damageDealt, Date.now());

    const goldReward = isGodUser ? 50000000 : 50000;
    const gemReward = isGodUser ? 50000 : 500;
    dbHandler.addExpAndGold(userId, 50000, goldReward, gemReward);

    const embed = new EmbedBuilder()
      .setTitle('🐉 SERANGAN WORLD BOSS SERVER RAID')
      .setColor(config.colors.secret || 0xff007f)
      .setDescription(
        `💥 **TEBASAN CRITICAL PADA PRIMORDIAL CHAOS LEVIATHAN!**\n\n` +
          `⚔️ **Damage Kali Ini:** **${damageDealt.toLocaleString()} Damage**\n` +
          `❤️ **Sisa HP Boss:** **${newHp.toLocaleString()} / ${boss.max_hp.toLocaleString()}**\n` +
          `🎁 **Hadiah Serangan:** 🪙 **+${goldReward.toLocaleString()} Gold** & 💎 **+${gemReward.toLocaleString()} Gems**\n\n` +
          `_Anda bisa menyerang lagi dalam ${Math.floor(ATTACK_COOLDOWN_MS / 60000)} menit. Boss reset penuh tiap jam._`
      )
      .setFooter({ text: 'RPG Kingdom 3.0 — Server Raid System' });

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  },
};
