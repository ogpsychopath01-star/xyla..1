const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('kick').setDescription('Kick a user from the server')
    .addUserOption(o => o.setName('user').setDescription('User to kick').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason for the kick'))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
  userPerms: ['KickMembers'], botPerms: ['KickMembers'], guildOnly: true, cooldown: 3,
  async execute(client, interaction) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);
    if (!member) return interaction.reply({ content: '❌ Member not found.', ephemeral: true });
    if (!member.kickable) return interaction.reply({ content: '❌ I cannot kick this user.', ephemeral: true });
    if (member.roles.highest.position >= interaction.member.roles.highest.position && interaction.user.id !== interaction.guild.ownerId)
      return interaction.reply({ content: '❌ You cannot kick someone with a higher or equal role.', ephemeral: true });
    try {
      await target.send({ embeds: [new EmbedBuilder().setTitle(`Kicked from ${interaction.guild.name}`).setDescription(`**Reason:** ${reason}`).setColor(0xFEE75C)] }).catch(() => {});
      await member.kick(reason);
      client.db.prepare('INSERT INTO mod_logs (guild_id, action, target_id, moderator_id, reason) VALUES (?, ?, ?, ?, ?)').run(interaction.guild.id, 'kick', target.id, interaction.user.id, reason);
      const e = new EmbedBuilder().setTitle('👢 User Kicked').setColor(0xFEE75C)
        .addFields({ name: 'User', value: `${target.tag} (${target.id})`, inline: true }, { name: 'Moderator', value: `${interaction.user.tag}`, inline: true }, { name: 'Reason', value: reason }).setTimestamp();
      await interaction.reply({ embeds: [e] });
    } catch (e) { interaction.reply({ content: `❌ Failed to kick: ${e.message}`, ephemeral: true }); }
  },
};
