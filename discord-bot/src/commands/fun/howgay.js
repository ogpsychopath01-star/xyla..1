const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('howgay').setDescription('Check how gay someone is (just for fun!)')
    .addUserOption(o => o.setName('user').setDescription('User to check')),
  async execute(client, interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const pct = Math.abs([...target.id].reduce((a, c) => (a << 5) - a + c.charCodeAt(0), 0)) % 101;
    const bar = '🌈'.repeat(Math.floor(pct / 10)) + '⬜'.repeat(10 - Math.floor(pct / 10));
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🏳️‍🌈 ${target.username}'s Gay Meter`).setDescription(`${bar}\n**${pct}% gay** (just for fun!)`).setColor(0xFF69B4).setTimestamp()] });
  },
};
