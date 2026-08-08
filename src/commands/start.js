const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const dbHandler = require('../database/db');
const classes = require('../data/classes');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('start')
    .setDescription('📜 Pendaftaran & Kebangkitan Class di Patung Dewa ???!?!?! (RPG Kingdom 3.0).'),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const username = interaction.user ? interaction.user.username : (interaction.author ? interaction.author.username : 'Hero');
    const existingUser = dbHandler.getUser(userId);

    // If user is already registered and has awakened a class
    if (existingUser && existingUser.class !== 'novice') {
      const classInfo = classes[existingUser.class] || classes.novice;
      const replyObj = {
        content: `❌ Anda telah terdaftar dan membangkitkan Class **${classInfo.name}** (Level ${existingUser.level})! Gunakan \`/profile\` atau \`sir profile\` untuk melihat kartu profil Anda!`,
        ephemeral: true
      };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    // Function to perform random class roll at Statue of Deity ???!?!?!
    const rollStatueClass = () => {
      // Special Sloth user gets Sloth Catalyst entity
      if (userId === '379604922716389408') {
        return classes.ryoshu_sloth;
      }

      // Nostra gets guaranteed Mythic Dragon Knight!
      if (userId === '537185634742304768' || userId === '1252372475363328011') {
        return classes.dragon_knight;
      }

      // Lamy gets guaranteed Unique 1/1 Pahlawan Sejati!
      if (userId === '662864068750606346' || username.toLowerCase().includes('lamy') || username.toLowerCase().includes('lenna')) {
        return classes.hero_chosen;
      }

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
          return classes[p.classKey] || classes.swordmaster;
        }
        rand -= p.weight;
      }
      return classes.swordmaster;
    };

    // If prefix command or immediate touch triggered
    if (interaction.isPrefixCommand && interaction.customSubcommand === 'touch') {
      const chosenClass = rollStatueClass();

      // Create or update user in database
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

      return interaction.reply ? interaction.reply({ embeds: [awakenEmbed] }) : interaction.channel.send({ embeds: [awakenEmbed] });
    }

    // Default: Initial Registration Story
    dbHandler.createUser(userId, username, 'novice');

    const touchBtn = new ButtonBuilder()
      .setCustomId(`touch_sloth_statue_${userId}`)
      .setLabel('🖐️ SENTUH PATUNG DEWA ???!?!?!')
      .setStyle(ButtonStyle.Danger);

    const row = new ActionRowBuilder().addComponents(touchBtn);

    const storyEmbed = new EmbedBuilder()
      .setTitle('🏰 DRAMA KERAJAAN — KEBANGKITAN DI KUIL ANCIENT')
      .setColor(config.colors.primary || 0x38bdf8)
      .setDescription(
        `Di tengah reruntuhan kuil kuno Kerajaan, Anda terbangun sebagai seorang **Petualang Pemula 🎒** tanpa kenangan masa lalu.\n\n` +
        `Di hadapan Anda, berdiri tegak sebuah Monolit Kuno raksasa bertuliskan ukiran emas:\n` +
        `🗿 **PATUNG DEWA ???!?!?! — SANG ARSITEK SIKLUS**\n\n` +
        `Patung tersebut memancarkan aura gaib misterius yang menggetarkan jiwa. Sebuah bisikan terdengar di telinga Anda:\n` +
        `_"Ulurkan tanganmu... Sentuhlah monolit takdir dan biarkan Dewa ???!?!?! membangkitkan Class Sejati untuk jiwamu!"_\n\n` +
        `📌 **PETUNJUK:**\nTekan tombol **[🖐️ SENTUH PATUNG DEWA ???!?!?!]** di bawah (atau ketik \`sir start touch\`) untuk mengacak Class Anda!\n` +
        `👑 _(Tersedia 1 Slot Class Unik Tunggal **Pahlawan Sejati 1/1** di server ini!)_`
      )
      .setFooter({ text: 'RPG Kingdom 3.0 — Statue of Deity ???!?!?!' });

    return interaction.reply ? interaction.reply({ embeds: [storyEmbed], components: [row] }) : interaction.channel.send({ embeds: [storyEmbed], components: [row] });
  }
};
