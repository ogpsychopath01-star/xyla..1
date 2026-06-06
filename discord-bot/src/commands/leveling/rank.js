const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
function xpForLevel(lvl) { return 5 * lvl * lvl + 50 * lvl + 100; }
module.exports = {
  data: new SlashCommandBuilder().setName('rank').setDescription('View your or someone\'s rank card')
    .addUserOption(o => o.setName('user').setDescription('User to check')),
  async execute(client, interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const member = interaction.guild?.members.cache.get(target.id);
    const data = client.db.prepare('SELECT * FROM levels WHERE user_id = ? AND guild_id = ?').get(target.id, interaction.guild?.id || 'global');
    if (!data) return interaction.reply({ content: `❌ ${target.username} has no XP yet!`, ephemeral: true });
    const needed = xpForLevel(data.level + 1);
    const pct = Math.floor((data.xp / needed) * 100);
    const bar = '█'.repeat(Math.floor(pct / 5)) + '░'.repeat(20 - Math.floor(pct / 5));
    const rank = interaction.guild ? client.db.prepare('SELECT COUNT(*) as r FROM levels WHERE guild_id = ? AND (level > ? OR (level = ? AND xp > ?))').get(interaction.guild.id, data.level, data.level, data.xp)?.r + 1 : null;
    const e = new EmbedBuilder().setAuthor({ name: target.username, iconURL: target.displayAvatarURL() })
      .setTitle('📊 Rank Card')
      .addFields(
        { name: '🏆 Rank', value: rank ? `#${rank}`, inline: true },
        { name: '⬆️ Level', value: `${data.level}`, inline: true },
        { name: '✨ Total XP', value: `${data.total_xp?.toLocaleString() || 0}`, inline: true },
        { name: '📈 Progress', value: `\`${bar}\` ${pct}%\n${data.xp.toLocaleString()} / ${needed.toLocaleString()} XP` },
      ).setThumbnail(target.displayAvatarURL({ size: 256 })).setColor(member?.displayHexColor || 0x5865F2).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
