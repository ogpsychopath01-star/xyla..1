const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('role').setDescription('Add or remove a role from a member')
    .addStringOption(o => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'add', value: 'add' }, { name: 'remove', value: 'remove' }))
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
  userPerms: ['ManageRoles'], botPerms: ['ManageRoles'], guildOnly: true,
  async execute(client, interaction) {
    const action = interaction.options.getString('action');
    const target = interaction.options.getMember('user');
    const role = interaction.options.getRole('role');
    if (!target) return interaction.reply({ content: '❌ Member not found.', ephemeral: true });
    if (role.managed) return interaction.reply({ content: '❌ Cannot manage bot/integration roles.', ephemeral: true });
    if (role.position >= interaction.guild.members.me.roles.highest.position) return interaction.reply({ content: '❌ That role is higher than my highest role.', ephemeral: true });
    if (action === 'add') await target.roles.add(role);
    else await target.roles.remove(role);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`✅ Role ${action === 'add' ? 'Added' : 'Removed'}`).setColor(action === 'add' ? 0x57F287 : 0xED4245).setDescription(`${action === 'add' ? 'Added' : 'Removed'} ${role} ${action === 'add' ? 'to' : 'from'} ${target}`).setTimestamp()] });
  },
};
