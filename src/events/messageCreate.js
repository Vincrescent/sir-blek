const { Events } = require('discord.js');

module.exports = {
  name: Events.MessageCreate,
  async execute(message, client) {
    if (message.author.bot) return;

    const content = message.content.trim();
    const prefix = 'sir ';
    const altPrefix = 'sir';

    if (!content.toLowerCase().startsWith(prefix) && content.toLowerCase() !== altPrefix) {
      return;
    }

    console.log(`📥 [CHAT CMD] "${content}" dari ${message.author.username} (${message.author.id}) di #${message.channel.name || 'DM'}`);

    let args = content.slice(prefix.length).trim().split(/ +/);
    let commandName = args.shift()?.toLowerCase();

    if (!commandName || content.toLowerCase() === altPrefix) {
      commandName = 'help';
    }

    // Map Singkatan / Alias Perintah RPG Kingdom 3.0
    const aliasMap = {
      p: 'profile',
      prof: 'profile',
      status: 'profile',
      s: 'season',
      b: 'bounty',
      f: 'fusion',
      g: 'gacha',
      i: 'inventory',
      inv: 'inventory',
      tas: 'inventory',
      e: 'equip',
      eq: 'equip',
      eb: 'equip',
      h: 'help',
      b: 'boss',
      d: 'daily',
      q: 'quest',
      l: 'leaderboard',
      lb: 'leaderboard',
      r: 'rebirth',
      t: 'talent',
      jual: 'sell',
      sellall: 'sell',
      rnk: 'rank',
      tempa: 'craft'
    };

    const targetCmd = aliasMap[commandName] || commandName;
    const command = client.commands.get(targetCmd);
    if (!command) return;

    const fakeInteraction = {
      commandName: targetCmd,
      rawCommandName: commandName,
      user: message.author,
      guild: message.guild,
      channel: message.channel,
      channelId: message.channel.id,
      mentions: message.mentions,
      isChatInputCommand: () => false,
      reply: async (options) => {
        const cleanOpts = typeof options === 'string' ? { content: options } : { ...options };
        delete cleanOpts.ephemeral;
        delete cleanOpts.flags;
        delete cleanOpts.fetchReply;
        return message.reply(cleanOpts).catch(err => message.channel.send(cleanOpts));
      }
    };

    fakeInteraction.isPrefixCommand = true;
    fakeInteraction.customSubcommand = (args[0] || '').toLowerCase();
    fakeInteraction.customQuery = args.slice(1).join(' ');

    try {
      await command.execute(fakeInteraction);
    } catch (error) {
      console.error(`Error saat menjalankan prefix command 'sir ${commandName}':`, error);
      message.reply('❌ Terjadi kesalahan saat menjalankan perintah tersebut.').catch(() => {});
    }
  }
};
