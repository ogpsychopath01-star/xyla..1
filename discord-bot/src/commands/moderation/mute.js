const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const ms = require('ms');
module.exports = {
  data: new SlashCommandBuilder().setName('mute').setDescription('Mute a member (timeout)')
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addStringOption(o => o.setName('duration').setDescription('Duration e.g. 10m, 1h (max 28d)').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  userPerms: ['ModerateMembers'], botPerms: ['ModerateMembers'], guildOnly: true, cooldown: 3,
  async execute(client, interaction) {
    const target = interaction.options.getMember('user');
    const duration = ms(interaction.options.getString('duration'));
    const reason = interaction.options.getString('reason') || 'No reason provided';
    if (!target) return interaction.reply({ content: '❌ Member not found.', ephemeral: true });
    if (!target.moderatable) return interaction.reply({ content: '❌ Cannot mute this user.', ephemeral: true });
    if (!duration || duration > ms('28d')) return interaction.reply({ content: '❌ Invalid duration (max 28d).', ephemeral: true });
    await target.timeout(duration, reason);
    client.db.prepare('INSERT INTO mod_logs (guild_id, action, target_id, moderator_id, reason, duration) VALUES (?, ?, ?, ?, ?, ?)').run(interaction.guild.id, 'mute', target.id, interaction.user.id, reason, duration);
    const e = new EmbedBuilder().setTitle('🔇 Member Muted').setColor(0xFEE75C)
      .addFields({ name: 'User', value: `${target.user.tag}`, inline: true }, { name: 'Duration', value: interaction.options.getString('duration'), inline: true }, { name: 'Reason', value: reason }).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
