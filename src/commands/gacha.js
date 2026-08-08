const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const dbHandler = require('../database/db');
const egoData = require('../data/ego');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('gacha')
    .setDescription('🎰 Gacha E.G.O Resonance Extraction & Shard Shop (RPG Kingdom 3.0).')
    .addSubcommand(sub =>
      sub.setName('pull')
        .setDescription('🎰 Ekstraksi E.G.O Resonance (5 Gem / pull).')
        .addStringOption(opt => opt.setName('jumlah').setDescription('Jumlah spin (contoh: 1, 10, atau "all" / "max")').setRequired(false))
    )
    .addSubcommand(sub =>
      sub.setName('pity')
        .setDescription('📊 Cek Pity Counter & Total Pulls Anda.')
    )
    .addSubcommand(sub =>
      sub.setName('shard-shop')
        .setDescription('💎 Tukarkan 150 Shards dengan E.G.O ALEPH Puncak.')
    ),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    let subcommand = 'pull';
    if (interaction.options && interaction.options.getSubcommand) {
      try { subcommand = interaction.options.getSubcommand(); } catch (e) {}
    }

    if (interaction.isPrefixCommand && interaction.customSubcommand) {
      subcommand = interaction.customSubcommand;
    }

    let pity = dbHandler.db.prepare('SELECT * FROM pity_tracker WHERE user_id = ?').get(userId);
    if (!pity) {
      dbHandler.db.prepare('INSERT INTO pity_tracker (user_id, pulls_since_top, total_pulls, shards) VALUES (?, 0, 0, 0)').run(userId);
      pity = dbHandler.db.prepare('SELECT * FROM pity_tracker WHERE user_id = ?').get(userId);
    }

    if (subcommand === 'pity') {
      const pityEmbed = new EmbedBuilder()
        .setTitle(`📊 PITY COUNTER & SHARDS — ${user.username.toUpperCase()}`)
        .setColor(config.colors.secret || 0xff007f)
        .setDescription(
          `🎰 **Pull Sejak Top-Tier (ALEPH):** \`${pity.pulls_since_top}/90\`\n` +
          `• **Soft Pity:** Mulai Pull ke-60 (+2% Chance / Pull)\n` +
          `• **Hard Pity:** Pull ke-90 Dijamin E.G.O ALEPH Puncak!\n\n` +
          `💎 **Total E.G.O Shards:** \`${(pity.shards || 0).toLocaleString()} Shards\`\n` +
          `Total Pulls Selamanya: \`${(pity.total_pulls || 0).toLocaleString()} Pulls\``
        );
      return interaction.reply ? interaction.reply({ embeds: [pityEmbed] }) : interaction.channel.send({ embeds: [pityEmbed] });
    }

    if (subcommand === 'shard-shop' || subcommand === 'shard') {
      if ((pity.shards || 0) < 150) {
        const replyObj = { content: `❌ Shard Anda belum cukup! Membutuhkan **150 Shards** (Shard Anda: **${pity.shards} Shards**).`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      // Deduct 150 shards and grant ALEPH
      dbHandler.db.prepare('UPDATE pity_tracker SET shards = shards - 150 WHERE user_id = ?').run(userId);
      const aleph = egoData.cards.find(c => c.rarity === 'ALEPH') || egoData.cards[0];
      dbHandler.addItem(userId, aleph.id, 1);

      const shardEmbed = new EmbedBuilder()
        .setTitle('💎 SHARD SHOP EXCHANGE SUCCESSFUL!')
        .setColor(config.colors.secret || 0xff007f)
        .setDescription(`🎉 **SELAMAT!** Anda berhasil menukar 150 Shards dengan **${aleph.name}** [\`ALEPH TIER\`]!`);
      return interaction.reply ? interaction.reply({ embeds: [shardEmbed] }) : interaction.channel.send({ embeds: [shardEmbed] });
    }

    // Default: Gacha Pull
    const gachaCost = 5;
    const maxPulls = Math.floor((user.gems || 0) / gachaCost);

    if (maxPulls <= 0) {
      const replyObj = { content: `❌ Gem Anda tidak cukup! Minimal butuh 💎 **${gachaCost} Gem** (Gem Anda: 💎 **${user.gems} Gem**).`, ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    let pulls = 1;
    let inputJumlah = interaction.customQuery || '1';
    if (['all', 'max', 'semua', 'auto'].includes(inputJumlah.trim().toLowerCase())) {
      pulls = maxPulls;
    } else {
      const parsed = parseInt(inputJumlah);
      pulls = isNaN(parsed) || parsed < 1 ? 1 : Math.min(maxPulls, parsed);
    }

    const totalCost = pulls * gachaCost;
    dbHandler.updateUserStats(userId, { gems: user.gems - totalCost });

    // Roll Gacha & Track Duplicate Shards
    let shardsGained = 0;
    const rolledMap = new Map();

    for (let i = 0; i < pulls; i++) {
      let currentPity = pity.pulls_since_top + 1;
      let isHardPity = currentPity >= 90;
      const topRate = isHardPity ? 1 : (0.01 + (currentPity >= 60 ? (currentPity - 60) * 0.02 : 0));

      let rand = Math.random();
      let selectedRarity;

      if (rand < topRate) {
        selectedRarity = 'ALEPH';
        currentPity = 0;
      } else {
        const remaining = (rand - topRate) / (1 - topRate);
        if (remaining < 0.05 / 0.99) {
          selectedRarity = 'WAW';
          shardsGained += 30;
        } else if (remaining < 0.19 / 0.99) {
          selectedRarity = 'HE';
          shardsGained += 10;
        } else if (remaining < 0.49 / 0.99) {
          selectedRarity = 'TETH';
        } else {
          selectedRarity = 'ZAYIN';
        }
      }

      pity.pulls_since_top = currentPity;

      const poolCards = egoData.cards.filter(c => c.rarity === selectedRarity);
      const card = poolCards[Math.floor(Math.random() * poolCards.length)] || egoData.cards[0];
      rolledMap.set(card.id, (rolledMap.get(card.id) || 0) + 1);
    }

    // Update DB Pity Tracker & Add Items
    dbHandler.db.prepare('UPDATE pity_tracker SET pulls_since_top = ?, total_pulls = total_pulls + ?, shards = shards + ? WHERE user_id = ?').run(
      pity.pulls_since_top, pulls, shardsGained, userId
    );

    for (const [cardId, qty] of rolledMap.entries()) {
      dbHandler.addItem(userId, cardId, qty);
    }

    const resultEmbed = new EmbedBuilder()
      .setTitle(`🎰 EXTRACTION E.G.O SUCCESSFUL (${pulls}x PULL)`)
      .setColor(config.colors.secret || 0xff007f)
      .setDescription(
        `🎉 **EKSTRAKSI RESIKO E.G.O SELESAI!**\n\n` +
        `💎 **Gem Dipakai:** 💎 **${totalCost.toLocaleString()} Gem** | 💎 **Sisa Gem:** 💎 **${(user.gems - totalCost).toLocaleString()} Gem**\n` +
        `💎 **Duplicate Shards Diperoleh:** 💎 **+${shardsGained.toLocaleString()} Shards**\n` +
        `📊 **Pity Counter:** \`${pity.pulls_since_top}/90\`\n\n` +
        `📦 **HASIL EKSTRAKSI:**\n` +
        Array.from(rolledMap.entries()).slice(0, 5).map(([cId, qty]) => {
          const c = egoData.cards.find(x => x.id === cId) || egoData.cards[0];
          return `• **${c.name}** [\`${c.rarity}\`] — x${qty.toLocaleString()}`;
        }).join('\n')
      )
      .setFooter({ text: 'Ketik sir gacha max untuk memutar seluruh Gem!' });

    return interaction.reply ? interaction.reply({ embeds: [resultEmbed] }) : interaction.channel.send({ embeds: [resultEmbed] });
  }
};
