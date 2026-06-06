const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('invitelb').setDescription('Invite leaderboard'),
  guildOnly: true, cooldown: 5,
  async execute(client, interaction) {
    await interaction.deferReply();
    const top = client.db.prepare('SELECT user_id, regular, bonus, leaves, fakes FROM invite_tracking WHERE guild_id = ? ORDER BY (regular + bonus) DESC LIMIT 10').all(interaction.guild.id);
    if (!top.length) return interaction.editReply({ content: '❌ No invite data yet.' });
    const lines = await Promise.all(top.map(async (r, i) => {
      const u = await client.users.fetch(r.user_id).catch(() => ({ username: 'Unknown' }));
      const total = r.regular + r.bonus;
      return `**${i + 1}.** ${u.username} — **${total}** invites (${r.regular} regular, ${r.bonus} bonus, −${r.leaves} left)`;
    }));
    await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('📨 Invite Leaderboard').setDescription(lines.join('\n')).setColor(0x5865F2).setTimestamp()] });
  },
};
