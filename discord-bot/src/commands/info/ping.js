const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('ping').setDescription('Check the bot\'s latency'),
  async execute(client, interaction) {
    const start = Date.now();
    await interaction.deferReply();
    const apiLatency = Date.now() - start;
    const wsLatency = client.ws.ping;
    const getColor = ms => ms < 100 ? 0x57F287 : ms < 200 ? 0xFEE75C : 0xED4245;
    const getStatus = ms => ms < 100 ? '🟢 Excellent' : ms < 200 ? '🟡 Good' : '🔴 Poor';
    await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('🏓 Pong!')
      .addFields({ name: '🌐 API Latency', value: `**${apiLatency}ms** — ${getStatus(apiLatency)}`, inline: true }, { name: '💓 WebSocket', value: `**${wsLatency}ms** — ${getStatus(wsLatency)}`, inline: true })
      .setColor(getColor(Math.max(apiLatency, wsLatency))).setTimestamp()] });
  },
};
