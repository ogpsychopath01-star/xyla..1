const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('ecolb').setDescription('Economy leaderboard')
    .addStringOption(o => o.setName('type').setDescription('Type').addChoices({ name: 'Wallet', value: 'wallet' }, { name: 'Bank', value: 'bank' }, { name: 'Net Worth', value: 'net' })),
  guildOnly: true, cooldown: 5,
  async execute(client, interaction) {
    const type = interaction.options.getString('type') || 'net';
    await interaction.deferReply();
    const order = type === 'net' ? 'wallet + bank' : type;
    const top = client.db.prepare(`SELECT user_id, wallet, bank FROM economy WHERE guild_id = ? ORDER BY ${order} DESC LIMIT 10`).all(interaction.guild.id);
    if (!top.length) return interaction.editReply({ content: '❌ No economy data yet.' });
    const lines = top.map(async (r, i) => {
      const u = await client.users.fetch(r.user_id).catch(() => ({ username: 'Unknown' }));
      const val = type === 'net' ? r.wallet + r.bank : r[type];
      return `**${i + 1}.** ${u.username} — **${val.toLocaleString()}** coins`;
    });
    const resolved = await Promise.all(lines);
    await interaction.editReply({ embeds: [new EmbedBuilder().setTitle(`💰 Economy Leaderboard — ${type === 'net' ? 'Net Worth' : type}`).setDescription(resolved.join('\n')).setColor(0xFFD700).setTimestamp()] });
  },
};
