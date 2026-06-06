const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const playdl = require('play-dl');
const { msToTime } = require('../../utils/format');
module.exports = {
  data: new SlashCommandBuilder().setName('playlist').setDescription('Play or manage saved playlists')
    .addSubcommand(s => s.setName('play').setDescription('Play a YouTube playlist URL').addStringOption(o => o.setName('url').setDescription('YouTube Playlist URL').setRequired(true)))
    .addSubcommand(s => s.setName('save').setDescription('Save current queue as playlist').addStringOption(o => o.setName('name').setDescription('Playlist name').setRequired(true)))
    .addSubcommand(s => s.setName('load').setDescription('Load a saved playlist').addStringOption(o => o.setName('name').setDescription('Playlist name').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('List saved playlists'))
    .addSubcommand(s => s.setName('delete').setDescription('Delete a saved playlist').addStringOption(o => o.setName('name').setDescription('Playlist name').setRequired(true))),
  guildOnly: true, cooldown: 3,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const vc = interaction.member?.voice?.channel;
    await interaction.deferReply();
    if (sub === 'play') {
      if (!vc) return interaction.editReply({ content: '❌ Join a voice channel first!' });
      const url = interaction.options.getString('url');
      try {
        const pl = await playdl.playlist_info(url, { incomplete: true });
        const songs = (pl.videos || []).slice(0, 100).map(v => ({ url: v.url, title: v.title, duration: (v.durationInSec || 0) * 1000, thumbnail: v.thumbnails?.[0]?.url || '', author: v.channel?.name || 'Unknown', requestedBy: interaction.user.toString() }));
        const playCmd = client.commands.get('play');
        const queue = await playCmd.initQueue(client, interaction.guild, vc, interaction.channel);
        const wasEmpty = !queue.songs.length;
        queue.songs.push(...songs);
        await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('📋 Playlist Loaded').setDescription(`**${pl.title || 'Playlist'}** — Added **${songs.length}** songs`).setColor(0xFF6B6B).setTimestamp()] });
        if (wasEmpty) { queue.currentIndex = 0; await playCmd.playNext(client, interaction.guild.id); }
      } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
    }
    if (sub === 'save') {
      const name = interaction.options.getString('name');
      const queue = client.music.get(interaction.guild.id);
      if (!queue?.songs.length) return interaction.editReply({ content: '❌ Queue is empty!' });
      const songsJson = JSON.stringify(queue.songs);
      try {
        client.db.prepare('INSERT OR REPLACE INTO saved_playlists (user_id, name, songs) VALUES (?, ?, ?)').run(interaction.user.id, name, songsJson);
        await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('✅ Playlist Saved').setColor(0x57F287).setDescription(`Saved **${queue.songs.length}** songs as **${name}**`).setTimestamp()] });
      } catch { await interaction.editReply({ content: '❌ Failed to save playlist.' }); }
    }
    if (sub === 'load') {
      if (!vc) return interaction.editReply({ content: '❌ Join a voice channel first!' });
      const name = interaction.options.getString('name');
      const saved = client.db.prepare('SELECT songs FROM saved_playlists WHERE user_id = ? AND name = ?').get(interaction.user.id, name);
      if (!saved) return interaction.editReply({ content: `❌ No playlist named **${name}** found.` });
      const songs = JSON.parse(saved.songs);
      const playCmd = client.commands.get('play');
      const queue = await playCmd.initQueue(client, interaction.guild, vc, interaction.channel);
      const wasEmpty = !queue.songs.length;
      queue.songs.push(...songs);
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('✅ Playlist Loaded').setColor(0xFF6B6B).setDescription(`Loaded **${songs.length}** songs from **${name}**`).setTimestamp()] });
      if (wasEmpty) { queue.currentIndex = 0; await playCmd.playNext(client, interaction.guild.id); }
    }
    if (sub === 'list') {
      const playlists = client.db.prepare('SELECT name, songs FROM saved_playlists WHERE user_id = ?').all(interaction.user.id);
      if (!playlists.length) return interaction.editReply({ content: '❌ No saved playlists.' });
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('🎵 Your Playlists').setColor(0xFF6B6B).setDescription(playlists.map(p => `**${p.name}** — ${JSON.parse(p.songs).length} songs`).join('\n')).setTimestamp()] });
    }
    if (sub === 'delete') {
      const name = interaction.options.getString('name');
      client.db.prepare('DELETE FROM saved_playlists WHERE user_id = ? AND name = ?').run(interaction.user.id, name);
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('🗑️ Playlist Deleted').setColor(0xED4245).setDescription(`Deleted playlist **${name}**`).setTimestamp()] });
    }
  },
};
