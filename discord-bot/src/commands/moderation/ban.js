const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('ban').setDescription('Ban a user from the server')
    .addUserOption(o => o.setName('user').setDescription('User to ban').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason for the ban'))
    .addIntegerOption(o => o.setName('days').setDescription('Days of messages to delete (0-7)').setMinValue(0).setMaxValue(7))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  userPerms: ['BanMembers'], botPerms: ['BanMembers'], guildOnly: true, cooldown: 3,
  async execute(client, interaction) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const days = interaction.options.getInteger('days') ?? 0;
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);
    if (member) {
      if (!member.bannable) return interaction.reply({ content: '❌ I cannot ban this user.', ephemeral: true });
      if (member.roles.highest.position >= interaction.member.roles.highest.position && interaction.user.id !== interaction.guild.ownerId)
        return interaction.reply({ content: '❌ You cannot ban someone with a higher or equal role.', ephemeral: true });
    }
    try {
      await target.send({ embeds: [new EmbedBuilder().setTitle(`Banned from ${interaction.guild.name}`).setDescription(`**Reason:** ${reason}`).setColor(0xED4245)] }).catch(() => {});
      await interaction.guild.members.ban(target, { reason, deleteMessageDays: days });
      client.db.prepare('INSERT INTO mod_logs (guild_id, action, target_id, moderator_id, reason) VALUES (?, ?, ?, ?, ?)').run(interaction.guild.id, 'ban', target.id, interaction.user.id, reason);
      const e = new EmbedBuilder().setTitle('🔨 User Banned').setColor(0xED4245)
        .addFields({ name: 'User', value: `${target.tag} (${target.id})`, inline: true }, { name: 'Moderator', value: `${interaction.user.tag}`, inline: true }, { name: 'Reason', value: reason }).setTimestamp();
      await interaction.reply({ embeds: [e] });
      await logAction(client, interaction.guild, e);
    } catch (e) { interaction.reply({ content: `❌ Failed to ban: ${e.message}`, ephemeral: true }); }
  },
};
async function logAction(client, guild, embed) {
  const cfg = client.db.prepare('SELECT * FROM log_config WHERE guild_id = ?').get(guild.id);
  if (cfg?.channel_id && cfg.member_ban) {
    const ch = guild.channels.cache.get(cfg.channel_id);
    if (ch) await ch.send({ embeds: [embed] }).catch(() => {});
  }
}
