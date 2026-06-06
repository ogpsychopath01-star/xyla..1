module.exports = {
  name: 'guildCreate',
  async execute(client, guild) {
    client.db.prepare('INSERT OR IGNORE INTO guilds (guild_id) VALUES (?)').run(guild.id);
    client.logger.info(`Joined guild: ${guild.name} (${guild.id}) — ${guild.memberCount} members`);
    try {
      const owner = await guild.fetchOwner();
      const { EmbedBuilder } = require('discord.js');
      const e = new EmbedBuilder()
        .setTitle('👋 Thanks for adding Xyla!')
        .setDescription([
          `Hello **${owner.user.username}**! Thanks for adding me to **${guild.name}**!`,
          '',
          '**Getting Started:**',
          '• Use `/help` to see all commands',
          '• Use `/setup` to configure the bot',
          '• Use `/config` to change settings',
          '',
          '**Key Features:**',
          '• 600+ commands across 30+ categories',
          '• Music, AI Chat, Economy, Moderation & more',
          '• AutoMod, AntiNuke, Welcome system',
        ].join('\n'))
        .setColor(0x5865F2)
        .setThumbnail(client.user.displayAvatarURL())
        .setTimestamp();
      await owner.send({ embeds: [e] }).catch(() => {});
    } catch (e) {}
  },
};
