const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getAI } = require('../../utils/ai');
module.exports = {
  data: new SlashCommandBuilder().setName('story').setDescription('Generate a short story with AI')
    .addStringOption(o => o.setName('prompt').setDescription('Story prompt or theme').setRequired(true))
    .addStringOption(o => o.setName('genre').setDescription('Genre').addChoices(
      { name: 'Fantasy', value: 'fantasy' }, { name: 'Sci-Fi', value: 'sci-fi' },
      { name: 'Horror', value: 'horror' }, { name: 'Romance', value: 'romance' },
      { name: 'Mystery', value: 'mystery' }, { name: 'Adventure', value: 'adventure' }
    )),
  cooldown: 15,
  async execute(client, interaction) {
    const prompt = interaction.options.getString('prompt');
    const genre = interaction.options.getString('genre') || 'general';
    await interaction.deferReply();
    try {
      const ai = getAI(client);
      const story = await ai.chat([{ role: 'system', content: `You are a creative writer. Write a short, engaging ${genre} story (200-400 words).` }, { role: 'user', content: `Story prompt: ${prompt}` }]);
      const chunks = story.match(/[\s\S]{1,4000}/g) || [story];
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle(`📖 ${prompt}`).setDescription(chunks[0]).setColor(0xFF6B6B).setFooter({ text: `${genre} | Requested by ${interaction.user.tag}` }).setTimestamp()] });
      if (chunks.length > 1) await interaction.followUp({ embeds: [new EmbedBuilder().setDescription(chunks[1]).setColor(0xFF6B6B)] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
