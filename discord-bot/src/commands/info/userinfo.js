const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('userinfo').setDescription('View info about a user')
    .addUserOption(o => o.setName('user').setDescription('User to inspect')),
  async execute(client, interaction) {
    const user = interaction.options.getUser('user') || interaction.user;
    const member = interaction.guild?.members.cache.get(user.id);
    await user.fetch();
    const badges = user.flags?.toArray() || [];
    const e = new EmbedBuilder().setTitle(`👤 ${user.tag}`)
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .setImage(user.bannerURL({ size: 1024 }) || null)
      .addFields(
        { name: '🆔 User ID', value: user.id, inline: true },
        { name: '🤖 Bot', value: user.bot ? 'Yes' : 'No', inline: true },
        { name: '📅 Account Created', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true },
      );
    if (member) {
      e.addFields(
        { name: '📥 Joined Server', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
        { name: '🎨 Nickname', value: member.nickname || 'None', inline: true },
        { name: '🎭 Highest Role', value: `${member.roles.highest}`, inline: true },
        { name: '🔑 Key Perms', value: member.permissions.toArray().filter(p => ['Administrator','ManageGuild','ManageChannels','ManageRoles','BanMembers','KickMembers'].includes(p)).join(', ') || 'None', inline: false },
        { name: `🎭 Roles [${member.roles.cache.size - 1}]`, value: member.roles.cache.filter(r => r.id !== interaction.guild.id).sort((a, b) => b.position - a.position).map(r => `${r}`).slice(0, 20).join(', ') || 'None', inline: false },
      );
      e.setColor(member.displayHexColor || 0x5865F2);
    }
    if (badges.length) e.addFields({ name: '🏅 Badges', value: badges.join(', '), inline: false });
    e.setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
