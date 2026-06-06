const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('base64').setDescription('Encode or decode Base64')
    .addStringOption(o => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'Encode', value: 'encode' }, { name: 'Decode', value: 'decode' }))
    .addStringOption(o => o.setName('text').setDescription('Text to encode/decode').setRequired(true)),
  async execute(client, interaction) {
    const action = interaction.options.getString('action');
    const text = interaction.options.getString('text');
    try {
      const result = action === 'encode' ? Buffer.from(text).toString('base64') : Buffer.from(text, 'base64').toString('utf8');
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🔄 Base64 ${action === 'encode' ? 'Encoder' : 'Decoder'}`).addFields({ name: action === 'encode' ? '📥 Input' : '🔒 Encoded', value: text.slice(0, 1000) }, { name: action === 'encode' ? '🔒 Encoded' : '📥 Decoded', value: result.slice(0, 1000) }).setColor(0x5865F2).setTimestamp()], ephemeral: false });
    } catch { await interaction.reply({ content: '❌ Invalid Base64 input.', ephemeral: true }); }
  },
};
