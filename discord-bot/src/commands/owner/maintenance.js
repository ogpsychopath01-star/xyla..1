const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('maintenance').setDescription('[OWNER] Toggle maintenance mode')
    .addBooleanOption(o => o.setName('enabled').setDescription('Enable/disable').setRequired(true))
    .addStringOption(o => o.setName('message').setDescription('Maintenance message')),
  ownerOnly: true,
  async execute(client, interaction) {
    if (interaction.user.id !== process.env.OWNER_ID) return interaction.reply({ content: '❌ Owner only.', ephemeral: true });
    const enabled = interaction.options.getBoolean('enabled');
    const msg = interaction.options.getString('message') || 'Bot is under maintenance. Please try again later.';
    client.maintenance = enabled ? msg : false;
    client.user.setPresence({ activities: enabled ? [{ name: '🔧 Maintenance Mode', type: 4 }] : [{ name: '/help | Xyla', type: 3 }], status: enabled ? 'dnd' : 'online' });
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🔧 Maintenance ${enabled ? 'Enabled' : 'Disabled'}`).setColor(enabled ? 0xFEE75C : 0x57F287).setDescription(enabled ? `Maintenance mode on. Message: *${msg}*` : 'Maintenance mode disabled.').setTimestamp()], ephemeral: true });
  },
};
