const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const timezones = [
  { name: '🌍 UTC', value: 'UTC', offset: 0 }, { name: '🇺🇸 EST (UTC-5)', value: 'EST', offset: -5 },
  { name: '🇺🇸 CST (UTC-6)', value: 'CST', offset: -6 }, { name: '🇺🇸 MST (UTC-7)', value: 'MST', offset: -7 },
  { name: '🇺🇸 PST (UTC-8)', value: 'PST', offset: -8 }, { name: '🇬🇧 BST (UTC+1)', value: 'BST', offset: 1 },
  { name: '🇩🇪 CET (UTC+1)', value: 'CET', offset: 1 }, { name: '🇮🇳 IST (UTC+5:30)', value: 'IST', offset: 5.5 },
  { name: '🇯🇵 JST (UTC+9)', value: 'JST', offset: 9 }, { name: '🇦🇺 AEST (UTC+10)', value: 'AEST', offset: 10 },
];
module.exports = {
  data: new SlashCommandBuilder().setName('time').setDescription('Get current time in different timezones')
    .addStringOption(o => o.setName('timezone').setDescription('Timezone').addChoices(...timezones)),
  async execute(client, interaction) {
    const tzVal = interaction.options.getString('timezone');
    const now = new Date();
    if (tzVal) {
      const tz = timezones.find(t => t.value === tzVal);
      const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
      const local = new Date(utcMs + 3600000 * tz.offset);
      const fmt = local.toLocaleString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🕐 Time — ${tz.name}`).setDescription(`**${fmt}**`).setColor(0x5865F2).setTimestamp()] });
    }
    const fields = timezones.slice(0, 6).map(tz => {
      const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
      const local = new Date(utcMs + 3600000 * tz.offset);
      return { name: tz.name, value: local.toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }), inline: true };
    });
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🌍 World Clock').addFields(...fields).setColor(0x5865F2).setTimestamp()] });
  },
};
