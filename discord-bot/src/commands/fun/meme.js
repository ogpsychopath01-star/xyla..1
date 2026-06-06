const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const subs = ['memes', 'dankmemes', 'me_irl', 'programmerhumor', 'gaming', 'TIHI', 'cursedcomments'];
module.exports = {
  data: new SlashCommandBuilder().setName('meme').setDescription('Get a random meme')
    .addStringOption(o => o.setName('subreddit').setDescription('Subreddit').addChoices(
      { name: 'Memes', value: 'memes' }, { name: 'Dank Memes', value: 'dankmemes' },
      { name: 'me_irl', value: 'me_irl' }, { name: 'Programmer Humor', value: 'programmerhumor' },
      { name: 'Gaming', value: 'gaming' }
    )),
  cooldown: 3,
  async execute(client, interaction) {
    const sub = interaction.options.getString('subreddit') || subs[Math.floor(Math.random() * subs.length)];
    await interaction.deferReply();
    try {
      const res = await fetch(`https://www.reddit.com/r/${sub}/random.json`);
      const data = await res.json();
      const post = data?.[0]?.data?.children?.[0]?.data;
      if (!post || !post.url) throw new Error('No post');
      if (!post.url.match(/\.(jpg|jpeg|png|gif|webp)/i)) throw new Error('No image');
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle(post.title.slice(0, 256)).setImage(post.url).setColor(0xFF6B6B).setFooter({ text: `r/${sub} | 👍 ${post.ups}` }).setURL(`https://reddit.com${post.permalink}`).setTimestamp()] });
    } catch { await interaction.editReply({ content: '❌ Could not fetch a meme. Try again!' }); }
  },
};
