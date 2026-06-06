const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getAI } = require('../../utils/ai');
module.exports = {
  data: new SlashCommandBuilder().setName('translate').setDescription('Translate text to another language')
    .addStringOption(o => o.setName('text').setDescription('Text to translate').setRequired(true))
    .addStringOption(o => o.setName('to').setDescription('Target language').setRequired(true))
    .addStringOption(o => o.setName('from').setDescription('Source language (auto-detect if not specified)')),
  cooldown: 3,
  async execute(client, interaction) {
    const text = interaction.options.getString('text');
    const to = interaction.options.getString('to');
    const from = interaction.options.getString('from') || 'auto-detected';
    await interaction.deferReply();
    try {
      const ai = getAI(client);
      const answer = await ai.chat([
        { role: 'system', content: `You are a translator. Translate the given text to ${to}. Only output the translated text, nothing else.` },
        { role: 'user', content: text.slice(0, 2000) },
      ]);
      const e = new EmbedBuilder().setTitle('🌐 Translation')
        .addFields({ name: `📥 Original (${from})`, value: text.slice(0, 1000) }, { name: `📤 Translated (${to})`, value: answer.slice(0, 1000) })
        .setColor(0x5865F2).setFooter({ text: `Translated by ${interaction.user.tag}` }).setTimestamp();
      await interaction.editReply({ embeds: [e] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
