const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getAI } = require('../../utils/ai');
module.exports = {
  data: new SlashCommandBuilder().setName('define').setDescription('Get an AI-powered definition')
    .addStringOption(o => o.setName('word').setDescription('Word or phrase to define').setRequired(true)),
  cooldown: 3,
  async execute(client, interaction) {
    const word = interaction.options.getString('word');
    await interaction.deferReply();
    try {
      const ai = getAI(client);
      const result = await ai.chat([{ role: 'system', content: 'Provide a clear definition. Include: 1) Definition 2) Part of speech 3) Example sentence 4) Synonyms. Be concise.' }, { role: 'user', content: `Define: ${word}` }]);
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle(`📖 ${word}`).setDescription(result.slice(0, 4000)).setColor(0x5865F2).setTimestamp()] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
