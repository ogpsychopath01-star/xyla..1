const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getAI } = require('../../utils/ai');
module.exports = {
  data: new SlashCommandBuilder().setName('grammar').setDescription('Fix grammar and spelling in your text')
    .addStringOption(o => o.setName('text').setDescription('Text to fix').setRequired(true)),
  cooldown: 3,
  async execute(client, interaction) {
    const text = interaction.options.getString('text');
    await interaction.deferReply();
    try {
      const ai = getAI(client);
      const answer = await ai.chat([{ role: 'system', content: 'Fix all grammar, spelling, and punctuation errors. Only output the corrected text.' }, { role: 'user', content: text.slice(0, 2000) }]);
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('📝 Grammar Check').addFields({ name: '❌ Original', value: text.slice(0, 1000) }, { name: '✅ Corrected', value: answer.slice(0, 1000) }).setColor(0x57F287).setTimestamp()] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
