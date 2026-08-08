const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const egoData = require('../data/ego');
const items = require('../data/items');
const drops = require('../data/drops');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('inventory')
    .setDescription('🎒 Tas Inventori & Koleksi Material Buruan (RPG Kingdom 3.0).'),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const invItems = dbHandler.db.prepare('SELECT * FROM inventory WHERE user_id = ? AND quantity > 0').all(userId);
    const userCap = user.inventory_cap || 20;

    const allTierDrops = Object.values(drops.tiers).flat();

    const itemLines = invItems.map(i => {
      const egoCard = egoData.cards.find(c => c.id === i.item_id);
      const wpn = items.weapons[i.item_id];
      const arm = items.armors[i.item_id];
      const itm = items.items[i.item_id];
      const dropItm = allTierDrops.find(d => d.id === i.item_id);

      const name = egoCard ? egoCard.name : (wpn ? wpn.name : (arm ? arm.name : (itm ? itm.name : (dropItm ? dropItm.name : i.item_id))));
      const rawRarity = (egoCard ? egoCard.rarity : (wpn ? wpn.rarity : (arm ? arm.rarity : (dropItm ? dropItm.rarity : 'common')))).toLowerCase();

      const rarityVisual = drops.rarities[rawRarity] || { icon: '⚪', name: rawRarity.toUpperCase() };

      const priceTag = dropItm ? ` (🪙 ${dropItm.price * i.quantity} Gold)` : '';

      return `${rarityVisual.icon} **${name}** [\`${rarityVisual.name}\`] — x${i.quantity.toLocaleString()}${priceTag}`;
    });

    const pity = dbHandler.db.prepare('SELECT * FROM pity_tracker WHERE user_id = ?').get(userId) || { shards: 0, pulls_since_top: 0 };

    const embed = new EmbedBuilder()
      .setTitle(`🎒 TAS INVENTORI & E.G.O SHARD — ${user.username.toUpperCase()}`)
      .setColor(config.colors.primary || 0x38bdf8)
      .setDescription(
        `📦 **KAPASITAS TAS:** **${invItems.length}/${userCap} Slots**\n` +
        `🔮 **E.G.O Resonance Shards:** 💎 **${(pity.shards || 0).toLocaleString()} Shards**\n` +
        `_150 Shards dapat ditukar dengan 1 E.G.O ALEPH Puncak di Shard Shop!_\n\n` +
        `📜 **DAFTAR ISI TAS INVENTORI:**\n` +
        (itemLines.length > 0 ? itemLines.join('\n') : '_Tas inventori Anda masih kosong._\n\n_Berburulah monster di `/hunt` untuk mendapatkan material drop!_') +
        `\n\n📌 **PETUNJUK:** Ketik \`/sell\` atau \`sir sell\` di Guild Counter untuk menjual material drop!`
      )
      .setFooter({ text: 'RPG Kingdom 3.0 — Inventory & Item Engine' });

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
