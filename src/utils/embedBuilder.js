const { EmbedBuilder } = require('discord.js');
const config = require('../config');
const classes = require('../data/classes');
const areas = require('../data/areas');

module.exports = {
  createBaseEmbed(title, description, color = config.colors.primary) {
    return new EmbedBuilder()
      .setTitle(title)
      .setDescription(description)
      .setColor(color)
      .setTimestamp();
  },

  createProfileEmbed(userStats, avatarUrl = null) {
    const classData = classes[userStats.class];
    const className = classData ? classData.name : userStats.class;
    
    const requiredExp = Math.floor(100 * Math.pow(userStats.level || 1, 1.6));
    const xpPercent = (((userStats.exp || 0) / requiredExp) * 100).toFixed(2);

    const currentAreaId = userStats.current_area || 1;
    const currentAreaInfo = areas.find(a => a.id === currentAreaId) || areas[0];

    const rebirthCount = userStats.rebirth_count || 0;
    const isSlothUser = (userStats.id === '379604922716389408');
    const displayClass = isSlothUser ? 'WARGA DESA 🧑‍🌾 (TANPA CLASS)' : className;
    const levelStr = isSlothUser ? '1' : (userStats.level || 1).toLocaleString();
    const xpStr = isSlothUser ? '0/100' : `${(userStats.exp || 0).toLocaleString()}/${requiredExp.toLocaleString()}`;
    const areaStr = isSlothUser ? 'World 1 • Area 1' : `${currentAreaInfo.name} (Area ${currentAreaId}/100)`;
    const ppStr = isSlothUser ? '0 PP' : `🌀 ${(userStats.prestige_points || 0).toLocaleString()} PP`;
    const atkStr = isSlothUser ? '5' : (userStats.totalAttack ? userStats.totalAttack.toLocaleString() : '0');
    const defStr = isSlothUser ? '2' : (userStats.totalDefense || 0).toLocaleString();
    const hpStr = isSlothUser ? '50/50' : `${(userStats.hp || 0).toLocaleString()}/${(userStats.effectiveMaxHp || 100).toLocaleString()}`;
    const wpnStr = isSlothUser ? 'Ranting Kayu' : userStats.weaponName;
    const armStr = isSlothUser ? 'Baju Lumat' : userStats.armorName;
    const goldStr = isSlothUser ? '10' : (userStats.gold || 0).toLocaleString();
    const gemStr = isSlothUser ? '0' : (userStats.gems || 0).toLocaleString();
    const coinStr = isSlothUser ? '0' : (userStats.crimson_coin || 0).toLocaleString();

    const embed = new EmbedBuilder()
      .setTitle(`${userStats.username} — profile`)
      .setColor(config.colors.secret || 0xff007f)
      .setDescription(`**${displayClass}** ${!isSlothUser && rebirthCount > 0 ? `| ⭐ **Rebirth ${rebirthCount}**` : ''}`)
      .addFields(
        {
          name: 'PROGRESS',
          value: `**Level:** ${levelStr}\n**XP:** ${xpStr}\n**Area:** ${areaStr}\n**Prestige:** ${ppStr}`,
          inline: false
        },
        {
          name: 'STATS',
          value: `⚔️ **AT:** ${atkStr}\n🛡️ **DEF:** ${defStr}\n❤️ **LIFE:** ${hpStr}`,
          inline: false
        },
        {
          name: 'EQUIPMENT',
          value: `🗡️ **Weapon:** ${wpnStr}\n🛡️ **Armor:** ${armStr}`,
          inline: true
        },
        {
          name: 'MONEY',
          value: `🪙 **Coins:** ${goldStr}\n💎 **Gems:** ${gemStr}\n🪙 **Crimson Coin:** ${coinStr}`,
          inline: true
        }
      );

    if (avatarUrl) {
      embed.setThumbnail(avatarUrl);
    }

    return embed;
  }
};
