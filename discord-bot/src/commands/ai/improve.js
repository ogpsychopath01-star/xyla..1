const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getAI } = require('../../utils/ai');
module.exports = {
  data: new SlashCommandBuilder().setName('improve').setDescription('Improve your text with AI')
    .addStringOption(o => o.setName('text').setDescription('Text to improve').setRequired(true))
    .addStringOption(o => o.setName('style').setDescription('Improvement style').addChoices(
      { name: 'Professional', value: 'professional' }, { name: 'Creative', value: 'creative' },
      { name: 'Concise', value: 'concise' }, { name: 'Formal', value: 'formal' }, { name: 'Casual', value: 'casual' }
    )),
  cooldown: 5,
  async execute(client, interaction) {
    const text = interaction.options.getString('text');
    const style = interaction.options.getString('style') || 'professional';
    await interaction.deferReply();
    try {
      const ai = getAI(client);
      const answer = await ai.chat([{ role: 'system', content: `Improve the following text to be more ${style}. Only output the improved text.` }, { role: 'user', content: text.slice(0, 2000) }]);
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('✨ Improved Text').addFields({ name: '📥 Original', value: text.slice(0, 1000) }, { name: '📤 Improved', value: answer.slice(0, 1000) }).setColor(0x5865F2).setTimestamp()] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
