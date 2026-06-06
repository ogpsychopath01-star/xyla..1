const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('unmute').setDescription('Remove timeout from a member')
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  userPerms: ['ModerateMembers'], botPerms: ['ModerateMembers'], guildOnly: true,
  async execute(client, interaction) {
    const target = interaction.options.getMember('user');
    if (!target) return interaction.reply({ content: '❌ Member not found.', ephemeral: true });
    if (!target.isCommunicationDisabled()) return interaction.reply({ content: '❌ This member is not muted.', ephemeral: true });
    const reason = interaction.options.getString('reason') || 'No reason provided';
    await target.timeout(null, reason);
    client.db.prepare('INSERT INTO mod_logs (guild_id, action, target_id, moderator_id, reason) VALUES (?, ?, ?, ?, ?)').run(interaction.guild.id, 'unmute', target.id, interaction.user.id, reason);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🔊 Member Unmuted').setColor(0x57F287).addFields({ name: 'User', value: `${target.user.tag}`, inline: true }, { name: 'Reason', value: reason }).setTimestamp()] });
  },
};
