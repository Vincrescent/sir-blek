const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const { getActiveSeasonInfo } = require('../utils/seasonCron');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('season')
    .setDescription('🌀 Sistem Season Otomatis 14 Hari & Controlled Reset Engine (RPG Kingdom 3.0).')
    .addSubcommand(sub => sub.setName('info').setDescription('Lihat status & sisa waktu Season 14-Hari realtime.'))
    .addSubcommand(sub => sub.setName('leaderboard').setDescription('Lihat Peringkat Pemain Season Aktif.'))
    .addSubcommand(sub => sub.setName('archive').setDescription('Lihat Arsip Season Terdahulu.')),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    let subcommand = 'info';
    if (interaction.options && interaction.options.getSubcommand) {
      try { subcommand = interaction.options.getSubcommand(); } catch (e) {}
    }

    if (interaction.isPrefixCommand && interaction.customSubcommand) {
      subcommand = interaction.customSubcommand;
    }

    const seasonInfo = getActiveSeasonInfo();
    const activeSeason = seasonInfo.season;

    if (subcommand === 'leaderboard' || subcommand === 'lb') {
      const topPlayers = dbHandler.db.prepare('SELECT username, level, rebirth_count, prestige_points FROM users ORDER BY rebirth_count DESC, level DESC LIMIT 10').all();
      const lbLines = topPlayers.map((p, idx) => 
        `**#${idx + 1} ${p.username}** — Level ${p.level.toLocaleString()} | ⭐ Rebirth ${p.rebirth_count} | 🌀 ${p.prestige_points.toLocaleString()} PP`
      ).join('\n');

      const lbEmbed = new EmbedBuilder()
        .setTitle(`🏆 LEADERBOARD SEASON ${activeSeason.id}: ${activeSeason.name.toUpperCase()}`)
        .setColor(config.colors.secret || 0xff007f)
        .setDescription(lbLines || '_Belum ada data leaderboard._')
        .setFooter({ text: `Sisa Waktu Season: ${seasonInfo.timeLeftFormatted}` });

      return interaction.reply ? interaction.reply({ embeds: [lbEmbed] }) : interaction.channel.send({ embeds: [lbEmbed] });
    }

    if (subcommand === 'archive') {
      const archives = dbHandler.db.prepare('SELECT * FROM seasons WHERE is_active = 0 ORDER BY id DESC LIMIT 5').all();
      const archiveLines = archives.length > 0
        ? archives.map(a => `• **Season ${a.id} (${a.name}):** Berakhir pada \`${a.ended_at}\``).join('\n')
        : '_Belum ada arsip season terdahulu. Season 1 sedang berlangsung!_';

      const arcEmbed = new EmbedBuilder()
        .setTitle('📜 ARSIP SEASON TERDAHULU — RPG KINGDOM 3.0')
        .setColor(config.colors.primary || 0x38bdf8)
        .setDescription(archiveLines);

      return interaction.reply ? interaction.reply({ embeds: [arcEmbed] }) : interaction.channel.send({ embeds: [arcEmbed] });
    }

    // Default: Info
    const infoEmbed = new EmbedBuilder()
      .setTitle(`🌀 SEASON AKTIF: ${activeSeason.name.toUpperCase()}`)
      .setColor(config.colors.secret || 0xff007f)
      .setDescription(
        `📜 **SISTEM SEASON OTOMATIS REALTIME 14 HARI (FULL OTOMATIS TANPA ADMIN):**\n\n` +
        `• **Durasi Season:** \`14 Hari Full Realtime\`\n` +
        `• **⏰ Sisa Waktu Season:** \`${seasonInfo.timeLeftFormatted}\`\n` +
        `• **Tema Season:** _${activeSeason.theme}_\n\n` +
        `🌀 **Prestige Points (PP) Anda:** 🌀 **${((user ? user.prestige_points : 0) || 0).toLocaleString()} PP**\n\n` +
        `📌 **CATATAN:**\nSetiap 14 hari, bot akan otomatis memicu *Controlled Reset*, mengarsip data, dan membagikan Prestige Points ke seluruh pemain secara otomatis!`
      )
      .setFooter({ text: 'RPG Kingdom 3.0 — Fully Automated 14-Day Season Engine' });

    return interaction.reply ? interaction.reply({ embeds: [infoEmbed] }) : interaction.channel.send({ embeds: [infoEmbed] });
  }
};
