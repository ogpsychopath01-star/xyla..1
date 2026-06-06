const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('profile').setDescription('View a user\'s Xyla profile')
    .addUserOption(o => o.setName('user').setDescription('User')),
  async execute(client, interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const member = interaction.guild?.members.cache.get(target.id);
    const level = client.db.prepare('SELECT level, xp, total_xp FROM levels WHERE user_id = ? AND guild_id = ?').get(target.id, interaction.guild?.id || 'global');
    const eco = client.db.prepare('SELECT wallet, bank FROM economy WHERE user_id = ? AND guild_id = ?').get(target.id, interaction.guild?.id || 'global');
    const bio = client.db.prepare('SELECT bio FROM user_config WHERE user_id = ?').get(target.id)?.bio;
    const warns = client.db.prepare('SELECT COUNT(*) as c FROM warns WHERE user_id = ? AND guild_id = ?').get(target.id, interaction.guild?.id || 'global')?.c || 0;
    const e = new EmbedBuilder().setTitle(`👤 ${target.username}'s Profile`).setThumbnail(target.displayAvatarURL({ size: 256 }))
      .setDescription(bio ? `*${bio}*` : '*No bio set — use `/bio set` to add one!*')
      .addFields(
        { name: '⬆️ Level', value: level ? `${level.level} (${(level.total_xp || 0).toLocaleString()} XP)` : 'Unranked', inline: true },
        { name: '💰 Net Worth', value: eco ? `${(eco.wallet + eco.bank).toLocaleString()} coins` : '0 coins', inline: true },
        { name: '⚠️ Warns', value: `${warns}`, inline: true },
        { name: '🎭 Roles', value: member ? `${member.roles.cache.size - 1}` : 'N/A', inline: true },
        { name: '📅 Joined Discord', value: `<t:${Math.floor(target.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '📥 Joined Server', value: member ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : 'N/A', inline: true },
      ).setColor(member?.displayHexColor || 0x5865F2).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
