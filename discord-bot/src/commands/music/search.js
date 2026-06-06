const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const playdl = require('play-dl');
const { msToTime } = require('../../utils/format');
module.exports = {
  data: new SlashCommandBuilder().setName('search').setDescription('Search YouTube and pick a song')
    .addStringOption(o => o.setName('query').setDescription('Search term').setRequired(true)),
  guildOnly: true, cooldown: 3,
  async execute(client, interaction) {
    const query = interaction.options.getString('query');
    await interaction.deferReply();
    try {
      const results = await playdl.search(query, { source: { youtube: 'video' }, limit: 10 });
      if (!results.length) return interaction.editReply({ content: '❌ No results found.' });
      const e = new EmbedBuilder().setTitle(`🔍 Search: ${query}`)
        .setDescription(results.map((v, i) => `**${i + 1}.** [${v.title}](${v.url}) \`${msToTime(v.durationInSec * 1000)}\` — ${v.channel?.name}`).join('\n'))
        .setColor(0xFF6B6B).setFooter({ text: 'Select a song below' }).setTimestamp();
      const menu = new StringSelectMenuBuilder().setCustomId('music_search_' + interaction.user.id).setPlaceholder('Pick a song to play').addOptions(
        results.map((v, i) => ({ label: v.title.slice(0, 99), value: v.url, description: `${msToTime(v.durationInSec * 1000)} — ${v.channel?.name?.slice(0, 50) || ''}` }))
      );
      const row = new ActionRowBuilder().addComponents(menu);
      const msg = await interaction.editReply({ embeds: [e], components: [row] });
      const filter = i => i.customId === 'music_search_' + interaction.user.id && i.user.id === interaction.user.id;
      try {
        const sel = await msg.awaitMessageComponent({ filter, time: 30_000 });
        await sel.deferUpdate();
        const selectedUrl = sel.values[0];
        const picked = results.find(r => r.url === selectedUrl);
        const vc = interaction.member?.voice?.channel;
        if (!vc) { await interaction.editReply({ content: '❌ Join a voice channel to play!', components: [] }); return; }
        const playCmd = client.commands.get('play');
        if (playCmd) {
          const song = { url: selectedUrl, title: picked?.title || 'Unknown', duration: (picked?.durationInSec || 0) * 1000, thumbnail: picked?.thumbnails?.[0]?.url || '', author: picked?.channel?.name || 'Unknown', requestedBy: interaction.user.toString() };
          const queue = await playCmd.initQueue(client, interaction.guild, vc, interaction.channel);
          const wasEmpty = !queue.songs.length;
          queue.songs.push(song);
          await interaction.editReply({ embeds: [new EmbedBuilder().setTitle(wasEmpty ? '🎵 Now Playing' : '✅ Queued').setDescription(`**[${song.title}](${song.url})**`).setColor(0xFF6B6B).setTimestamp()], components: [] });
          if (wasEmpty) { queue.currentIndex = 0; await playCmd.playNext(client, interaction.guild.id); }
        }
      } catch { await interaction.editReply({ content: '⏰ Selection timed out.', components: [] }); }
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
