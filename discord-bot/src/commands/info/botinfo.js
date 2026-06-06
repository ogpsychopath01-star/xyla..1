const { SlashCommandBuilder, EmbedBuilder, version: djsVersion } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('botinfo').setDescription('View information about Xyla'),
  async execute(client, interaction) {
    const uptime = client.uptime;
    const d = Math.floor(uptime / 86400000), h = Math.floor(uptime % 86400000 / 3600000), m = Math.floor(uptime % 3600000 / 60000);
    const mem = process.memoryUsage();
    const e = new EmbedBuilder().setTitle('🤖 Xyla Bot Info')
      .setThumbnail(client.user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: '📛 Name', value: client.user.tag, inline: true },
        { name: '🆔 ID', value: client.user.id, inline: true },
        { name: '🏓 Ping', value: `${client.ws.ping}ms`, inline: true },
        { name: '⏱️ Uptime', value: `${d}d ${h}h ${m}m`, inline: true },
        { name: '💾 Memory', value: `${(mem.heapUsed / 1024 / 1024).toFixed(1)} / ${(mem.heapTotal / 1024 / 1024).toFixed(1)} MB`, inline: true },
        { name: '🖥️ Node.js', value: process.version, inline: true },
        { name: '📚 Discord.js', value: `v${djsVersion}`, inline: true },
        { name: '🌐 Servers', value: `${client.guilds.cache.size}`, inline: true },
        { name: '👥 Users', value: `${client.users.cache.size.toLocaleString()}`, inline: true },
        { name: '📋 Commands', value: `${client.commands.size}`, inline: true },
        { name: '📅 Bot Created', value: `<t:${Math.floor(client.user.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '👑 Owner', value: `<@${process.env.OWNER_ID}>`, inline: true },
      ).setColor(0x5865F2).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
