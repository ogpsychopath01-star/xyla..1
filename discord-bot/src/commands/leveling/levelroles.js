const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('levelroles').setDescription('Configure roles awarded at certain levels')
    .addSubcommand(s => s.setName('add').setDescription('Add a level role').addIntegerOption(o => o.setName('level').setDescription('Level required').setRequired(true).setMinValue(1)).addRoleOption(o => o.setName('role').setDescription('Role to give').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove a level role').addIntegerOption(o => o.setName('level').setDescription('Level').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('List level roles'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
  userPerms: ['ManageRoles'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'add') {
      const level = interaction.options.getInteger('level');
      const role = interaction.options.getRole('role');
      client.db.prepare('INSERT OR REPLACE INTO level_roles (guild_id, level, role_id) VALUES (?, ?, ?)').run(gid, level, role.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Level Role Added').setColor(0x57F287).setDescription(`${role} will be given at level **${level}**`).setTimestamp()] });
    }
    if (sub === 'remove') {
      const level = interaction.options.getInteger('level');
      client.db.prepare('DELETE FROM level_roles WHERE guild_id = ? AND level = ?').run(gid, level);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Removed').setColor(0xED4245).setDescription(`Level role at **${level}** removed`).setTimestamp()] });
    }
    if (sub === 'list') {
      const roles = client.db.prepare('SELECT level, role_id FROM level_roles WHERE guild_id = ? ORDER BY level').all(gid);
      if (!roles.length) return interaction.reply({ content: '❌ No level roles set.', ephemeral: true });
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('⬆️ Level Roles').setDescription(roles.map(r => `Level **${r.level}** → <@&${r.role_id}>`).join('\n')).setColor(0x5865F2).setTimestamp()] });
    }
  },
};
