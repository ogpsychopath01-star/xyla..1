const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('roleinfo').setDescription('View info about a role')
    .addRoleOption(o => o.setName('role').setDescription('Role to inspect').setRequired(true)),
  guildOnly: true,
  async execute(client, interaction) {
    const role = interaction.options.getRole('role');
    const perms = role.permissions.toArray().slice(0, 15).join(', ') || 'None';
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🎭 ${role.name}`)
      .addFields(
        { name: '🆔 ID', value: role.id, inline: true },
        { name: '🎨 Color', value: role.hexColor, inline: true },
        { name: '📍 Position', value: `${role.position}`, inline: true },
        { name: '👥 Members', value: `${role.members.size}`, inline: true },
        { name: '🔔 Mentionable', value: role.mentionable ? 'Yes' : 'No', inline: true },
        { name: '📌 Hoisted', value: role.hoist ? 'Yes' : 'No', inline: true },
        { name: '🤖 Managed', value: role.managed ? 'Yes (Integration)' : 'No', inline: true },
        { name: '📅 Created', value: `<t:${Math.floor(role.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '🔑 Permissions', value: perms, inline: false },
      ).setColor(role.color || 0x5865F2).setTimestamp()] });
  },
};
