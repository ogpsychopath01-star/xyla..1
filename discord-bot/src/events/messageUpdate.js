const { EmbedBuilder } = require('discord.js');
module.exports = {
  name: 'messageUpdate',
  async execute(client, oldMsg, newMsg) {
    if (!newMsg.guild || newMsg.author?.bot || oldMsg.content === newMsg.content) return;
    client.editSnipes.set(newMsg.channel.id, {
      oldContent: oldMsg.content, newContent: newMsg.content,
      author: newMsg.author, editedAt: Date.now(),
    });
    const cfg = client.db.prepare('SELECT * FROM log_config WHERE guild_id = ?').get(newMsg.guild.id);
    if (!cfg || !cfg.channel_id || !cfg.message_edit) return;
    const ch = newMsg.guild.channels.cache.get(cfg.channel_id);
    if (!ch) return;
    const e = new EmbedBuilder().setTitle('✏️ Message Edited').setColor(0xFEE75C)
      .addFields(
        { name: 'Author', value: `${newMsg.author.tag}`, inline: true },
        { name: 'Channel', value: `${newMsg.channel}`, inline: true },
        { name: 'Before', value: oldMsg.content?.slice(0, 500) || '*empty*' },
        { name: 'After', value: newMsg.content?.slice(0, 500) || '*empty*' },
        { name: 'Jump', value: `[Click here](${newMsg.url})`, inline: true }
      ).setTimestamp();
    await ch.send({ embeds: [e] }).catch(() => {});
  },
};
