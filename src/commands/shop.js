const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const items = require('../data/items');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('shop')
    .setDescription('🛒 Toko Pasar Kerajaan Guild (RPG Kingdom 3.0).')
    .addStringOption(opt => opt.setName('buy').setDescription('ID Item yang ingin dibeli').setRequired(false))
    .addIntegerOption(opt => opt.setName('jumlah').setDescription('Jumlah item').setRequired(false)),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    let buyItemId = null;
    let qty = 1;

    if (interaction.options && interaction.options.getString) {
      buyItemId = interaction.options.getString('buy');
      qty = interaction.options.getInteger('jumlah') || 1;
    } else if (interaction.customSubcommand) {
      buyItemId = interaction.customSubcommand;
      if (interaction.prefixArgs && interaction.prefixArgs[0]) {
        const parsed = parseInt(interaction.prefixArgs[0], 10);
        if (!isNaN(parsed) && parsed > 0) qty = parsed;
      }
    }

    // Handle Buy Logic
    if (buyItemId) {
      const allShopItems = { ...items.items, ...items.weapons, ...items.armors };
      const itemToBuy = allShopItems[buyItemId];

      if (!itemToBuy || !itemToBuy.price) {
        const replyObj = { content: `❌ Item \`${buyItemId}\` tidak ditemukan atau tidak dijual di Toko Kerajaan.`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      const totalCost = itemToBuy.price * qty;
      if ((user.gold || 0) < totalCost) {
        const replyObj = { content: `❌ Gold Anda tidak cukup! Total biaya: 🪙 **${totalCost.toLocaleString()} Gold** (Gold Anda: 🪙 **${(user.gold || 0).toLocaleString()}**).`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      // Check Bag Slot Cap
      const currentSlotCount = dbHandler.db.prepare('SELECT COUNT(*) AS c FROM inventory WHERE user_id = ?').get(userId).c;
      const userCap = user.inventory_cap || 20;

      if (currentSlotCount >= userCap) {
        const replyObj = { content: `🎒 **TAS PENUH!** Kapasitas tas Anda saat ini **${currentSlotCount}/${userCap} Slots**. Jual material di \`/sell\` terlebih dahulu!`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      // Deduct Gold & Add Item
      dbHandler.updateUserStats(userId, { gold: user.gold - totalCost });
      dbHandler.addItemToInventory(userId, itemToBuy.id, qty);

      const successEmbed = new EmbedBuilder()
        .setTitle('🛒 TRANSAKSI TOKO GUILD BERHASIL')
        .setColor(config.colors.success || 0x22c55e)
        .setDescription(
          `🎉 **PEMBELIAN BERHASIL!**\n\n` +
          `📦 **Item Dibeli:** **${itemToBuy.name}** x${qty}\n` +
          `🪙 **Total Biaya:** 🪙 **-${totalCost.toLocaleString()} Gold**\n` +
          `🪙 **Sisa Gold Anda:** 🪙 **${(user.gold - totalCost).toLocaleString()} Gold**`
        )
        .setFooter({ text: 'RPG Kingdom 3.0 — Royal Market Vendor' });

      return interaction.reply ? interaction.reply({ embeds: [successEmbed] }) : interaction.channel.send({ embeds: [successEmbed] });
    }

    // Default: Display Shop Menu
    const embed = new EmbedBuilder()
      .setTitle('🛒 TOKO PASAR KERAJAAN GUILD — KOSMETIK & POTION')
      .setColor(config.colors.primary || 0x38bdf8)
      .setDescription(
        `🪙 **Gold Anda saat ini:** 🪙 **${(user.gold || 0).toLocaleString()} Gold**\n\n` +
        `🧪 **CONSUMABLES & UTILITY:**\n` +
        `• \`pot_hp_small\` — **Potion HP Kecil 🧪** (+50 HP) ➔ 🪙 **20 Gold**\n` +
        `• \`pot_hp_large\` — **Potion HP Besar 🧪** (+200 HP) ➔ 🪙 **80 Gold**\n` +
        `• \`antibleed_salve\` — **Anti-Bleed Salve 🩸🩹** (Hapus Bleed) ➔ 🪙 **50 Gold**\n` +
        `• \`adventurer_ration\` — **Ransum Petualang 🍞** (+25 Stamina) ➔ 🪙 **30 Gold**\n` +
        `• \`whetstone\` — **Whetstone (Batu Asah) 🪨** (Crafting) ➔ 🪙 **100 Gold**\n\n` +
        `⚔️ **GEAR STARTER:**\n` +
        `• \`iron_sword_std\` — **Pedang Besi Standar 🗡️** (+10 ATK) ➔ 🪙 **150 Gold**\n` +
        `• \`leather_armor_thick\` — **Zirah Kulit Tebal 🛡️** (+10 DEF) ➔ 🪙 **150 Gold**\n\n` +
        `📌 **PETUNJUK PEMBELIAN:**\nKetik \`/shop buy:<id_item>\` atau \`sir shop buy <id_item>\` (contoh: \`sir shop buy pot_hp_small\`)`
      )
      .setFooter({ text: 'RPG Kingdom 3.0 — Royal Market Vendor' });

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
