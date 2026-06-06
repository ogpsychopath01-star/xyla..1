const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getAI } = require('../../utils/ai');
module.exports = {
  data: new SlashCommandBuilder().setName('summarize').setDescription('Summarize a block of text')
    .addStringOption(o => o.setName('text').setDescription('Text to summarize (or paste a URL)').setRequired(true))
    .addStringOption(o => o.setName('length').setDescription('Summary length').addChoices({ name: 'Short (1-2 sentences)', value: 'short' }, { name: 'Medium (paragraph)', value: 'medium' }, { name: 'Detailed (bullets)', value: 'detailed' })),
  cooldown: 5,
  async execute(client, interaction) {
    const text = interaction.options.getString('text');
    const length = interaction.options.getString('length') || 'medium';
    await interaction.deferReply();
    try {
      const ai = getAI(client);
      const instructions = { short: 'Summarize in 1-2 sentences.', medium: 'Write a clear paragraph summary.', detailed: 'Write a detailed bullet-point summary.' };
      const answer = await ai.chat([
        { role: 'system', content: 'You are a helpful summarization assistant.' },
        { role: 'user', content: `${instructions[length]}\n\nText to summarize:\n${text.slice(0, 3000)}` },
      ]);
      const e = new EmbedBuilder().setTitle('📝 Summary').setDescription(answer.slice(0, 4000)).setColor(0x5865F2).setFooter({ text: `Summarized by ${interaction.user.tag}` }).setTimestamp();
      await interaction.editReply({ embeds: [e] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
