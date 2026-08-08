const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const classes = require('../data/classes');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('skill')
    .setDescription('📜 Cek Passive Trait, Active Skills, & Ultimate Skill Class Anda (RPG Kingdom 3.0).'),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const classInfo = classes[user.class] || classes.novice;
    const passive = classInfo.passiveTrait || { name: 'Semangat Pemula', description: 'Bonus Gold +10%' };
    const skillsList = classInfo.skills || [];
    const ultimate = classInfo.ultimate || { name: 'Pukulan Neff', description: '200% ATK' };

    const skillFields = skillsList.map((s, idx) => {
      return `• ${s.icon} **Skill ${idx + 1}: ${s.name}** [\`CD: ${s.cooldown}s\`]\n  _${s.description}_`;
    });

    const embed = new EmbedBuilder()
      .setTitle(`⚔️ SYSTEM SKILL & ABILITY — ${classInfo.name.toUpperCase()}`)
      .setColor(config.colors.secondary || 0xa855f7)
      .setDescription(
        `📜 **DESCRIPTION:**\n_${classInfo.description}_\n\n` +
        `🌀 **PASSIVE TRAIT (PASIF SELALU AKTIF):**\n` +
        `✨ **${passive.name}**\n_${passive.description}_\n\n` +
        `⚔️ **ACTIVE SKILLS:**\n` +
        skillFields.join('\n\n') + `\n\n` +
        `💥 **ULTIMATE / SIGNATURE SKILL:**\n` +
        `👑 **${ultimate.name}** [\`CD: ${ultimate.cooldown}s\`]\n` +
        `📜 _${ultimate.flavorText || ''}_\n` +
        `⚡ ${ultimate.description}`
      )
      .setFooter({ text: 'RPG Kingdom 3.0 — Combat Skill & Stagger/Bleed Engine' });

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
