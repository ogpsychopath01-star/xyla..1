const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('unban').setDescription('Unban a user')
    .addStringOption(o => o.setName('user_id').setDescription('User ID to unban').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason'))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  userPerms: ['BanMembers'], botPerms: ['BanMembers'], guildOnly: true,
  async execute(client, interaction) {
    const userId = interaction.options.getString('user_id');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const ban = await interaction.guild.bans.fetch(userId).catch(() => null);
    if (!ban) return interaction.reply({ content: '❌ That user is not banned.', ephemeral: true });
    await interaction.guild.members.unban(userId, reason);
    client.db.prepare('INSERT INTO mod_logs (guild_id, action, target_id, moderator_id, reason) VALUES (?, ?, ?, ?, ?)').run(interaction.guild.id, 'unban', userId, interaction.user.id, reason);
    const e = new EmbedBuilder().setTitle('✅ User Unbanned').setColor(0x57F287).addFields({ name: 'User', value: `${ban.user.tag}`, inline: true }, { name: 'Reason', value: reason }).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
