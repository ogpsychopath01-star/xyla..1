const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('aitoggle').setDescription('Enable or disable AI features for this server')
    .addBooleanOption(o => o.setName('enabled').setDescription('Enable/disable AI').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const enabled = interaction.options.getBoolean('enabled');
    client.db.prepare('INSERT INTO ai_config (guild_id, enabled) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET enabled = ?').run(interaction.guild.id, enabled ? 1 : 0, enabled ? 1 : 0);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🤖 AI ${enabled ? 'Enabled' : 'Disabled'}`).setColor(enabled ? 0x57F287 : 0xED4245).setDescription(`AI features are now **${enabled ? 'enabled' : 'disabled'}** for this server.`).setTimestamp()] });
  },
};
