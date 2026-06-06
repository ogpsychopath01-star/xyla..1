const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('lyrics').setDescription('Get lyrics for a song')
    .addStringOption(o => o.setName('song').setDescription('Song name (leave empty for current)')),
  guildOnly: true, cooldown: 5,
  async execute(client, interaction) {
    await interaction.deferReply();
    let query = interaction.options.getString('song');
    if (!query) {
      const queue = client.music.get(interaction.guild.id);
      if (!queue?.playing) return interaction.editReply({ content: '❌ No song playing and no query provided.' });
      query = queue.songs[queue.currentIndex]?.title || '';
    }
    try {
      const res = await fetch(`https://api.lyrics.ovh/v1/${encodeURIComponent(query.split(' ').slice(0, 2).join('/'))}/${encodeURIComponent(query.split(' ').slice(2).join(' ') || query)}`);
      const data = await res.json();
      if (!data.lyrics) throw new Error('Not found');
      const lyrics = data.lyrics.slice(0, 4000);
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle(`🎤 ${query}`).setDescription(lyrics).setColor(0xFF6B6B).setTimestamp()] });
    } catch {
      await interaction.editReply({ content: `❌ Lyrics not found for **${query}**. Try a different search.` });
    }
  },
};
