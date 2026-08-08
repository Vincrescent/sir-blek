const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const items = require('../data/items');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('equip')
    .setDescription('🗡️ Pasang Senjata / Zirah Terbaik Anda (RPG Kingdom 3.0).')
    .addStringOption(opt => opt.setName('item').setDescription('ID Senjata/Zirah').setRequired(false)),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    // Auto Equip Best available weapon & armor
    const invItems = dbHandler.db.prepare('SELECT item_id FROM inventory WHERE user_id = ? AND quantity > 0').all(userId).map(i => i.item_id);

    let bestWpn = null;
    let bestArm = null;

    invItems.forEach(iId => {
      const wpn = items.weapons[iId];
      const arm = items.armors[iId];
      if (wpn && (!bestWpn || (wpn.attackBonus > (items.weapons[bestWpn]?.attackBonus || 0)))) {
        bestWpn = iId;
      }
      if (arm && (!bestArm || (arm.defenseBonus > (items.armors[bestArm]?.defenseBonus || 0)))) {
        bestArm = iId;
      }
    });

    dbHandler.db.prepare(`
      INSERT INTO equipped (user_id, weapon_id, armor_id)
      VALUES (?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        weapon_id = COALESCE(EXCLUDED.weapon_id, equipped.weapon_id),
        armor_id = COALESCE(EXCLUDED.armor_id, equipped.armor_id)
    `).run(userId, bestWpn, bestArm);

    const wpnName = bestWpn ? items.weapons[bestWpn].name : 'Tangan Kosong';
    const armName = bestArm ? items.armors[bestArm].name : 'Baju Biasa';

    const embed = new EmbedBuilder()
      .setTitle('🗡️ AUTO EQUIP PERALATAN TERBAIK SUKSES!')
      .setColor(config.colors.success || 0x22c55e)
      .setDescription(
        `🎉 **Peralatan Terbaik Berhasil Dipasang:**\n\n` +
        `🗡️ **Senjata:** **${wpnName}**\n` +
        `🛡️ **Zirah:** **${armName}**\n\n` +
        `Ketik \`sir profile\` untuk melihat statistik terbaru Anda!`
      );

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
