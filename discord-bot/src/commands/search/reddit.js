const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('reddit').setDescription('Search or browse Reddit')
    .addStringOption(o => o.setName('subreddit').setDescription('Subreddit name (without r/)').setRequired(true))
    .addStringOption(o => o.setName('sort').setDescription('Sort').addChoices({ name: 'Hot', value: 'hot' }, { name: 'New', value: 'new' }, { name: 'Top', value: 'top' }, { name: 'Rising', value: 'rising' })),
  cooldown: 5,
  async execute(client, interaction) {
    const subreddit = interaction.options.getString('subreddit').replace(/^r\//, '');
    const sort = interaction.options.getString('sort') || 'hot';
    await interaction.deferReply();
    try {
      const res = await fetch(`https://www.reddit.com/r/${subreddit}/${sort}.json?limit=10`);
      if (!res.ok) return interaction.editReply({ content: `❌ Subreddit **r/${subreddit}** not found.` });
      const data = await res.json();
      const posts = data.data?.children?.filter(p => !p.data.over_18).slice(0, 5);
      if (!posts?.length) return interaction.editReply({ content: `❌ No posts found in **r/${subreddit}**` });
      const desc = posts.map((p, i) => `**${i + 1}.** [${p.data.title.slice(0, 80)}](https://reddit.com${p.data.permalink})\n👍 ${p.data.ups.toLocaleString()} · 💬 ${p.data.num_comments} comments`).join('\n\n');
      const e = new EmbedBuilder().setTitle(`📱 r/${subreddit} — ${sort}`).setDescription(desc).setColor(0xFF6314).setURL(`https://reddit.com/r/${subreddit}`).setFooter({ text: `Sorted by: ${sort}` }).setTimestamp();
      const top = posts[0].data;
      if (top.url?.match(/\.(jpg|jpeg|png|gif|webp)/i)) e.setImage(top.url);
      await interaction.editReply({ embeds: [e] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
