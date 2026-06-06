const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const ms = require('ms');
module.exports = {
  data: new SlashCommandBuilder().setName('timeout').setDescription('Timeout a member')
    .addUserOption(o => o.setName('user').setDescription('User to timeout').setRequired(true))
    .addStringOption(o => o.setName('duration').setDescription('Duration e.g. 10m, 1h, 1d').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  userPerms: ['ModerateMembers'], botPerms: ['ModerateMembers'], guildOnly: true, cooldown: 3,
  async execute(client, interaction) {
    const target = interaction.options.getUser('user');
    const dur = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const duration = ms(dur);
    if (!duration || duration > ms('28d')) return interaction.reply({ content: '❌ Invalid duration. Max is 28 days.', ephemeral: true });
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);
    if (!member) return interaction.reply({ content: '❌ Member not found.', ephemeral: true });
    if (!member.moderatable) return interaction.reply({ content: '❌ I cannot timeout this user.', ephemeral: true });
    await member.timeout(duration, reason);
    client.db.prepare('INSERT INTO mod_logs (guild_id, action, target_id, moderator_id, reason, duration) VALUES (?, ?, ?, ?, ?, ?)').run(interaction.guild.id, 'timeout', target.id, interaction.user.id, reason, duration);
    const e = new EmbedBuilder().setTitle('⏱️ User Timed Out').setColor(0xFEE75C)
      .addFields({ name: 'User', value: `${target.tag}`, inline: true }, { name: 'Duration', value: dur, inline: true }, { name: 'Reason', value: reason }).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
