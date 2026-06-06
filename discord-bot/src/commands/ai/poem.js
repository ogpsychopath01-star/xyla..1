const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getAI } = require('../../utils/ai');
module.exports = {
  data: new SlashCommandBuilder().setName('poem').setDescription('Generate a poem with AI')
    .addStringOption(o => o.setName('topic').setDescription('Poem topic').setRequired(true))
    .addStringOption(o => o.setName('style').setDescription('Poem style').addChoices(
      { name: 'Haiku', value: 'haiku' }, { name: 'Sonnet', value: 'sonnet' },
      { name: 'Free Verse', value: 'free verse' }, { name: 'Limerick', value: 'limerick' },
      { name: 'Rhyming', value: 'rhyming' }
    )),
  cooldown: 8,
  async execute(client, interaction) {
    const topic = interaction.options.getString('topic');
    const style = interaction.options.getString('style') || 'free verse';
    await interaction.deferReply();
    try {
      const ai = getAI(client);
      const poem = await ai.chat([{ role: 'system', content: `You are a creative poet. Write a ${style} poem.` }, { role: 'user', content: `Write a ${style} poem about: ${topic}` }]);
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle(`🌹 ${topic}`).setDescription(poem.slice(0, 4000)).setColor(0xFF6B6B).setFooter({ text: `${style} | Requested by ${interaction.user.tag}` }).setTimestamp()] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
