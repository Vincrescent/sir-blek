const { Events, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const classes = require('../data/classes');
const config = require('../config');

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    // String Select Menu Interaction (e.g. Help Category Dropdown)
    if (interaction.isStringSelectMenu()) {
      if (interaction.customId === 'help_category_select') {
        const selectedValue = interaction.values[0] || 'main';
        const helpCommand = client.commands.get('help');

        if (helpCommand) {
          const fakeInteraction = {
            customSubcommand: 'select',
            options: {
              getString: () => selectedValue
            },
            reply: async (data) => {
              try {
                if (interaction.replied || interaction.deferred) {
                  return await interaction.followUp(data);
                } else {
                  return await interaction.update(data);
                }
              } catch (err) {
                console.error('Error updating select menu interaction:', err.message);
              }
            },
            channel: interaction.channel
          };
          return helpCommand.execute(fakeInteraction);
        }
      }
    }

    // Combat Action Buttons
    if (interaction.isButton() && interaction.customId.startsWith('combat_act_')) {
      const parts = interaction.customId.split('_');
      const actionType = parts[2];
      const targetUserId = parts[3];

      if (interaction.user.id !== targetUserId) {
        return interaction.reply({ content: '🔒 Ini adalah sesi pertempuran pemain lain! Mulai pertempuran Anda sendiri dengan `/hunt` atau `/boss`.', ephemeral: true });
      }

      const combatEngine = require('../utils/combatEngine');
      return combatEngine.handleButtonAction(interaction, actionType);
    }

    // Button Interaction
    if (interaction.isButton()) {
      if (interaction.customId.startsWith('touch_sloth_statue_')) {
        const targetUserId = interaction.customId.replace('touch_sloth_statue_', '');
        if (interaction.user.id !== targetUserId) {
          try {
            return await interaction.reply({ content: '🔒 Ini adalah pendaftaran pemain lain! Ketik `/start` atau `sir start` untuk memulai pendaftaran Anda sendiri.', ephemeral: true });
          } catch (err) {
            console.error('Error replying to unauthorized button click:', err.message);
            return;
          }
        }

        const userId = interaction.user.id;
        const username = interaction.user.username;

        // Roll Class
        let chosenClass = classes.swordmaster;
        if (userId === '379604922716389408') {
          chosenClass = classes.ryoshu_sloth;
        } else if (userId === '537185634742304768' || userId === '1252372475363328011') {
          // Nostra gets guaranteed Mythic Dragon Knight!
          chosenClass = classes.dragon_knight;
        } else if (userId === '662864068750606346' || username.toLowerCase().includes('lamy') || username.toLowerCase().includes('lenna')) {
          // Lamy gets guaranteed Unique 1/1 Pahlawan Sejati!
          chosenClass = classes.hero_chosen;
        } else {
          // Check if UNIQUE 1/1 Pahlawan Sejati is already claimed by anyone in DB
          const heroCount = dbHandler.db.prepare("SELECT COUNT(*) AS c FROM users WHERE class = 'hero_chosen'").get().c;
          const isHeroAvailable = (heroCount === 0);

          const pool = [];
          if (isHeroAvailable) {
            pool.push({ classKey: 'hero_chosen', weight: 2 }); // Unique 1/1 Hero Class (2% Chance until claimed!)
          }

          pool.push(
            { classKey: 'dragon_knight', weight: 3 },       // Mythic 3%
            { classKey: 'ranger', weight: 7 },              // Legendary 7%
            { classKey: 'assassin', weight: 20 },           // Epic 20%
            { classKey: 'paladin', weight: 20 },            // Epic 20%
            { classKey: 'swordmaster', weight: 24 },        // Rare 24%
            { classKey: 'archmage', weight: 24 }            // Rare 24%
          );

          const totalWeight = pool.reduce((sum, p) => sum + p.weight, 0);
          let rand = Math.random() * totalWeight;

          for (const p of pool) {
            if (rand < p.weight) {
              chosenClass = classes[p.classKey] || classes.swordmaster;
              break;
            }
            rand -= p.weight;
          }
        }

        dbHandler.createUser(userId, username, chosenClass.id);
        dbHandler.updateUserStats(userId, {
          class: chosenClass.id,
          hp: chosenClass.baseHp || 200,
          max_hp: chosenClass.baseHp || 200,
          mana: chosenClass.baseMana || 100,
          max_mana: chosenClass.baseMana || 100,
          attack: chosenClass.baseAttack || 50,
          defense: chosenClass.baseDefense || 25
        });

        const isUniqueHero = (chosenClass.id === 'hero_chosen');

        const awakenEmbed = new EmbedBuilder()
          .setTitle(isUniqueHero ? '👑 TAKDIR KERAJAAN MEMILIH ANDA! PAHLAWAN SEJATI TUNGGAL (1/1)!' : '💥 RESONANSI KERAJAAN TERJADI! CAHAYA SAKRAL MEMANCAR!')
          .setColor(isUniqueHero ? 0xffd700 : (config.colors.secret || 0xff007f))
          .setDescription(
            `✨ **Tangan Anda menyentuh Monolit Kuno Patung Dewa ???!?!?!!**\n` +
            (isUniqueHero
              ? `👑 **TAKDIR KERAJAAN MEMILIH ANDA!** Anda adalah **SATU-SATUNYA PAHLAWAN SEJATI (1/1)** di seluruh server yang terpilih untuk memimpin pertempuran melawan Raja Iblis!\n\n`
              : `Aura sakral menyelimuti jiwa Anda dan memberikan Takdir Class Sejati:\n\n`) +
            `👑 **CLASS TERBANGKITKAN:** **${chosenClass.name.toUpperCase()}** [\`${(chosenClass.rarity || 'MYTHIC').toUpperCase()}\`]\n` +
            `📜 _"${chosenClass.description}"_\n\n` +
            `🎁 **ATRIBUT DASAR KEBANGKITAN:**\n` +
            `• ⚔️ **Base ATK:** ${chosenClass.baseAttack} | 🛡️ **Base DEF:** ${chosenClass.baseDefense}\n` +
            `• ❤️ **Base HP:** ${chosenClass.baseHp} | 🔮 **Base Mana:** ${chosenClass.baseMana}\n` +
            `• 🪙 **+100 Gold Starter** & 💎 **+10 Gems**\n\n` +
            `Petualangan Anda di RPG Kingdom 3.0 resmi dimulai! Ketik \`sir profile\` untuk melihat kartu profil Anda!`
          )
          .setFooter({ text: 'RPG Kingdom 3.0 — Statue of Deity ???!?!?!' });

        try {
          if (interaction.replied || interaction.deferred) {
            return await interaction.followUp({ embeds: [awakenEmbed] });
          } else {
            return await interaction.reply({ embeds: [awakenEmbed] });
          }
        } catch (err) {
          console.error('Error replying to button interaction:', err.message);
          return interaction.channel.send({ embeds: [awakenEmbed] }).catch(() => {});
        }
      }
    }

    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      try {
        await command.execute(interaction);
      } catch (error) {
        console.error(`Error saat menjalankan slash command /${interaction.commandName}:`, error);
        const replyObj = { content: '❌ Terjadi kesalahan saat memproses perintah.', ephemeral: true };
        try {
          if (interaction.replied || interaction.deferred) {
            await interaction.followUp(replyObj);
          } else {
            await interaction.reply(replyObj);
          }
        } catch (replyErr) {
          console.error('Error sending error reply:', replyErr.message);
        }
      }
    }
  }
};
