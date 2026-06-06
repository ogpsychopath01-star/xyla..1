const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('anime').setDescription('Search for an anime')
    .addStringOption(o => o.setName('query').setDescription('Anime name').setRequired(true)),
  cooldown: 3,
  async execute(client, interaction) {
    const query = interaction.options.getString('query');
    await interaction.deferReply();
    try {
      const res = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=1`);
      const data = await res.json();
      const a = data.data?.[0];
      if (!a) return interaction.editReply({ content: `❌ No results for **${query}**` });
      const e = new EmbedBuilder().setTitle(`🌸 ${a.title} (${a.title_english || a.title_japanese || ''})`).setDescription(a.synopsis?.slice(0, 600) || 'No synopsis').setURL(a.url).setThumbnail(a.images?.jpg?.image_url || null)
        .addFields(
          { name: '⭐ Score', value: `${a.score || 'N/A'}/10`, inline: true },
          { name: '📺 Episodes', value: `${a.episodes || '?'}`, inline: true },
          { name: '📅 Status', value: a.status || 'Unknown', inline: true },
          { name: '🎭 Genres', value: a.genres?.map(g => g.name).join(', ') || 'None', inline: true },
          { name: '📌 Type', value: a.type || 'Unknown', inline: true },
          { name: '🏆 Rank', value: `#${a.rank || '?'}`, inline: true },
          { name: '🗓️ Aired', value: a.aired?.string || 'Unknown', inline: false },
        ).setColor(0xFF69B4).setTimestamp();
      await interaction.editReply({ embeds: [e] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
