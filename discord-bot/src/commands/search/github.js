const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('github').setDescription('Search GitHub for a user or repository')
    .addStringOption(o => o.setName('type').setDescription('Search type').setRequired(true).addChoices({ name: 'User/Org', value: 'user' }, { name: 'Repository', value: 'repo' }))
    .addStringOption(o => o.setName('query').setDescription('Username or owner/repo').setRequired(true)),
  cooldown: 5,
  async execute(client, interaction) {
    const type = interaction.options.getString('type');
    const query = interaction.options.getString('query');
    await interaction.deferReply();
    try {
      if (type === 'user') {
        const res = await fetch(`https://api.github.com/users/${query}`, { headers: { 'User-Agent': 'XylaBot' } });
        if (!res.ok) return interaction.editReply({ content: `❌ User not found: ${query}` });
        const u = await res.json();
        const e = new EmbedBuilder().setTitle(`🐙 ${u.name || u.login}`).setURL(u.html_url).setThumbnail(u.avatar_url)
          .setDescription(u.bio || 'No bio')
          .addFields(
            { name: '📦 Repos', value: `${u.public_repos}`, inline: true }, { name: '👥 Followers', value: `${u.followers}`, inline: true },
            { name: '📍 Location', value: u.location || 'Unknown', inline: true }, { name: '🏢 Company', value: u.company || 'None', inline: true },
            { name: '🐦 Twitter', value: u.twitter_username ? `@${u.twitter_username}` : 'None', inline: true },
            { name: '📅 Joined', value: `<t:${Math.floor(new Date(u.created_at).getTime() / 1000)}:R>`, inline: true },
          ).setColor(0x24292E).setTimestamp();
        return interaction.editReply({ embeds: [e] });
      }
      const res = await fetch(`https://api.github.com/repos/${query}`, { headers: { 'User-Agent': 'XylaBot' } });
      if (!res.ok) return interaction.editReply({ content: `❌ Repo not found: ${query}` });
      const r = await res.json();
      const e = new EmbedBuilder().setTitle(`📁 ${r.full_name}`).setURL(r.html_url).setDescription(r.description || 'No description')
        .addFields(
          { name: '⭐ Stars', value: `${r.stargazers_count.toLocaleString()}`, inline: true }, { name: '🍴 Forks', value: `${r.forks_count.toLocaleString()}`, inline: true },
          { name: '👁️ Watchers', value: `${r.watchers_count.toLocaleString()}`, inline: true }, { name: '📋 Language', value: r.language || 'Unknown', inline: true },
          { name: '🐛 Issues', value: `${r.open_issues_count}`, inline: true }, { name: '📜 License', value: r.license?.name || 'None', inline: true },
          { name: '📅 Created', value: `<t:${Math.floor(new Date(r.created_at).getTime() / 1000)}:R>`, inline: true },
          { name: '🔄 Updated', value: `<t:${Math.floor(new Date(r.updated_at).getTime() / 1000)}:R>`, inline: true },
        ).setColor(0x24292E).setTimestamp();
      await interaction.editReply({ embeds: [e] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
