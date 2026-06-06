const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getAI } = require('../../utils/ai');
module.exports = {
  data: new SlashCommandBuilder().setName('debate').setDescription('Get AI arguments for both sides of a topic')
    .addStringOption(o => o.setName('topic').setDescription('Topic to debate').setRequired(true)),
  cooldown: 10,
  async execute(client, interaction) {
    const topic = interaction.options.getString('topic');
    await interaction.deferReply();
    try {
      const ai = getAI(client);
      const result = await ai.chat([{ role: 'system', content: 'Present balanced arguments for AND against the topic. Format: **FOR:**\n[points]\n\n**AGAINST:**\n[points]. Keep each side to 3-5 bullet points.' }, { role: 'user', content: topic }]);
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle(`⚖️ Debate: ${topic}`).setDescription(result.slice(0, 4000)).setColor(0x5865F2).setTimestamp()] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
