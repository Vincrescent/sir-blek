const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const areas = require('../data/areas');
const drops = require('../data/drops');
const classes = require('../data/classes');
const config = require('../config');

// In-Memory Party State Engine
const activeParties = new Map(); // key: partyId, value: { partyId, leaderId, members: [{ userId, username, classId }] }

module.exports = {
  data: new SlashCommandBuilder()
    .setName('party')
    .setDescription('👥 Sistem Co-op Party Real-time Melawan World Boss (RPG Kingdom 3.0).')
    .addSubcommand(sub => sub.setName('create').setDescription('Buat party co-op baru'))
    .addSubcommand(sub => sub.setName('invite').setDescription('Undang pemain lain ke party').addUserOption(opt => opt.setName('user').setDescription('Pemain yang diundang').setRequired(true)))
    .addSubcommand(sub => sub.setName('join').setDescription('Gabung ke party via ID').addStringOption(opt => opt.setName('id').setDescription('Party ID').setRequired(true)))
    .addSubcommand(sub => sub.setName('leave').setDescription('Keluar dari party saat ini'))
    .addSubcommand(sub => sub.setName('status').setDescription('Lihat status & anggota party saat ini'))
    .addSubcommand(sub => sub.setName('boss').setDescription('Mulai battle co-op party melawan World Boss').addIntegerOption(opt => opt.setName('world').setDescription('Nomor World (1 - 10)').setRequired(true))),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const username = interaction.user ? interaction.user.username : (interaction.author ? interaction.author.username : 'Hero');
    const userStats = dbHandler.getUserStatsWithEquipment(userId);

    if (!userStats) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    let subcommand = 'status';
    if (interaction.options && typeof interaction.options.getSubcommand === 'function') {
      subcommand = interaction.options.getSubcommand();
    } else if (interaction.customSubcommand) {
      subcommand = interaction.customSubcommand.toLowerCase();
    }

    // Find current user's party
    let userParty = null;
    for (const [pId, pData] of activeParties.entries()) {
      if (pData.members.some(m => m.userId === userId)) {
        userParty = pData;
        break;
      }
    }

    // --- SUBCOMMAND: CREATE ---
    if (subcommand === 'create' || subcommand === 'buat') {
      if (userParty) {
        const replyObj = { content: `❌ Anda sudah berada di Party \`#${userParty.partyId}\`. Ketik \`/party leave\` atau \`sir party leave\` terlebih dahulu!`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      const partyId = `PT-${Math.floor(1000 + Math.random() * 9000)}`;
      const newParty = {
        partyId,
        leaderId: userId,
        members: [{ userId, username, classId: userStats.class }]
      };
      activeParties.set(partyId, newParty);

      const embed = new EmbedBuilder()
        .setTitle(`👥 PARTY CO-OP TERBENTUK — #${partyId}`)
        .setColor(config.colors.success || 0x22c55e)
        .setDescription(
          `🎉 **PARTY RESMI DIBUAT!**\n\n` +
          `👑 **Leader:** ${username}\n` +
          `👥 **Anggota (1/4):**\n• **${username}** (${userStats.class.toUpperCase()})\n\n` +
          `📌 **PETUNJUK:**\n` +
          `• Undang teman: \`/party invite @user\` atau \`sir party invite @user\`\n` +
          `• Mulai Co-op World Boss: \`/party boss world:<1-10>\` atau \`sir party boss 1\``
        )
        .setFooter({ text: 'RPG Kingdom 3.0 — Co-op Multiplayer Engine' });

      return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
    }

    // --- SUBCOMMAND: INVITE ---
    if (subcommand === 'invite' || subcommand === 'undang') {
      if (!userParty) {
        const replyObj = { content: '❌ Anda belum memiliki party! Buat party dengan `/party create` atau `sir party create` terlebih dahulu.', ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      if (userParty.leaderId !== userId) {
        const replyObj = { content: '❌ Hanya Pemimpin Party (Leader) yang dapat mengundang anggota baru!', ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      if (userParty.members.length >= 4) {
        const replyObj = { content: '❌ Party sudah penuh (Maksimal 4 Anggota)!', ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      let targetUser = null;
      if (interaction.options && typeof interaction.options.getUser === 'function') {
        targetUser = interaction.options.getUser('user');
      } else if (interaction.mentions && interaction.mentions.users && interaction.mentions.users.size > 0) {
        targetUser = interaction.mentions.users.first();
      } else if (interaction.customQuery) {
        const rawMention = interaction.customQuery.trim();
        const idMatch = rawMention.match(/<@!?(\d+)>/) || rawMention.match(/^(\d+)$/);
        if (idMatch) {
          const tId = idMatch[1];
          targetUser = interaction.client?.users?.cache?.get(tId) || (interaction.guild ? interaction.guild.members.cache.get(tId)?.user : null);
        } else if (interaction.guild) {
          const cleanName = rawMention.replace(/^@/, '').toLowerCase();
          const member = interaction.guild.members.cache.find(m =>
            m.user.username.toLowerCase() === cleanName ||
            m.displayName.toLowerCase() === cleanName ||
            m.user.globalName?.toLowerCase() === cleanName
          );
          if (member) targetUser = member.user;
        }
      }

      if (!targetUser) {
        const replyObj = { content: '❌ Tag/sebutkan pengguna yang ingin diundang (contoh: `sir party invite @Aura Farmer`)!', ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      const targetStats = dbHandler.getUser(targetUser.id);
      if (!targetStats) {
        const replyObj = { content: `❌ **${targetUser.username}** belum mendaftar di game! Minta dia ketik \`/start\` atau \`sir start\` terlebih dahulu.`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      // Check if already in party
      if (userParty.members.some(m => m.userId === targetUser.id)) {
        const replyObj = { content: `❌ **${targetUser.username}** sudah berada di dalam party ini!`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      // Add to party
      userParty.members.push({ userId: targetUser.id, username: targetUser.username, classId: targetStats.class });

      const embed = new EmbedBuilder()
        .setTitle(`🎉 PENGGUNA BERHASIL BERGABUNG — #${userParty.partyId}`)
        .setColor(config.colors.primary || 0x38bdf8)
        .setDescription(
          `👥 **${targetUser.username}** resmi bergabung ke dalam Party **#${userParty.partyId}**!\n\n` +
          `👥 **Total Anggota saat ini (${userParty.members.length}/4):**\n` +
          userParty.members.map(m => `• **${m.username}** (\`${m.classId.toUpperCase()}\`)`).join('\n')
        )
        .setFooter({ text: 'RPG Kingdom 3.0 — Co-op Multiplayer Engine' });

      return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
    }

    // --- SUBCOMMAND: JOIN ---
    if (subcommand === 'join' || subcommand === 'gabung') {
      let targetPartyId = null;
      if (interaction.options && typeof interaction.options.getString === 'function') {
        targetPartyId = interaction.options.getString('id');
      } else if (interaction.customQuery) {
        targetPartyId = interaction.customQuery.trim().replace(/^id:\s*/i, '');
      }

      if (!targetPartyId) {
        const replyObj = { content: '❌ Masukkan ID Party yang ingin dimasuki (contoh: `/party join id:PT-1234` atau `sir party join PT-1234`)!', ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      const targetParty = activeParties.get(targetPartyId.toUpperCase());
      if (!targetParty) {
        const replyObj = { content: `❌ Party ID \`${targetPartyId}\` tidak ditemukan atau sudah dibubarkan.`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      if (targetParty.members.length >= 4) {
        const replyObj = { content: `❌ Party \`#${targetPartyId}\` sudah penuh (Maksimal 4 Anggota)!`, ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      targetParty.members.push({ userId, username, classId: userStats.class });

      const embed = new EmbedBuilder()
        .setTitle(`🎉 BERHASIL BERGABUNG KE PARTY — #${targetParty.partyId}`)
        .setColor(config.colors.success || 0x22c55e)
        .setDescription(
          `👥 Anda resmi bergabung dengan Party milik **${targetParty.members[0].username}**!\n\n` +
          `👥 **Anggota Party (${targetParty.members.length}/4):**\n` +
          targetParty.members.map(m => `• **${m.username}** (\`${m.classId.toUpperCase()}\`)`).join('\n')
        )
        .setFooter({ text: 'RPG Kingdom 3.0 — Co-op Multiplayer Engine' });

      return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
    }

    // --- SUBCOMMAND: LEAVE ---
    if (subcommand === 'leave' || subcommand === 'keluar') {
      if (!userParty) {
        const replyObj = { content: '❌ Anda tidak sedang berada di dalam party manapun.', ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      userParty.members = userParty.members.filter(m => m.userId !== userId);
      if (userParty.members.length === 0 || userParty.leaderId === userId) {
        activeParties.delete(userParty.partyId);
      }

      const replyObj = { content: `🚪 Anda telah keluar dari Party \`#${userParty.partyId}\`.`, ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    // --- SUBCOMMAND: STATUS ---
    if (subcommand === 'status') {
      if (!userParty) {
        const embed = new EmbedBuilder()
          .setTitle('👥 STATUS PARTY CO-OP')
          .setColor(config.colors.common || 0x94a3b8)
          .setDescription(
            `Anda belum berada di dalam party manapun.\n\n` +
            `📌 **PETUNJUK:**\n` +
            `• Buat Party baru: \`/party create\` atau \`sir party create\`\n` +
            `• Gabung Party: \`/party join id:<PARTY_ID>\` atau \`sir party join <PARTY_ID>\``
          )
          .setFooter({ text: 'RPG Kingdom 3.0 — Co-op Multiplayer Engine' });
        return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
      }

      const embed = new EmbedBuilder()
        .setTitle(`👥 STATUS PARTY CO-OP — #${userParty.partyId}`)
        .setColor(config.colors.primary || 0x38bdf8)
        .setDescription(
          `👑 **Leader:** <@${userParty.leaderId}>\n` +
          `👥 **Anggota (${userParty.members.length}/4):**\n` +
          userParty.members.map((m, idx) => `${idx + 1}. **${m.username}** [\`${classes[m.classId]?.name || m.classId}\`]`).join('\n') + `\n\n` +
          `📌 **COMMANDS:**\n` +
          `• Mulai Co-op Boss: \`/party boss world:<1-10>\` atau \`sir party boss 1\` (Leader Only)`
        )
        .setFooter({ text: 'RPG Kingdom 3.0 — Co-op Multiplayer Engine' });

      return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
    }

    // --- SUBCOMMAND: BOSS (CO-OP WORLD BOSS BATTLE) ---
    if (subcommand === 'boss') {
      if (!userParty) {
        const replyObj = { content: '❌ Anda harus membuat party terlebih dahulu dengan `/party create` atau `sir party create`!', ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      if (userParty.leaderId !== userId) {
        const replyObj = { content: '❌ Hanya Pemimpin Party (Leader) yang dapat memulai pertempuran World Boss!', ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      let worldNum = 1;
      if (interaction.options && typeof interaction.options.getInteger === 'function') {
        worldNum = interaction.options.getInteger('world') || 1;
      } else if (interaction.customQuery) {
        const parsed = parseInt(interaction.customQuery.replace(/[^\d]/g, ''), 10);
        if (!isNaN(parsed) && parsed >= 1 && parsed <= 10) worldNum = parsed;
      }

      const milestoneAreaId = worldNum * 10;
      const targetArea = areas.find(a => a.id === milestoneAreaId);

      if (!targetArea || !targetArea.boss) {
        const replyObj = { content: '❌ World Boss tidak ditemukan.', ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }

      const boss = targetArea.boss;

      // Rank Gating Guardrail for ALL party members
      const rankAreaLimits = { F: 20, E: 30, D: 44, C: 59, B: 74, A: 89, S: 100 };
      for (const member of userParty.members) {
        const mStats = dbHandler.getUser(member.userId);
        const mRank = mStats.adventurer_rank || 'F';
        const mMaxUnlocked = rankAreaLimits[mRank] || 20;

        if (milestoneAreaId > mMaxUnlocked) {
          const replyObj = { content: `🔒 **ANGGOTA TERKUNCI!** ${member.username} (Rank ${mRank}) belum membuka World ${worldNum} (Area ${milestoneAreaId}). Butuh promosi \`/rank\`!`, ephemeral: true };
          return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
        }
      }

      // Calculate Total Co-op Damage & Shared Stagger/Bleed
      let totalPartyAtk = 0;
      const memberLogs = [];
      const lootWinners = [];

      for (const member of userParty.members) {
        const mStats = dbHandler.getUserStatsWithEquipment(member.userId);
        const atk = mStats.totalAttack || mStats.attack || 50;
        totalPartyAtk += atk;

        // Stamina deduction (-10 Stamina per party battle)
        const currentStam = mStats.stamina !== undefined ? mStats.stamina : 100;
        dbHandler.updateUserStats(member.userId, { stamina: Math.max(0, currentStam - 10) });

        // Calculate member reward based on contribution
        const baseExp = Math.floor((boss.expReward || 2000) / userParty.members.length);
        const baseGold = Math.floor((boss.goldReward || 1000) / userParty.members.length);
        dbHandler.addExpAndGold(member.userId, baseExp, baseGold, 5);

        // Independent World Boss Exclusive Drop Roll (25% Chance per member)
        if (boss.exclusiveDrop && Math.random() < 0.25) {
          dbHandler.addItemToInventory(member.userId, boss.exclusiveDrop.id, 1);
          lootWinners.push(`🎁 **${member.username}** memperoleh **${boss.exclusiveDrop.name}**!`);
        }

        memberLogs.push(`• **${member.username}** (\`${mStats.class.toUpperCase()}\`): ⚔️ **+${atk} ATK Contribution** ➔ 🪙 **+${baseGold} Gold** & ⭐ **+${baseExp} EXP**`);
      }

      const battleEmbed = new EmbedBuilder()
        .setTitle(`⚔️ PARTY CO-OP BATTLE — ${boss.name}`)
        .setColor(config.colors.secret || 0x991b1b)
        .setDescription(
          `💥 **WORLD BOSS HAS BEEN SLAIN BY THE PARTY!**\n\n` +
          `📜 **Lore World Boss:** _"${boss.lore}"_\n` +
          `🌀 **Shared Stagger Status:** Stagger Gauge Broken! All Party Members Damage +50%!\n` +
          `🩸 **Shared Bleed Burst:** Crimson Bleed Detonated!\n\n` +
          `👥 **KONTRIBUSI KELOMPOK CO-OP:**\n` +
          memberLogs.join('\n') + `\n\n` +
          `🎁 **EXCLUSIVE LOOT DISTRIBUTION:**\n` +
          (lootWinners.length > 0 ? lootWinners.join('\n') : '_Tidak ada item eksklusif yang jatuh kali ini._')
        )
        .setFooter({ text: 'RPG Kingdom 3.0 — Co-op Party Combat Engine' });

      return interaction.reply ? interaction.reply({ embeds: [battleEmbed] }) : interaction.channel.send({ embeds: [battleEmbed] });
    }
  }
};
