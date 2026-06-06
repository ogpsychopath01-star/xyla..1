const { EmbedBuilder } = require('discord.js');
module.exports = {
  name: 'messageDelete',
  async execute(client, message) {
    if (!message.guild || message.author?.bot) return;
    if (message.content) {
      client.snipes.set(message.channel.id, {
        content: message.content, author: message.author,
        image: message.attachments.first()?.url || null,
        deletedAt: Date.now(),
      });
    }
    const cfg = client.db.prepare('SELECT * FROM log_config WHERE guild_id = ?').get(message.guild.id);
    if (!cfg || !cfg.channel_id || !cfg.message_delete) return;
    const ch = message.guild.channels.cache.get(cfg.channel_id);
    if (!ch || ch.id === message.channel.id) return;
    const e = new EmbedBuilder().setTitle('🗑️ Message Deleted').setColor(0xED4245)
      .addFields(
        { name: 'Author', value: message.author ? `${message.author.tag} (${message.author.id})` : 'Unknown', inline: true },
        { name: 'Channel', value: `${message.channel}`, inline: true },
        { name: 'Content', value: message.content?.slice(0, 1000) || '*No text content*' }
      ).setTimestamp();
    await ch.send({ embeds: [e] }).catch(() => {});
  },
};
