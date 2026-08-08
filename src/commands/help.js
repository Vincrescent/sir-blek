const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('📜 Buku Panduan Rinci & Interactive Menu RPG Kingdom 3.0')
    .addStringOption(opt => opt.setName('kategori').setDescription('Pilih kategori panduan').setRequired(false)
      .addChoices(
        { name: '🆕 1. Mulai Main (Newbie Guide)', value: 'start' },
        { name: '⚔️ 2. Combat System (Hunt, Boss, Stagger, Bleed, Elemen)', value: 'combat' },
        { name: '🎒 3. Inventory & Ekonomi (Sell, Turnin, Shop, Craft, Repair)', value: 'economy' },
        { name: '🎴 4. Gacha & Fusion (E.G.O Cards & Shards)', value: 'gacha' },
        { name: '🏯 5. Guild & Adventurer Rank (F ➔ S Promotion)', value: 'guild' },
        { name: '📜 6. Quest & Bounty (Misi & Buronan)', value: 'quest' },
        { name: '👤 7. Profile & Season Reset (14-Hari Realtime)', value: 'profile' },
        { name: '❓ 8. FAQ Singkat Pemain Baru', value: 'faq' }
      )
    ),

  async execute(interaction) {
    const isSlothUser = interaction.user && (interaction.user.id === '379604922716389408' || interaction.user.username === 'sloth.lol');

    let selectedCategory = 'main';

    if (interaction.options && typeof interaction.options.getString === 'function') {
      selectedCategory = interaction.options.getString('kategori') || 'main';
    } else if (interaction.customSubcommand) {
      const sub = interaction.customSubcommand.toLowerCase();
      const aliasMap = {
        '1': 'start',
        'start': 'start',
        'mulai': 'start',
        '2': 'combat',
        'combat': 'combat',
        'hunt': 'combat',
        'boss': 'combat',
        '3': 'economy',
        'economy': 'economy',
        'sell': 'economy',
        'shop': 'economy',
        '4': 'gacha',
        'gacha': 'gacha',
        '5': 'guild',
        'guild': 'guild',
        'rank': 'guild',
        '6': 'quest',
        'quest': 'quest',
        'bounty': 'quest',
        '7': 'profile',
        'profile': 'profile',
        'season': 'profile',
        '8': 'faq',
        'faq': 'faq'
      };
      selectedCategory = aliasMap[sub] || 'main';
    }

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('help_category_select')
      .setPlaceholder('📌 Pilih Kategori Panduan yang Ingin Dibaca...')
      .addOptions([
        { label: '🆕 1. Mulai Main (Newbie Guide)', value: 'start', description: 'Panduan awal untuk pemain yang baru mendaftar' },
        { label: '⚔️ 2. Combat System', value: 'combat', description: 'Panduan Hunt, Boss, Stagger, Bleed, & Elemen' },
        { label: '🎒 3. Inventory & Ekonomi', value: 'economy', description: 'Panduan Sell, Turnin, Shop, Craft, & Repair' },
        { label: '🎴 4. Gacha & Fusion', value: 'gacha', description: 'Panduan E.G.O Cards, Shard Shop, & Pity' },
        { label: '🏯 5. Guild & Rank', value: 'guild', description: 'Panduan Persekutuan Guild & Adventurer Rank F-S' },
        { label: '📜 6. Quest & Bounty', value: 'quest', description: 'Panduan Misi Harian & Kontrak Buronan' },
        { label: '👤 7. Profile & Season', value: 'profile', description: 'Panduan Kartu Profil & Reset Season 14-Hari' },
        { label: '❓ 8. FAQ Singkat', value: 'faq', description: 'Jawaban atas 5 pertanyaan paling sering ditanyakan' }
      ]);

    const row = new ActionRowBuilder().addComponents(selectMenu);

    // Render category embeds
    const embeds = {
      main: new EmbedBuilder()
        .setTitle(isSlothUser ? '🌾 DISGUISE HELPMENU — CATATAN WARGA DESA' : '📜 BUKU PANDUAN UTAMA — RPG KINGDOM 3.0')
        .setColor(config.colors.primary || 0x38bdf8)
        .setDescription(
          `Selamat datang di **RPG Kingdom 3.0: Era Zero Point Genesis**!\n` +
          (isSlothUser
            ? `_"Aku hanyalah warga desa biasa yang mencatat seluruh perintah Kerajaan di dalam gulungan lusuh ini... Demi menjaga keselamatan Lamy dari balik bayangan."_\n\n`
            : `Gunakan menu drop-down di bawah ini untuk memilih panduan terperinci!\n\n`) +
          `🆕 **SAYA PEMAIN BARU, MULAI DARI MANA?**\n` +
          `1. Ketik \`/start\` atau \`sir start\` dan sentuh Monolit Patung Dewa ???!?!?!.\n` +
          `2. Ketik \`/hunt\` untuk berburu monster pertama kali.\n` +
          `3. Ketik \`/turnin\` untuk menjual hasil buruan menjadi Gold & Guild EXP!\n` +
          `4. Ketik \`/rank\` untuk dipromosikan dari Rank F ➔ Rank S!`
        ),

      start: new EmbedBuilder()
        .setTitle('🆕 1. MULAI MAIN — NEWBIE ONBOARDING GUIDE')
        .setColor(config.colors.success || 0x22c55e)
        .setDescription(
          `📝 **/start (atau sir start)**\n` +
          `• **Fungsi:** Mendaftar & membangkitkan Class di Patung Dewa ???!?!?!.\n` +
          `• **Hasil:** Class Random + 🪙 100 Gold + 💎 10 Gems.\n\n` +
          `👑 **Daftar Kelangkaan Class:**\n` +
          `• 🐉 **Ksatria Naga** [\`MYTHIC\` — Rate 3%]\n` +
          `• 🏹 **Pemanah Jitu** [\`LEGENDARY\` — Rate 7%]\n` +
          `• 🗡️ **Pemburu Bayangan** [\`EPIC\` — Rate 20%]\n` +
          `• 🛡️ **Pelindung Suci** [\`EPIC\` — Rate 20%]\n` +
          `• ⚔️ **Ksatria Pedang** [\`RARE\` — Rate 24%]\n` +
          `• 🔮 **Penyihir Agung** [\`RARE\` — Rate 24%]\n` +
          `• 👑 **PAHLAWAN SEJATI** [\`UNIQUE 1/1\` — Hanya 1 Orang di Server!]`
        ),

      combat: new EmbedBuilder()
        .setTitle('⚔️ 2. COMBAT SYSTEM — HUNT, BOSS, STAGGER & BLEED')
        .setColor(config.colors.warning || 0xf59e0b)
        .setDescription(
          `⚔️ **/hunt** — Cooldown: 30s | Syarat: ⚡ 5 Stamina | Hasil: EXP, Gold, Gems, & Monster Drops.\n` +
          `👑 **/boss** — Cooldown: 5m | Syarat: Adventurer Rank | Hasil: Auto Push Area 1-100 & World Boss Exclusive Loot.\n` +
          `👥 **/party** — Cooldown: 10s | Syarat: Party Co-op | Hasil: Real-time Co-op World Boss Battle.\n\n` +
          `🌀 **STAGGER GAUGE:**\nSetiap serangan mengisi Stagger Gauge musuh. Saat hancur (*Stagger Broken*), musuh menderita **+50% Extra Damage**!\n\n` +
          `🩸 **BLEED STACKS:**\nStack pendarahan yang menumpuk di musuh dan dapat diledakkan oleh Pemburu Bayangan untuk **Crimson Bleed Burst**!`
        ),

      economy: new EmbedBuilder()
        .setTitle('🎒 3. INVENTORY & EKONOMI — SELL, TURNIN, SHOP, CRAFT, REPAIR')
        .setColor(config.colors.secondary || 0xa855f7)
        .setDescription(
          `🎒 **/inventory** — Cek isi tas & kapasitas slot (Maks 20 Slot).\n` +
          `🪙 **/sell** & **/sellall [rarity]** — Menjual material drop ke Guild Counter.\n` +
          `📋 **/turnin** — Menyerahkan material pesanan Guild (Bonus +50% Gold & Extra Guild EXP!).\n` +
          `🛒 **/shop** — Membeli Potion, Ransum Petualang, Whetstone, & Gear Starter.\n` +
          `🔨 **/craft** — Menempa material buruan jadi Pedang Api, Perisai Es, & Elixir Suci.\n` +
          `🛠️ **/repair** — Biaya 100 Gold untuk memperbaiki ketahanan zirah & senjata.`
        ),

      gacha: new EmbedBuilder()
        .setTitle('🎴 4. GACHA & FUSION — E.G.O CARDS & SHARDS')
        .setColor(config.colors.secret || 0xff007f)
        .setDescription(
          `🎴 **/gacha** — Cooldown: 10s | Biaya: 🪙 500 Gold / 🪙 10 Crimson Coins.\n` +
          `• Soft Pity: Pull ke-60 (Peluang E.G.O ALEPH naik drastis).\n` +
          `• Hard Pity: Pull ke-90 (Jaminan 100% E.G.O ALEPH Puncak!).\n` +
          `🔮 **/fusion** — Menggabungkan 3 Relic E.G.O Duplicate menjadi Relic ALEPH.\n` +
          `💎 **Shard Shop:** 150 Shards Duplicate dapat ditukar dengan 1 E.G.O ALEPH!`
        ),

      guild: new EmbedBuilder()
        .setTitle('🏯 5. GUILD & ADVENTURER RANK — PROMOSI F ➔ S')
        .setColor(config.colors.primary || 0x38bdf8)
        .setDescription(
          `🛡️ **/rank** — Cek status & promosi Adventurer Rank (F ➔ E ➔ D ➔ C ➔ B ➔ A ➔ S).\n` +
          `• Syarat Promosi: Terkumpul dari Guild EXP (lewat \`/turnin\`) & Misi Selesai.\n` +
          `• Batas Akses Area: Rank F (Area 20), Rank E (Area 30), Rank D (Area 44), Rank C (Area 59), Rank B (Area 74), Rank A (Area 89), Rank S (Area 100!).\n\n` +
          `🏯 **/guild** — Persekutuan Guild Raid & Bank Donasi Gold.`
        ),

      quest: new EmbedBuilder()
        .setTitle('📜 6. QUEST & BOUNTY — MISI HARIAN & BURONAN')
        .setColor(config.colors.warning || 0xf59e0b)
        .setDescription(
          `🎯 **/bounty** — Reset Harian 24 Jam. Kontrak perburuan monster berhadiah Crimson Coins.\n` +
          `📋 **/quest** — Papan Misi Harian Kerajaan berhadiah 🪙 Gold & 💎 Gems.\n` +
          `🎁 **/daily** — Klaim absensi harian (+500 Gold, +20 Gems, & Ransum Petualang).`
        ),

      profile: new EmbedBuilder()
        .setTitle('👤 7. PROFILE & SEASON RESET — 14 HARI REALTIME')
        .setColor(config.colors.secret || 0x991b1b)
        .setDescription(
          `👤 **/profile** — Menampilkan kartu profil visual Royal Guild Scroll.\n` +
          `🌀 **/season** — Info Season Aktif & Countdown Reset 14-Hari Realtime.\n` +
          `⭐ **/rebirth** — Hardcore Rebirth Reset Stat untuk memperoleh Talent Points permanen.`
        ),

      faq: new EmbedBuilder()
        .setTitle('❓ 8. FAQ SINGKAT — JAWABAN PERTANYAAN UMUM')
        .setColor(config.colors.primary || 0x38bdf8)
        .setDescription(
          `Q: **Kenapa Class saya beda sama teman saya?**\n` +
          `A: Class didapat secara acak dari gacha Patung Dewa ???!?!?! saat mengetik \`/start\`.\n\n` +
          `Q: **Energy/Stamina saya habis, gimana cara mengisinya?**\n` +
          `A: Beli **Ransum Petualang 🍞** di \`/shop\` (🪙 30 Gold) atau tunggu klaim \`/daily\`!\n\n` +
          `Q: **Kapan Season Reset terjadi?**\n` +
          `A: Season Reset berjalan otomatis setiap **14 Hari Realtime (336 Jam)** tanpa perlu campur tangan admin.`
        )
    };

    const targetEmbed = embeds[selectedCategory] || embeds.main;

    return interaction.reply
      ? interaction.reply({ embeds: [targetEmbed], components: [row] })
      : interaction.channel.send({ embeds: [targetEmbed], components: [row] });
  }
};
