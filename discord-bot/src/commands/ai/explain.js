const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getAI } = require('../../utils/ai');
module.exports = {
  data: new SlashCommandBuilder().setName('explain').setDescription('Explain a concept in simple terms')
    .addStringOption(o => o.setName('topic').setDescription('Topic or concept to explain').setRequired(true))
    .addStringOption(o => o.setName('level').setDescription('Explanation level').addChoices(
      { name: "Explain like I'm 5", value: 'eli5' }, { name: 'Simple', value: 'simple' },
      { name: 'Intermediate', value: 'intermediate' }, { name: 'Expert', value: 'expert' }
    )),
  cooldown: 5,
  async execute(client, interaction) {
    const topic = interaction.options.getString('topic');
    const level = interaction.options.getString('level') || 'simple';
    const levelMap = { eli5: "Explain like I'm 5 years old, use very simple words and analogies.", simple: 'Explain simply and clearly for a general audience.', intermediate: 'Explain with some technical detail, assuming basic knowledge.', expert: 'Explain in technical depth for an expert audience.' };
    await interaction.deferReply();
    try {
      const ai = getAI(client);
      const answer = await ai.chat([{ role: 'system', content: levelMap[level] }, { role: 'user', content: `Explain: ${topic}` }]);
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle(`💡 ${topic}`).setDescription(answer.slice(0, 4000)).setColor(0x5865F2).setFooter({ text: `${levelMap[level].split(',')[0]} | ${interaction.user.tag}` }).setTimestamp()] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
