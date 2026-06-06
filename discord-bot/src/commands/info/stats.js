const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('stats').setDescription('View bot statistics'),
  async execute(client, interaction) {
    const mem = process.memoryUsage();
    const uptime = client.uptime;
    const d = Math.floor(uptime / 86400000), h = Math.floor(uptime % 86400000 / 3600000), m = Math.floor(uptime % 3600000 / 60000), s = Math.floor(uptime % 60000 / 1000);
    const cmdCount = client.db.prepare('SELECT COUNT(*) as c FROM command_stats').get()?.c || 0;
    const e = new EmbedBuilder().setTitle('📊 Bot Statistics').setThumbnail(client.user.displayAvatarURL())
      .addFields(
        { name: '🌐 Servers', value: `${client.guilds.cache.size}`, inline: true },
        { name: '👥 Users', value: `${client.users.cache.size.toLocaleString()}`, inline: true },
        { name: '📺 Channels', value: `${client.channels.cache.size.toLocaleString()}`, inline: true },
        { name: '🔧 Commands', value: `${client.commands.size}`, inline: true },
        { name: '📟 Commands Used', value: `${cmdCount.toLocaleString()}`, inline: true },
        { name: '🎵 Music Queues', value: `${client.music?.size || 0}`, inline: true },
        { name: '⏱️ Uptime', value: `${d}d ${h}h ${m}m ${s}s`, inline: true },
        { name: '💾 RAM', value: `${(mem.heapUsed / 1024 / 1024).toFixed(1)} MB`, inline: true },
        { name: '🏓 Ping', value: `${client.ws.ping}ms`, inline: true },
      ).setColor(0x5865F2).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
