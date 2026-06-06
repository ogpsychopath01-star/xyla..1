const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('shutdown').setDescription('[OWNER] Shut down the bot')
    .addStringOption(o => o.setName('reason').setDescription('Shutdown reason')),
  ownerOnly: true,
  async execute(client, interaction) {
    if (interaction.user.id !== process.env.OWNER_ID) return interaction.reply({ content: '❌ Owner only.', ephemeral: true });
    const reason = interaction.options.getString('reason') || 'No reason provided';
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('⚠️ Shutting Down').setColor(0xED4245).setDescription(`Xyla is shutting down.\n**Reason:** ${reason}`).setTimestamp()], ephemeral: true });
    setTimeout(() => process.exit(0), 2000);
  },
};
