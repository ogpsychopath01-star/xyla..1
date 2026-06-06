const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('aiclear').setDescription('Clear your AI conversation history'),
  async execute(client, interaction) {
    client.aiHistory = client.aiHistory || new Map();
    client.aiHistory.delete(interaction.user.id);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🗑️ Chat History Cleared').setColor(0x57F287).setDescription('Your AI conversation history has been cleared. The AI starts fresh!').setTimestamp()], ephemeral: true });
  },
};
