module.exports = {
  name: 'voiceStateUpdate',
  async execute(client, oldState, newState) {
    // Auto-disconnect music if alone
    const queue = client.music.get(newState.guild.id);
    if (queue) {
      const voiceChannel = newState.guild.channels.cache.get(queue.voiceChannelId);
      if (voiceChannel) {
        const members = voiceChannel.members.filter(m => !m.user.bot);
        if (members.size === 0) {
          setTimeout(() => {
            const q = client.music.get(newState.guild.id);
            if (!q) return;
            const vc = newState.guild.channels.cache.get(q.voiceChannelId);
            if (vc && vc.members.filter(m => !m.user.bot).size === 0) {
              if (q.connection) q.connection.destroy();
              client.music.delete(newState.guild.id);
              if (q.textChannel) q.textChannel.send('👋 Left the voice channel due to inactivity.').catch(() => {});
            }
          }, 60000);
        }
      }
    }
    // Log voice events
    try {
      const { EmbedBuilder } = require('discord.js');
      const cfg = client.db.prepare('SELECT * FROM log_config WHERE guild_id = ?').get(newState.guild.id);
      if (!cfg || !cfg.channel_id || !cfg.voice_join) return;
      const ch = newState.guild.channels.cache.get(cfg.channel_id);
      if (!ch) return;
      if (!oldState.channel && newState.channel) {
        const e = new EmbedBuilder().setTitle('🔊 Joined Voice').setColor(0x57F287)
          .setDescription(`${newState.member} joined **${newState.channel.name}**`).setTimestamp();
        await ch.send({ embeds: [e] }).catch(() => {});
      } else if (oldState.channel && !newState.channel) {
        const e = new EmbedBuilder().setTitle('🔇 Left Voice').setColor(0xED4245)
          .setDescription(`${newState.member} left **${oldState.channel.name}**`).setTimestamp();
        await ch.send({ embeds: [e] }).catch(() => {});
      }
    } catch (e) {}
  },
};
