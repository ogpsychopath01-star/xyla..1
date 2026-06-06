const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('fact').setDescription('Get a random interesting fact'),
  cooldown: 3,
  async execute(client, interaction) {
    await interaction.deferReply();
    try {
      const res = await fetch('https://uselessfacts.jsph.pl/random.json?language=en');
      const data = await res.json();
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('🤔 Random Fact').setDescription(`**${data.text}**`).setColor(0x5865F2).setTimestamp()] });
    } catch { await interaction.editReply({ content: '❌ Could not fetch a fact.' }); }
  },
};
