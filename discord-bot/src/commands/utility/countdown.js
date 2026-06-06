const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('countdown').setDescription('Create a countdown to an event')
    .addStringOption(o => o.setName('event').setDescription('Event name').setRequired(true))
    .addStringOption(o => o.setName('date').setDescription('Target date (YYYY-MM-DD HH:MM)').setRequired(true)),
  async execute(client, interaction) {
    const event = interaction.options.getString('event');
    const dateStr = interaction.options.getString('date');
    const target = new Date(dateStr);
    if (isNaN(target.getTime())) return interaction.reply({ content: '❌ Invalid date format. Use: `2024-12-25 18:00`', ephemeral: true });
    const unix = Math.floor(target.getTime() / 1000);
    if (target.getTime() < Date.now()) return interaction.reply({ content: '❌ Date must be in the future!', ephemeral: true });
    const diff = target.getTime() - Date.now();
    const d = Math.floor(diff / 86400000), h = Math.floor(diff % 86400000 / 3600000), m = Math.floor(diff % 3600000 / 60000);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`⏳ Countdown: ${event}`).setDescription(`**${d} days, ${h} hours, ${m} minutes** remaining\n\n📅 Date: <t:${unix}:F>\n⏱️ Relative: <t:${unix}:R>`).setColor(0x5865F2).setTimestamp()] });
  },
};
