require('dotenv').config();
const { Client, GatewayIntentBits, Collection, REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
const dbHandler = require('./database/db');

// Global Safety Error Handlers to prevent bot process from terminating
process.on('unhandledRejection', (reason, promise) => {
  console.error('⚠️ [PROCESS] Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err, origin) => {
  console.error('⚠️ [PROCESS] Uncaught Exception:', err);
});

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

client.commands = new Collection();
const commandsArray = [];

const commandsPath = path.join(__dirname, 'commands');
if (fs.existsSync(commandsPath)) {
  const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
  for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);
    if (command && command.data) {
      client.commands.set(command.data.name, command);
      commandsArray.push(command.data.toJSON());
    }
  }
}

const eventsPath = path.join(__dirname, 'events');
if (fs.existsSync(eventsPath)) {
  const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));
  for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event = require(filePath);
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
    } else {
      client.on(event.name, (...args) => event.execute(...args, client));
    }
  }
}

const token = (process.env.DISCORD_TOKEN || '').trim();
const clientId = (process.env.CLIENT_ID || '').trim();

const onReady = async () => {
  console.log('==========================================');
  console.log(`🤖 Bot Discord Berhasil Login sebagai: ${client.user.tag}`);
  console.log('==========================================');

  // Inisialisasi Worker Season Otomatis 14-Hari Realtime (Tanpa Admin)
  const { initAutomatedSeasonWorker } = require('./utils/seasonCron');
  initAutomatedSeasonWorker();

  if (token && clientId) {
    const rest = new REST({ version: '10' }).setToken(token);
    try {
      console.log('🔄 Meng-pendaftaran Slash Commands v3 ke Discord API...');
      await rest.put(
        Routes.applicationCommands(clientId),
        { body: commandsArray }
      );
      console.log(`✅ Berhasil mendaftarkan ${commandsArray.length} Slash Commands secara Global!`);
    } catch (error) {
      console.error('❌ Terjadi kesalahan saat registrasi Slash Commands:', error);
    }
  }
};

client.once('ready', onReady);
client.once('clientReady', onReady);

client.login(token);
