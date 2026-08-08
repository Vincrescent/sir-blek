const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const config = require('../config');

const recipes = {
  fire_sword: {
    id: 'fire_sword',
    name: 'Pedang Api Primordial 🗡️🔥',
    type: 'weapon',
    attackBonus: 80,
    materials: [
      { itemId: 'fire_lizard_scale', name: 'Sisik Kadal Api', req: 3 },
      { itemId: 'whetstone', name: 'Whetstone (Batu Asah)', req: 1 }
    ],
    costGold: 300
  },
  ice_shield: {
    id: 'ice_shield',
    name: 'Perisai Es Kristal 🛡️🧊',
    type: 'armor',
    defenseBonus: 60,
    hpBonus: 300,
    materials: [
      { itemId: 'frozen_core', name: 'Inti Elemental Beku', req: 2 },
      { itemId: 'whetstone', name: 'Whetstone (Batu Asah)', req: 1 }
    ],
    costGold: 500
  },
  holy_elixir: {
    id: 'holy_elixir',
    name: 'Elixir Suci Pahlawan 🧪✨',
    type: 'consumable',
    value: 1000,
    materials: [
      { itemId: 'cave_crystal', name: 'Kristal Gua Redup', req: 2 },
      { itemId: 'antibleed_salve', name: 'Anti-Bleed Salve', req: 1 }
    ],
    costGold: 100
  }
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('craft')
    .setDescription('🔨 Tempa Material Buruan Menjadi Equipment & Elixir Suci (RPG Kingdom 3.0).')
    .addStringOption(opt => opt.setName('recipe').setDescription('ID Resep (fire_sword / ice_shield / holy_elixir)').setRequired(false)),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    let recipeId = null;
    if (interaction.options && interaction.options.getString) {
      recipeId = interaction.options.getString('recipe');
    } else if (interaction.customSubcommand) {
      recipeId = interaction.customSubcommand;
    }

    if (recipeId) {
      const recipe = recipes[recipeId];
      if (!recipe) {
        const replyObj = { content: `❌ Resep \`${recipeId}\` tidak ditemukan. Gunakan \`/craft\` untuk melihat daftar resep!`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      if ((user.gold || 0) < recipe.costGold) {
        const replyObj = { content: `❌ Gold Anda tidak cukup! Diperlukan 🪙 **${recipe.costGold.toLocaleString()} Gold**.`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      // Check materials
      for (const mat of recipe.materials) {
        const invRow = dbHandler.db.prepare('SELECT quantity FROM inventory WHERE user_id = ? AND item_id = ?').get(userId, mat.itemId);
        if (!invRow || invRow.quantity < mat.req) {
          const haveQty = invRow ? invRow.quantity : 0;
          const replyObj = { content: `❌ Material kurang! Diperlukan **${mat.name} x${mat.req}** (Anda memiliki: **${haveQty}**).`, ephemeral: true };
          return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
        }
      }

      // Deduct materials & gold
      dbHandler.updateUserStats(userId, { gold: user.gold - recipe.costGold });
      for (const mat of recipe.materials) {
        dbHandler.db.prepare('UPDATE inventory SET quantity = quantity - ? WHERE user_id = ? AND item_id = ?').run(mat.req, userId, mat.itemId);
        dbHandler.db.prepare('DELETE FROM inventory WHERE user_id = ? AND item_id = ? AND quantity <= 0').run(userId, mat.itemId);
      }

      // Grant crafted item
      dbHandler.addItemToInventory(userId, recipe.id, 1);

      const craftEmbed = new EmbedBuilder()
        .setTitle('🔨 ANCIENT FORGE — PENEMPAAN BERHASIL')
        .setColor(config.colors.secret || 0xff007f)
        .setDescription(
          `🎉 **CRAFTING BERHASIL!**\n\n` +
          `👑 **Item Tercipta:** **${recipe.name}**\n` +
          `🪙 **Biaya Tempa:** 🪙 **-${recipe.costGold.toLocaleString()} Gold**\n\n` +
          `Item hasil tempa telah masuk ke dalam tas inventori Anda!`
        )
        .setFooter({ text: 'RPG Kingdom 3.0 — Blacksmith Guild' });

      return interaction.reply ? interaction.reply({ embeds: [craftEmbed] }) : interaction.channel.send({ embeds: [craftEmbed] });
    }

    // Default: Display Recipe Book
    const embed = new EmbedBuilder()
      .setTitle('🔨 BUKU RESEP PENEMPAAN — BLACKSMITH GUILD')
      .setColor(config.colors.warning || 0xf59e0b)
      .setDescription(
        `🪙 **Gold Anda:** 🪙 **${(user.gold || 0).toLocaleString()} Gold**\n\n` +
        `🗡️ **1. \`fire_sword\` ➔ Pedang Api Primordial (+80 ATK)**\n` +
        `   • 3x Sisik Kadal Api + 1x Whetstone + 🪙 300 Gold\n\n` +
        `🛡️ **2. \`ice_shield\` ➔ Perisai Es Kristal (+60 DEF, +300 HP)**\n` +
        `   • 2x Inti Elemental Beku + 1x Whetstone + 🪙 500 Gold\n\n` +
        `🧪 **3. \`holy_elixir\` ➔ Elixir Suci Pahlawan (+1,000 HP)**\n` +
        `   • 2x Kristal Gua Redup + 1x Anti-Bleed Salve + 🪙 100 Gold\n\n` +
        `📌 **PETUNJUK CRAFTING:**\nKetik \`/craft recipe:<id_resep>\` atau \`sir craft <id_resep>\` (contoh: \`sir craft fire_sword\`)`
      )
      .setFooter({ text: 'RPG Kingdom 3.0 — Blacksmith Guild' });

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
