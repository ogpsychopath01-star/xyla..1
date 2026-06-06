const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('timestamp').setDescription('Convert date/time to Discord timestamp')
    .addStringOption(o => o.setName('datetime').setDescription('Date/time (e.g. "2024-12-25 18:00" or Unix timestamp)').setRequired(true))
    .addStringOption(o => o.setName('timezone').setDescription('Timezone offset (e.g. +5:30, -5, UTC)')),
  async execute(client, interaction) {
    const input = interaction.options.getString('datetime');
    const tz = interaction.options.getString('timezone') || '+0';
    let unix;
    try {
      if (/^\d{10,13}$/.test(input)) { unix = parseInt(input); if (unix > 1e12) unix = Math.floor(unix / 1000); }
      else { const d = new Date(input + (tz.startsWith('+') || tz.startsWith('-') ? tz : ` ${tz}`)); if (isNaN(d.getTime())) throw new Error('Invalid date'); unix = Math.floor(d.getTime() / 1000); }
      const styles = ['t', 'T', 'd', 'D', 'f', 'F', 'R'];
      const labels = ['Short Time', 'Long Time', 'Short Date', 'Long Date', 'Short Date/Time', 'Long Date/Time', 'Relative'];
      const e = new EmbedBuilder().setTitle('🕐 Timestamp').setDescription(`**Unix:** \`${unix}\`\n\n` + styles.map((s, i) => `**${labels[i]}:** <t:${unix}:${s}> → \`<t:${unix}:${s}>\``).join('\n')).setColor(0x5865F2).setTimestamp();
      await interaction.reply({ embeds: [e] });
    } catch { await interaction.reply({ content: '❌ Invalid date format. Try: `2024-12-25 18:00` or a Unix timestamp.', ephemeral: true }); }
  },
};
