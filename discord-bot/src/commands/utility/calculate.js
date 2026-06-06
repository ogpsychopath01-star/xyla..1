const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('calculate').setDescription('Calculate a math expression')
    .addStringOption(o => o.setName('expression').setDescription('Math expression (e.g. 2 + 2 * 5)').setRequired(true)),
  async execute(client, interaction) {
    const expr = interaction.options.getString('expression');
    try {
      // Safe math evaluation
      const safe = expr.replace(/[^0-9+\-*/().\s%^]/g, '');
      if (safe.trim() !== expr.trim()) throw new Error('Expression contains invalid characters');
      const result = Function(`"use strict"; return (${safe.replace(/\^/g, '**')})`)();
      if (!isFinite(result)) throw new Error('Result is not finite');
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🧮 Calculator').addFields({ name: '📥 Expression', value: `\`${expr}\``, inline: true }, { name: '📤 Result', value: `\`${result}\``, inline: true }).setColor(0x5865F2).setTimestamp()] });
    } catch (err) {
      await interaction.reply({ content: `❌ Invalid expression: ${err.message}`, ephemeral: true });
    }
  },
};
