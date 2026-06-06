const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('warn').setDescription('Warn a member')
    .addUserOption(o => o.setName('user').setDescription('User to warn').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  userPerms: ['ModerateMembers'], guildOnly: true, cooldown: 3,
  async execute(client, interaction) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason');
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);
    if (!member) return interaction.reply({ content: '❌ Member not found.', ephemeral: true });
    client.db.prepare('INSERT INTO warnings (guild_id, user_id, moderator_id, reason) VALUES (?, ?, ?, ?)').run(interaction.guild.id, target.id, interaction.user.id, reason);
    const warnCount = client.db.prepare('SELECT COUNT(*) as count FROM warnings WHERE guild_id = ? AND user_id = ?').get(interaction.guild.id, target.id).count;
    await target.send({ embeds: [new EmbedBuilder().setTitle(`⚠️ Warning in ${interaction.guild.name}`).setDescription(`**Reason:** ${reason}\n**Total Warnings:** ${warnCount}`).setColor(0xFEE75C)] }).catch(() => {});
    const e = new EmbedBuilder().setTitle('⚠️ Member Warned').setColor(0xFEE75C)
      .addFields({ name: 'User', value: `${target.tag}`, inline: true }, { name: 'Warnings', value: `${warnCount}`, inline: true }, { name: 'Reason', value: reason }).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
