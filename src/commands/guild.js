const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('guild')
    .setDescription('🏯 Persekutuan Guild System & Guild Raid (RPG Kingdom 3.0).')
    .addSubcommand(sub =>
      sub.setName('create')
        .setDescription('Buat Guild baru (Biaya: 5.000 Gold)')
        .addStringOption(opt => opt.setName('nama').setDescription('Nama Guild').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('info')
        .setDescription('Lihat status & level Guild Anda.')
    )
    .addSubcommand(sub =>
      sub.setName('donate')
        .setDescription('Donasi Gold ke Bank Guild.')
        .addIntegerOption(opt => opt.setName('gold').setDescription('Jumlah Gold').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('raid')
        .setDescription('⚔️ Ikuti Superboss Guild Raid Mingguan.')
    ),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` atau `sir start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    let subcommand = 'info';
    if (interaction.options && typeof interaction.options.getSubcommand === 'function') {
      try { subcommand = interaction.options.getSubcommand(); } catch (e) {}
    }

    if (interaction.isPrefixCommand && interaction.customSubcommand) {
      subcommand = interaction.customSubcommand;
    }

    // Subcommand 1: CREATE GUILD
    if (subcommand === 'create' || subcommand === 'buat') {
      let gName = '';
      if (interaction.options && typeof interaction.options.getString === 'function') {
        gName = interaction.options.getString('nama') || '';
      }
      if (!gName && interaction.customQuery) {
        gName = interaction.customQuery.trim();
      }

      if (!gName || gName.length < 2) {
        const replyObj = { content: '❌ Mohon cantumkan nama Guild yang ingin dibuat! Contoh: `sir guild create GOD SLAYER` atau `/guild create nama:GOD SLAYER`.', ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      // Check if user is already in a guild
      if (user.guild_id) {
        const existingGuild = dbHandler.db.prepare('SELECT name FROM guilds WHERE id = ?').get(user.guild_id);
        const replyObj = { content: `❌ Anda sudah bergabung dengan Guild **${existingGuild ? existingGuild.name : 'Kerajaan'}**! Anda tidak bisa membuat Guild baru.`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      // Check if guild name already taken
      const checkName = dbHandler.db.prepare('SELECT id FROM guilds WHERE LOWER(name) = LOWER(?)').get(gName);
      if (checkName) {
        const replyObj = { content: `❌ Nama Guild **${gName}** sudah digunakan oleh petualang lain! Silakan pilih nama yang berbeda.`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      const cost = 5000;
      if ((user.gold || 0) < cost) {
        const replyObj = { content: `❌ Gold Anda tidak cukup! Pembuatan Guild membutuhkan 🪙 **${cost.toLocaleString()} Gold** (Gold Anda saat ini: 🪙 **${(user.gold || 0).toLocaleString()} Gold**).`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      // Deduct gold and insert guild
      dbHandler.updateUserStats(userId, { gold: user.gold - cost });
      dbHandler.db.prepare('INSERT INTO guilds (name, leader_id, level, exp, gold_bank) VALUES (?, ?, 1, 0, 0)').run(gName, userId);
      const newGuild = dbHandler.db.prepare('SELECT id FROM guilds WHERE name = ?').get(gName);
      dbHandler.updateUserStats(userId, { guild_id: newGuild.id });

      const createEmbed = new EmbedBuilder()
        .setTitle('🏯 PERSEKUTUAN GUILD RESMI DIDIRIKAN!')
        .setColor(config.colors.success || 0x22c55e)
        .setDescription(
          `🎉 **SELAMAT ATAS BERDIRINYA GUILD BARU!**\n\n` +
          `🏯 **Nama Guild:** **${gName.toUpperCase()}**\n` +
          `👑 **Guild Master (Leader):** **${user.username}**\n` +
          `⭐ **Level Awal:** **Level 1**\n` +
          `🪙 **Biaya Pendaftaran:** 🪙 **5.000 Gold** (Telah dibayarkan ke Kas Kerajaan)\n` +
          `✨ **Perk Guild:** **+2% EXP Bonus** untuk seluruh anggota persekutuan!\n\n` +
          `Gunakan \`sir guild info\` untuk melihat status markas persekutuan Anda!`
        )
        .setFooter({ text: 'RPG Kingdom 3.0 — Royal Guild Guild Master Registry' });

      return interaction.reply ? interaction.reply({ embeds: [createEmbed] }) : interaction.channel.send({ embeds: [createEmbed] });
    }

    // Subcommand 2: DONATE
    if (subcommand === 'donate' || subcommand === 'donasi') {
      if (!user.guild_id) {
        const replyObj = { content: '❌ Anda belum bergabung dengan Guild manapun! Buat Guild dengan `sir guild create <Nama>` terlebih dahulu.', ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      let amount = 0;
      if (interaction.options && typeof interaction.options.getInteger === 'function') {
        amount = interaction.options.getInteger('gold') || 0;
      }
      if (!amount && interaction.customQuery) {
        amount = parseInt(interaction.customQuery) || 0;
      }

      if (amount <= 0 || (user.gold || 0) < amount) {
        const replyObj = { content: `❌ Jumlah donasi tidak valid atau Gold Anda tidak cukup (Gold Anda: 🪙 **${(user.gold || 0).toLocaleString()} Gold**).`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      dbHandler.updateUserStats(userId, { gold: user.gold - amount });
      dbHandler.db.prepare('UPDATE guilds SET gold_bank = gold_bank + ? WHERE id = ?').run(amount, user.guild_id);

      const donateEmbed = new EmbedBuilder()
        .setTitle('🪙 DONASI BANK GUILD BERHASIL!')
        .setColor(config.colors.success || 0x22c55e)
        .setDescription(`🎉 Terima kasih! Anda mendonasikan 🪙 **${amount.toLocaleString()} Gold** ke brankas Guild!`);

      return interaction.reply ? interaction.reply({ embeds: [donateEmbed] }) : interaction.channel.send({ embeds: [donateEmbed] });
    }

    // Subcommand 3: RAID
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

    // Default: INFO
    const guild = user.guild_id ? dbHandler.db.prepare('SELECT * FROM guilds WHERE id = ?').get(user.guild_id) : null;

    const infoEmbed = new EmbedBuilder()
      .setTitle('🏯 STATUS PERSEKUTUAN GUILD')
      .setColor(config.colors.primary || 0x38bdf8)
      .setDescription(
        guild
          ? `🏯 **Nama Guild:** **${guild.name}** (Level ${guild.level})\n` +
            `🪙 **Bank Guild:** 🪙 **${(guild.gold_bank || 0).toLocaleString()} Gold**\n` +
            `✨ **Perk EXP Bonus:** **+${guild.level * 2}% EXP Bonus**\n\n` +
            `📌 **TIPS:** Ketik \`sir guild donate <jumlah>\` untuk mendanai perkembangan Guild!`
          : `_Anda belum bergabung dengan Guild manapun._\n\n` +
            `📌 **CARA MENDIRIKAN GUILD:**\nKetik \`sir guild create <NamaGuild>\` (Biaya: 🪙 **5.000 Gold**)!`
      )
      .setFooter({ text: 'RPG Kingdom 3.0 — Royal Guild Guild Master Registry' });

    return interaction.reply ? interaction.reply({ embeds: [infoEmbed] }) : interaction.channel.send({ embeds: [infoEmbed] });
  }
};
