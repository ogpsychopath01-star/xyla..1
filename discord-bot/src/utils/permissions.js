const { PermissionFlagsBits } = require('discord.js');

module.exports = {
  hasPermission: (member, ...perms) => perms.every(p => member.permissions.has(p)),
  isOwner: (client, userId) => userId === client.config.ownerId,
  isPremium: (db, userId) => {
    const row = db.prepare('SELECT 1 FROM premium_users WHERE user_id = ?').get(userId);
    return !!row;
  },
  isWhitelisted: (db, guildId, userId) => {
    const row = db.prepare('SELECT 1 FROM whitelist WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
    return !!row;
  },
  isBypassed: (db, guildId, userId) => {
    const row = db.prepare('SELECT 1 FROM bypass WHERE guild_id = ? AND (user_id = ? OR user_id = \'*\')').get(guildId, userId);
    return !!row;
  },
  isBlacklisted: (db, userId) => {
    const row = db.prepare('SELECT 1 FROM blacklist WHERE user_id = ?').get(userId);
    return !!row;
  },
  checkCooldown: (client, commandName, userId, seconds) => {
    if (!client.cooldowns.has(commandName)) client.cooldowns.set(commandName, new Map());
    const now = Date.now();
    const timestamps = client.cooldowns.get(commandName);
    const cooldownAmount = seconds * 1000;
    if (timestamps.has(userId)) {
      const expirationTime = timestamps.get(userId) + cooldownAmount;
      if (now < expirationTime) {
        return Math.round((expirationTime - now) / 1000);
      }
    }
    timestamps.set(userId, now);
    setTimeout(() => timestamps.delete(userId), cooldownAmount);
    return 0;
  },
};
