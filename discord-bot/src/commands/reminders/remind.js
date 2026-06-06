const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
function parseDuration(str) {
  const units = { s: 1000, m: 60000, h: 3600000, d: 86400000, w: 604800000 };
  const match = str.match(/^(\d+)([smhdw])$/i);
  if (!match) return null;
  return parseInt(match[1]) * (units[match[2].toLowerCase()] || 0);
}
module.exports = {
  data: new SlashCommandBuilder().setName('remind').setDescription('Set a reminder')
    .addStringOption(o => o.setName('time').setDescription('When to remind (e.g. 10m, 2h, 1d)').setRequired(true))
    .addStringOption(o => o.setName('message').setDescription('What to remind you about').setRequired(true))
    .addStringOption(o => o.setName('repeat').setDescription('Repeat interval').addChoices(
      { name: 'Once (default)', value: 'once' }, { name: 'Daily', value: 'daily' }, { name: 'Weekly', value: 'weekly' }
    )),
  async execute(client, interaction) {
    const timeStr = interaction.options.getString('time');
    const message = interaction.options.getString('message');
    const repeat = interaction.options.getString('repeat') || 'once';
    const ms = parseDuration(timeStr);
    if (!ms || ms < 10000) return interaction.reply({ content: '❌ Invalid time! Use format: `10s`, `5m`, `2h`, `1d`, `1w`\nMinimum: 10 seconds.', ephemeral: true });
    if (ms > 2592000000) return interaction.reply({ content: '❌ Maximum reminder time is 30 days.', ephemeral: true });
    const triggerAt = Date.now() + ms;
    const id = client.db.prepare('INSERT INTO reminders (user_id, channel_id, guild_id, message, trigger_at, repeat) VALUES (?, ?, ?, ?, ?, ?) RETURNING id').get(interaction.user.id, interaction.channel.id, interaction.guild?.id || null, message, triggerAt, repeat).id;
    const timeDisplay = ms < 60000 ? `${ms / 1000}s` : ms < 3600000 ? `${ms / 60000}m` : ms < 86400000 ? `${ms / 3600000}h` : `${ms / 86400000}d`;
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('⏰ Reminder Set').setColor(0x57F287).addFields({ name: '📝 Message', value: message }, { name: '⏱️ In', value: timeDisplay, inline: true }, { name: '🔁 Repeat', value: repeat, inline: true }, { name: '🆔 ID', value: `${id}`, inline: true }).setFooter({ text: `I'll DM you at <t:${Math.floor(triggerAt / 1000)}:T>` }).setTimestamp()], ephemeral: true });
  },
};
