const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('levellb').setDescription('View the level leaderboard')
    .addIntegerOption(o => o.setName('page').setDescription('Page').setMinValue(1)),
  guildOnly: true, cooldown: 5,
  async execute(client, interaction) {
    const page = (interaction.options.getInteger('page') || 1) - 1;
    await interaction.deferReply();
    const perPage = 10;
    const top = client.db.prepare('SELECT user_id, level, xp, total_xp FROM levels WHERE guild_id = ? ORDER BY level DESC, xp DESC LIMIT ? OFFSET ?').all(interaction.guild.id, perPage, page * perPage);
    if (!top.length) return interaction.editReply({ content: page > 0 ? '❌ No more data.' : '❌ No level data yet!' });
    const lines = await Promise.all(top.map(async (r, i) => {
      const u = await client.users.fetch(r.user_id).catch(() => ({ username: 'Unknown User' }));
      const medals = ['🥇', '🥈', '🥉'];
      const prefix = page === 0 && i < 3 ? medals[i] : `**${page * perPage + i + 1}.**`;
      return `${prefix} ${u.username} — Level **${r.level}** (${(r.total_xp || 0).toLocaleString()} XP)`;
    }));
    await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('⬆️ Level Leaderboard').setDescription(lines.join('\n')).setColor(0x5865F2).setFooter({ text: `Page ${page + 1}` }).setTimestamp()] });
  },
};
