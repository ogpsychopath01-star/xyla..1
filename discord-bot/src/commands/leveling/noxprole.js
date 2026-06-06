const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('noxprole').setDescription('Manage roles that don\'t earn XP')
    .addSubcommand(s => s.setName('add').setDescription('Block XP for a role').addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Allow XP for a role').addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('List XP-blocked roles'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'add') {
      const role = interaction.options.getRole('role');
      try { client.db.prepare('INSERT INTO no_xp_roles (guild_id, role_id) VALUES (?, ?)').run(gid, role.id); }
      catch { return interaction.reply({ content: '❌ Already blocked.', ephemeral: true }); }
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Role XP Blocked').setColor(0xED4245).setDescription(`${role} will not earn XP`).setTimestamp()] });
    }
    if (sub === 'remove') {
      const role = interaction.options.getRole('role');
      client.db.prepare('DELETE FROM no_xp_roles WHERE guild_id = ? AND role_id = ?').run(gid, role.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Role XP Unblocked').setColor(0x57F287).setTimestamp()] });
    }
    if (sub === 'list') {
      const roles = client.db.prepare('SELECT role_id FROM no_xp_roles WHERE guild_id = ?').all(gid);
      if (!roles.length) return interaction.reply({ content: '✅ No XP-blocked roles.', ephemeral: true });
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🚫 No-XP Roles').setDescription(roles.map(r => `<@&${r.role_id}>`).join('\n')).setColor(0x5865F2).setTimestamp()] });
    }
  },
};
