const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getAI } = require('../../utils/ai');
module.exports = {
  data: new SlashCommandBuilder().setName('advice').setDescription('Get AI life advice')
    .addStringOption(o => o.setName('situation').setDescription('Describe your situation').setRequired(true)),
  cooldown: 5,
  async execute(client, interaction) {
    const situation = interaction.options.getString('situation');
    await interaction.deferReply({ ephemeral: true });
    try {
      const ai = getAI(client);
      const result = await ai.chat([{ role: 'system', content: 'You are a wise, empathetic advisor. Give thoughtful, practical advice. Keep it to 3-5 actionable points. Start with empathy.' }, { role: 'user', content: situation.slice(0, 1000) }]);
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('💭 Advice').setDescription(result.slice(0, 4000)).setColor(0x5865F2).setFooter({ text: 'This is AI-generated advice — always consult professionals for serious matters.' }).setTimestamp()] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
