const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('rate').setDescription('Rate something out of 10')
    .addStringOption(o => o.setName('thing').setDescription('What to rate').setRequired(true)),
  async execute(client, interaction) {
    const thing = interaction.options.getString('thing');
    const hash = [...thing].reduce((a, c) => (a << 5) - a + c.charCodeAt(0), 0);
    const rating = Math.abs(hash) % 11;
    const bars = '⭐'.repeat(rating) + '☆'.repeat(10 - rating);
    const comments = ['Absolute garbage.', 'Pretty bad.', 'Below average.', 'Meh.', 'Okay.', 'Not bad!', 'Pretty good!', 'Great!', 'Excellent!', 'Outstanding!', '**PERFECT!** 🎉'];
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`📊 Rating: ${thing}`).setDescription(`**${bars}**\n**${rating}/10** — ${comments[rating]}`).setColor(rating >= 7 ? 0x57F287 : rating >= 4 ? 0xFEE75C : 0xED4245).setTimestamp()] });
  },
};
