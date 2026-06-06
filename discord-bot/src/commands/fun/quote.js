const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('quote').setDescription('Get an inspirational quote'),
  cooldown: 3,
  async execute(client, interaction) {
    await interaction.deferReply();
    try {
      const res = await fetch('https://api.quotable.io/random');
      const data = await res.json();
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('💭 Quote').setDescription(`*"${data.content}"*\n\n— **${data.author}**`).setColor(0x5865F2).setFooter({ text: data.tags?.join(', ') || '' }).setTimestamp()] });
    } catch { await interaction.editReply({ content: '❌ Could not fetch a quote.' }); }
  },
};
