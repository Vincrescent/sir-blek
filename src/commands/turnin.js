const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const drops = require('../data/drops');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('turnin')
    .setDescription('📋 Serahkan Material Permintaan Guild Counter untuk Bonus Gold & Guild EXP (RPG Kingdom 3.0).'),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const allTierDrops = Object.values(drops.tiers).flat();
    const userInv = dbHandler.db.prepare('SELECT * FROM inventory WHERE user_id = ? AND quantity > 0').all(userId);

    const materialDrops = userInv.filter(i => allTierDrops.some(d => d.id === i.item_id));

    if (materialDrops.length === 0) {
      const replyObj = { content: '📋 Anda tidak memiliki material drop untuk diserahkan ke Guild Counter. Berburulah di `/hunt`!', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    let totalBonusGold = 0;
    let totalGuildExp = 0;

    materialDrops.forEach(i => {
      const dropInfo = allTierDrops.find(d => d.id === i.item_id);
      if (dropInfo) {
        // Turnin gives 1.5x price bonus + 5 Guild EXP per item
        const goldGain = Math.floor(dropInfo.price * 1.5 * i.quantity);
        const expGain = i.quantity * 5;

        totalBonusGold += goldGain;
        totalGuildExp += expGain;

        dbHandler.db.prepare('DELETE FROM inventory WHERE user_id = ? AND item_id = ?').run(userId, i.item_id);
      }
    });

    dbHandler.updateUserStats(userId, {
      gold: (user.gold || 0) + totalBonusGold,
      guild_exp: (user.guild_exp || 0) + totalGuildExp,
      quests_completed: (user.quests_completed || 0) + 1
    });

    const embed = new EmbedBuilder()
      .setTitle('🏛️ SERAH TERIMA GUILD COUNTER — SUCCESSFUL TURNIN')
      .setColor(config.colors.success || 0x22c55e)
      .setDescription(
        `🎉 **MATERIAL RESMI DISERAHKAN KE GUILD COUNTER!**\n\n` +
        `🪙 **Bonus Gold Diperoleh (+50% Market Bonus):** 🪙 **+${totalBonusGold.toLocaleString()} Gold**\n` +
        `⚔️ **Guild Rep EXP Diperoleh:** **+${totalGuildExp.toLocaleString()} Guild EXP**\n` +
        `📋 **Total Misi Selesai:** **${((user.quests_completed || 0) + 1).toLocaleString()} Misi**\n\n` +
        `_Ketik \`/rank\` atau \`sir rank\` untuk mengecek kenaikan Adventurer Rank Anda (Rank F ➔ S)!_`
      )
      .setFooter({ text: 'RPG Kingdom 3.0 — Guild Material Request Board' });

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
