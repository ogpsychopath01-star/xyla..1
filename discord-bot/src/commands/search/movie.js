const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('movie').setDescription('Search for a movie or TV show')
    .addStringOption(o => o.setName('query').setDescription('Movie/show name').setRequired(true))
    .addStringOption(o => o.setName('type').setDescription('Type').addChoices({ name: 'Movie', value: 'movie' }, { name: 'TV Show', value: 'tv' })),
  cooldown: 3,
  async execute(client, interaction) {
    const query = interaction.options.getString('query');
    const type = interaction.options.getString('type') || 'movie';
    const apiKey = process.env.TMDB_API_KEY;
    await interaction.deferReply();
    if (!apiKey) {
      // fallback to open-movie-database
      try {
        const res = await fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(query)}&type=${type === 'tv' ? 'series' : 'movie'}&apikey=trilogy`);
        const data = await res.json();
        if (data.Response !== 'True') return interaction.editReply({ content: `❌ No results for **${query}**\n*Tip: Add a TMDB_API_KEY in .env for better results.*` });
        const item = data.Search[0];
        const detail = await (await fetch(`https://www.omdbapi.com/?i=${item.imdbID}&apikey=trilogy`)).json();
        const e = new EmbedBuilder().setTitle(`🎬 ${detail.Title} (${detail.Year})`).setDescription(detail.Plot?.slice(0, 400) || 'No description').setThumbnail(detail.Poster !== 'N/A' ? detail.Poster : null)
          .addFields({ name: '⭐ Rating', value: detail.imdbRating || 'N/A', inline: true }, { name: '🎭 Genre', value: detail.Genre || 'N/A', inline: true }, { name: '⏱️ Runtime', value: detail.Runtime || 'N/A', inline: true }, { name: '🎬 Director', value: detail.Director || 'N/A', inline: true }).setColor(0xFF6B6B).setTimestamp();
        return interaction.editReply({ embeds: [e] });
      } catch { return interaction.editReply({ content: `❌ Could not fetch movie info.` }); }
    }
    try {
      const res = await fetch(`https://api.themoviedb.org/3/search/${type}?query=${encodeURIComponent(query)}&api_key=${apiKey}`);
      const data = await res.json();
      const item = data.results?.[0];
      if (!item) return interaction.editReply({ content: `❌ No results.` });
      const title = item.title || item.name;
      const date = item.release_date || item.first_air_date;
      const e = new EmbedBuilder().setTitle(`🎬 ${title} (${date?.slice(0, 4) || '?'})`).setDescription(item.overview?.slice(0, 400) || 'No description').setThumbnail(item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : null)
        .addFields({ name: '⭐ Rating', value: `${item.vote_average?.toFixed(1)}/10`, inline: true }, { name: '🗳️ Votes', value: `${item.vote_count?.toLocaleString()}`, inline: true }, { name: '📅 Date', value: date || 'Unknown', inline: true }).setColor(0xFF6B6B).setTimestamp();
      await interaction.editReply({ embeds: [e] });
    } catch { await interaction.editReply({ content: '❌ TMDB API error.' }); }
  },
};
