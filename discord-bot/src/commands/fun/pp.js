const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('pp').setDescription('Check the pp size (just for fun!)')
    .addUserOption(o => o.setName('user').setDescription('User to check')),
  async execute(client, interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const size = Math.abs([...target.id].reduce((a, c) => (a << 5) - a + c.charCodeAt(0), 0)) % 16;
    const bar = '8' + '='.repeat(size) + 'D';
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🍆 ${target.username}'s PP`).setDescription(`\`${bar}\`\nSize: **${size + 1} inches** *(this is purely for fun!)*`).setColor(0xFF69B4).setTimestamp()] });
  },
};
