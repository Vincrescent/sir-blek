const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const areas = require('../data/areas');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('area')
    .setDescription('🗺️ Lihat Peta 10 Realm Crimson Void (Area 1-100) — RPG Kingdom 3.0.')
    .addIntegerOption(opt => opt.setName('world').setDescription('Nomor Realm World (1-10)').setRequired(false)),

  async execute(interaction) {
    let worldFilter = 1;
    if (interaction.options && interaction.options.getInteger) {
      worldFilter = interaction.options.getInteger('world') || 1;
    } else if (interaction.customQuery) {
      const parsed = parseInt(interaction.customQuery);
      if (!isNaN(parsed) && parsed >= 1 && parsed <= 10) worldFilter = parsed;
    }

    const startArea = (worldFilter - 1) * 10 + 1;
    const endArea = worldFilter * 10;
    const filteredAreas = areas.filter(a => a.id >= startArea && a.id <= endArea);

    const areaLines = filteredAreas.map(a => 
      `• **Area ${a.id}: ${a.name}**\n  _${a.boss.name}_ (Level Req: ${a.boss.levelReq.toLocaleString()})\n`
    ).join('\n');

    const embed = new EmbedBuilder()
      .setTitle(`🗺️ PETA REALM WORLD ${worldFilter} — CRIMSON VOID (AREA ${startArea}-${endArea})`)
      .setColor(config.colors.primary || 0x38bdf8)
      .setDescription(areaLines + `\n📌 **PETUNJUK:**\nKetik \`/area world:<1-10>\` atau \`sir area <1-10>\` untuk berpindah Realm!`)
      .setFooter({ text: 'RPG Kingdom 3.0 — 100 Area Progression' });

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
