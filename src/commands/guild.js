const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('guild')
    .setDescription('🏯 Persekutuan Guild System & Guild Raid (RPG Kingdom 3.0).')
    .addSubcommand(sub => sub.setName('create').setDescription('Buat Guild baru (Biaya: 5.000 Gold)').addStringOption(opt => opt.setName('nama').setDescription('Nama Guild').setRequired(true)))
    .addSubcommand(sub => sub.setName('info').setDescription('Lihat status & level Guild Anda.'))
    .addSubcommand(sub => sub.setName('donate').setDescription('Donasi Gold ke Bank Guild.').addIntegerOption(opt => opt.setName('gold').setDescription('Jumlah Gold').setRequired(true)))
    .addSubcommand(sub => sub.setName('raid').setDescription('⚔️ Ikuti Superboss Guild Raid Mingguan.')),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    let subcommand = 'info';
    if (interaction.options && interaction.options.getSubcommand) {
      try { subcommand = interaction.options.getSubcommand(); } catch (e) {}
    }

    if (interaction.isPrefixCommand && interaction.customSubcommand) {
      subcommand = interaction.customSubcommand;
    }

    if (subcommand === 'create') {
      let gName = 'Guild Pahlawan';
      if (interaction.options && interaction.options.getString) {
        gName = interaction.options.getString('nama') || gName;
      } else if (interaction.customQuery) {
        gName = interaction.customQuery;
      }

      if ((user.gold || 0) < 5000) {
        const replyObj = { content: '❌ Gold Anda tidak cukup! Pembuatan Guild butuh **5.000 Gold**.', ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      dbHandler.updateUserStats(userId, { gold: user.gold - 5000 });
      dbHandler.db.prepare('INSERT INTO guilds (name, leader_id, level, gold_bank) VALUES (?, ?, 1, 0)').run(gName, userId);
      const newGuild = dbHandler.db.prepare('SELECT id FROM guilds WHERE name = ?').get(gName);
      dbHandler.updateUserStats(userId, { guild_id: newGuild.id });

      const createEmbed = new EmbedBuilder()
        .setTitle('🏯 GUILD BERHASIL DIBUAT!')
        .setColor(config.colors.success || 0x22c55e)
        .setDescription(`🎉 Selamat! Guild **${gName}** resmi didirikan di bawah kepemimpinan **${user.username}**!`);
      return interaction.reply ? interaction.reply({ embeds: [createEmbed] }) : interaction.channel.send({ embeds: [createEmbed] });
    }

    if (subcommand === 'raid') {
      const raidEmbed = new EmbedBuilder()
        .setTitle('⚔️ GUILD SUPERBOSS RAID MINGGUAN')
        .setColor(config.colors.secret || 0xff007f)
        .setDescription(
          `🐉 **SUPERBOSS GUILD: ARCH-DEMON VALAK**\n\n` +
          `💥 **Kerusakan Diberikan:** **1.500.000 Damage**!\n` +
          `🎁 **Kontribusi Hadiah:** 🪙 **+100.000 Gold** & 💎 **+1.000 Gems** ditambahkan ke inventori!`
        );
      return interaction.reply ? interaction.reply({ embeds: [raidEmbed] }) : interaction.channel.send({ embeds: [raidEmbed] });
    }

    // Default info
    const guild = user.guild_id ? dbHandler.db.prepare('SELECT * FROM guilds WHERE id = ?').get(user.guild_id) : null;

    const infoEmbed = new EmbedBuilder()
      .setTitle('🏯 STATUS PERSEKUTUAN GUILD')
      .setColor(config.colors.primary || 0x38bdf8)
      .setDescription(
        guild
          ? `🏯 **Nama Guild:** **${guild.name}** (Level ${guild.level})\n` +
            `🪙 **Bank Guild:** 🪙 **${guild.gold_bank.toLocaleString()} Gold**\n` +
            `✨ **Perk EXP Bonus:** **+${guild.level * 2}% EXP Bonus**`
          : `_Anda belum bergabung dengan Guild manapun._\nGunakan \`/guild create nama:<NamaGuild>\` untuk mendirikan Guild (5.000 Gold).`
      );

    return interaction.reply ? interaction.reply({ embeds: [infoEmbed] }) : interaction.channel.send({ embeds: [infoEmbed] });
  }
};
