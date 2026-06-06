const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const crypto = require('crypto');
module.exports = {
  data: new SlashCommandBuilder().setName('hash').setDescription('Hash text with various algorithms')
    .addStringOption(o => o.setName('text').setDescription('Text to hash').setRequired(true))
    .addStringOption(o => o.setName('algorithm').setDescription('Hash algorithm').setRequired(true).addChoices(
      { name: 'MD5', value: 'md5' }, { name: 'SHA-1', value: 'sha1' }, { name: 'SHA-256', value: 'sha256' },
      { name: 'SHA-512', value: 'sha512' }, { name: 'SHA-384', value: 'sha384' }
    )),
  async execute(client, interaction) {
    const text = interaction.options.getString('text');
    const algo = interaction.options.getString('algorithm');
    const hash = crypto.createHash(algo).update(text).digest('hex');
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🔐 ${algo.toUpperCase()} Hash`).addFields({ name: '📥 Input', value: `\`${text.slice(0, 500)}\`` }, { name: '🔑 Hash', value: `\`\`\`\n${hash}\n\`\`\`` }).setColor(0x5865F2).setTimestamp()], ephemeral: false });
  },
};
