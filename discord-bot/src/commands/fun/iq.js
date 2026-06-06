const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('iq').setDescription('Check someone\'s IQ (for fun only!)')
    .addUserOption(o => o.setName('user').setDescription('User to check')),
  async execute(client, interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const iq = Math.abs([...target.id].reduce((a, c) => (a << 5) - a + c.charCodeAt(0), 42)) % 201 + 50;
    const comments = [[0, 80, '🥴 Below average'], [80, 100, '😐 Average'], [100, 120, '🧠 Above average'], [120, 150, '🎓 Highly intelligent'], [150, 251, '🚀 Genius level']];
    const comment = comments.find(([min, max]) => iq >= min && iq < max)?.[2] || '🤔 Unmeasurable';
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🧠 ${target.username}'s IQ`).setDescription(`**IQ Score: ${iq}**\n*${comment}*\n\n*(This is purely for fun!)*`).setColor(iq > 120 ? 0x57F287 : iq > 90 ? 0xFEE75C : 0xED4245).setThumbnail(target.displayAvatarURL()).setTimestamp()] });
  },
};
