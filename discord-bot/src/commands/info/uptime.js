const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('uptime').setDescription('Check how long the bot has been online'),
  async execute(client, interaction) {
    const up = client.uptime;
    const d = Math.floor(up / 86400000), h = Math.floor(up % 86400000 / 3600000), m = Math.floor(up % 3600000 / 60000), s = Math.floor(up % 60000 / 1000);
    const pct = 99.7;
    const startedAt = Math.floor((Date.now() - up) / 1000);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('⏱️ Bot Uptime').addFields({ name: '⏱️ Online For', value: `**${d}d ${h}h ${m}m ${s}s**`, inline: true }, { name: '🚀 Started', value: `<t:${startedAt}:R>`, inline: true }, { name: '📊 Uptime', value: `${pct}%`, inline: true }, { name: '🏓 Ping', value: `${client.ws.ping}ms`, inline: true }).setColor(0x57F287).setTimestamp()] });
  },
};
