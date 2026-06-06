const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('wikipedia').setDescription('Search Wikipedia')
    .addStringOption(o => o.setName('query').setDescription('Search query').setRequired(true)),
  cooldown: 3,
  async execute(client, interaction) {
    const query = interaction.options.getString('query');
    await interaction.deferReply();
    try {
      const searchRes = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`);
      const data = await searchRes.json();
      if (data.type === 'disambiguation' || !data.extract) {
        const altRes = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&srlimit=1`);
        const altData = await altRes.json();
        const title = altData.query?.search?.[0]?.title;
        if (!title) return interaction.editReply({ content: `❌ No results for **${query}**` });
        const res2 = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);
        const d2 = await res2.json();
        return interaction.editReply({ embeds: [new EmbedBuilder().setTitle(d2.title).setDescription(d2.extract?.slice(0, 1000) || 'No description available.').setURL(d2.content_urls?.desktop?.page || '').setThumbnail(d2.thumbnail?.source || null).setColor(0x5865F2).setTimestamp()] });
      }
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle(data.title).setDescription(data.extract?.slice(0, 1000) || 'No description available.').setURL(data.content_urls?.desktop?.page || '').setThumbnail(data.thumbnail?.source || null).setColor(0x5865F2).setFooter({ text: 'Wikipedia' }).setTimestamp()] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
