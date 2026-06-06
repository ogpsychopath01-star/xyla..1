require('dotenv').config();
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const { readdirSync } = require('fs');
const path = require('path');
const logger = require('./utils/logger');
const db = require('./database');
const { loadCommands } = require('./handlers/commandHandler');
const { loadEvents } = require('./handlers/eventHandler');
const playdl = require('play-dl');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildEmojisAndStickers,
    GatewayIntentBits.GuildInvites,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [
    Partials.Channel,
    Partials.Message,
    Partials.Reaction,
    Partials.GuildMember,
    Partials.User,
  ],
});

// Collections
client.commands = new Collection();
client.cooldowns = new Collection();
client.music = new Collection(); // guildId -> queue
client.aiChats = new Collection(); // channelId -> history
client.giveaways = new Collection();
client.polls = new Collection();
client.tickets = new Collection();
client.reminders = new Collection();
client.snipes = new Collection();
client.editSnipes = new Collection();

// Database
client.db = db;
client.logger = logger;
client.config = {
  ownerId: process.env.OWNER_ID || '1391063304419545128',
  prefix: process.env.PREFIX || '!',
  support: process.env.SUPPORT_SERVER || 'https://discord.gg/support',
  color: 0x5865F2,
  errorColor: 0xED4245,
  successColor: 0x57F287,
  warnColor: 0xFEE75C,
};

// Load play-dl authorization for better streaming
(async () => {
  try {
    if (process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET) {
      await playdl.setToken({
        spotify: {
          client_id: process.env.SPOTIFY_CLIENT_ID,
          client_secret: process.env.SPOTIFY_CLIENT_SECRET,
          refresh_token: '',
          market: 'US',
        },
      });
    }
  } catch (e) {
    logger.warn('Spotify token not set — Spotify support disabled');
  }

  // Load handlers
  await loadCommands(client);
  await loadEvents(client);

  // Login
  client.login(process.env.BOT_TOKEN).catch(err => {
    logger.error('Failed to login:', err.message);
    process.exit(1);
  });
})();

// Global error handling
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection:', reason);
});
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
});

module.exports = client;
