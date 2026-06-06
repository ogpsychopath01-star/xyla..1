const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('softban').setDescription('Ban and immediately unban (clears messages)')
    .addUserOption(o => o.setName('user').setDescription('User to softban').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason'))
    .addIntegerOption(o => o.setName('days').setDescription('Days of messages to delete (1-7)').setMinValue(1).setMaxValue(7))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  userPerms: ['BanMembers'], botPerms: ['BanMembers'], guildOnly: true,
  async execute(client, interaction) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'Softban';
    const days = interaction.options.getInteger('days') ?? 1;
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);
    if (member && !member.bannable) return interaction.reply({ content: '❌ Cannot ban this user.', ephemeral: true });
    await interaction.guild.members.ban(target, { reason, deleteMessageDays: days });
    await interaction.guild.members.unban(target, 'Softban — auto unban');
    client.db.prepare('INSERT INTO mod_logs (guild_id, action, target_id, moderator_id, reason) VALUES (?, ?, ?, ?, ?)').run(interaction.guild.id, 'softban', target.id, interaction.user.id, reason);
    const e = new EmbedBuilder().setTitle('🔨 User Softbanned').setColor(0xFEE75C).addFields({ name: 'User', value: `${target.tag}`, inline: true }, { name: 'Reason', value: reason }).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
