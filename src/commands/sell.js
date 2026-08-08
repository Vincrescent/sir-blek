const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const drops = require('../data/drops');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sell')
    .setDescription('🪙 Jual Material Drop Hasil Buruan ke Counter Guild (RPG Kingdom 3.0).')
    .addStringOption(opt => opt.setName('item').setDescription('ID Item / "all" / "common" / "uncommon" / "rare" / "epic" / "legendary"').setRequired(false))
    .addIntegerOption(opt => opt.setName('jumlah').setDescription('Jumlah item yang ingin dijual').setRequired(false)),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    let targetInput = 'all';
    if (interaction.options && interaction.options.getString) {
      targetInput = interaction.options.getString('item') || 'all';
    } else if (interaction.customSubcommand) {
      targetInput = interaction.customSubcommand;
    }

    targetInput = targetInput.toLowerCase().trim();

    const allTierDrops = Object.values(drops.tiers).flat();
    const userInv = dbHandler.db.prepare('SELECT * FROM inventory WHERE user_id = ? AND quantity > 0').all(userId);

    if (userInv.length === 0) {
      const replyObj = { content: '📦 Tas inventori Anda tidak memiliki material drop untuk dijual.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    let itemsToSell = [];
    
    if (['all', 'semua'].includes(targetInput)) {
      itemsToSell = userInv.filter(i => allTierDrops.some(d => d.id === i.item_id));
    } else if (['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'].includes(targetInput)) {
      itemsToSell = userInv.filter(i => {
        const drop = allTierDrops.find(d => d.id === i.item_id);
        return drop && drop.rarity === targetInput;
      });
    } else {
      const drop = allTierDrops.find(d => d.id === targetInput || d.name.toLowerCase().includes(targetInput));
      if (drop) {
        itemsToSell = userInv.filter(i => i.item_id === drop.id);
      } else {
        itemsToSell = userInv.filter(i => allTierDrops.some(d => d.id === i.item_id));
      }
    }

    if (itemsToSell.length === 0) {
      const replyObj = { content: `❌ Tidak ditemukan material drop dengan kriteria \`${targetInput}\` di dalam tas Anda.`, ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    let totalGoldEarned = 0;
    let totalGuildExpEarned = 0;
    let totalItemsSold = 0;
    const soldLines = [];

    itemsToSell.forEach(i => {
      const dropInfo = allTierDrops.find(d => d.id === i.item_id);
      if (dropInfo) {
        const price = dropInfo.price || 5;
        const qty = i.quantity;
        const goldGain = price * qty;
        const expGain = Math.ceil(qty * 2);

        totalGoldEarned += goldGain;
        totalGuildExpEarned += expGain;
        totalItemsSold += qty;

        soldLines.push(`• **${dropInfo.name}** x${qty} ➔ 🪙 **+${goldGain.toLocaleString()} Gold**`);

        // Remove item from inventory
        dbHandler.db.prepare('DELETE FROM inventory WHERE user_id = ? AND item_id = ?').run(userId, i.item_id);
      }
    });

    // Update player gold & guild exp
    dbHandler.updateUserStats(userId, {
      gold: (user.gold || 0) + totalGoldEarned,
      guild_exp: (user.guild_exp || 0) + totalGuildExpEarned
    });

    const embed = new EmbedBuilder()
      .setTitle('🏦 PENJUALAN COUNTER GUILD — HERO MARKETPLACE')
      .setColor(config.colors.warning || 0xf59e0b)
      .setDescription(
        `🎉 **BERHASIL MENJUAL MATERIAL BURUAN!**\n\n` +
        `🪙 **Total Gold Diperoleh:** 🪙 **+${totalGoldEarned.toLocaleString()} Gold**\n` +
        `⚔️ **Guild EXP Diperoleh:** **+${totalGuildExpEarned.toLocaleString()} Guild EXP**\n` +
        `📦 **Total Material Terjual:** **${totalItemsSold.toLocaleString()} Item**\n\n` +
        `📜 **RINCIAN RINGKAS PENJUALAN:**\n` +
        soldLines.slice(0, 8).join('\n') + (soldLines.length > 8 ? `\n_...dan ${soldLines.length - 8} material lainnya._` : '')
      )
      .setFooter({ text: 'Gunakan Gold untuk membeli potion, gear starter, atau biaya repair!' });

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
