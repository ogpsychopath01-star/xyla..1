const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus, VoiceConnectionStatus, entersState } = require('@discordjs/voice');
const playdl = require('play-dl');
const { msToTime } = require('../../utils/format');

// ─── Stream helper (THE FIX — uses play-dl, NOT ytdl-core) ───────────────────
async function getStream(url, title) {
  const strategies = [
    async () => playdl.stream(url, { discordPlayerCompatibility: true }),
    async () => {
      const res = await playdl.search(title, { source: { youtube: 'video' }, limit: 5 });
      for (const r of res) {
        if (r.url === url) continue;
        try { return await playdl.stream(r.url, { discordPlayerCompatibility: true }); } catch {}
      }
      throw new Error('no results');
    },
  ];
  for (const fn of strategies) { try { return await fn(); } catch {} }
  throw new Error('All stream strategies failed');
}

// ─── Queue setup ──────────────────────────────────────────────────────────────
async function initQueue(client, guild, voiceChannel, textChannel) {
  if (client.music.has(guild.id)) {
    const q = client.music.get(guild.id);
    q.textChannel = textChannel;
    return q;
  }
  const player = createAudioPlayer();
  const connection = joinVoiceChannel({ channelId: voiceChannel.id, guildId: guild.id, adapterCreator: guild.voiceAdapterCreator, selfDeaf: true });
  connection.subscribe(player);

  const queue = { songs: [], currentIndex: 0, playing: false, loop: 'none', volume: 75, voiceChannelId: voiceChannel.id, textChannel, connection, player, paused: false, autoplay: false };
  client.music.set(guild.id, queue);

  connection.on(VoiceConnectionStatus.Disconnected, async () => {
    try { await Promise.race([entersState(connection, VoiceConnectionStatus.Signalling, 5_000), entersState(connection, VoiceConnectionStatus.Connecting, 5_000)]); }
    catch { connection.destroy(); client.music.delete(guild.id); }
  });

  player.on(AudioPlayerStatus.Idle, () => playNext(client, guild.id));
  player.on('error', () => { setTimeout(() => playNext(client, guild.id), 1000); });
  return queue;
}

// ─── Core play-next ───────────────────────────────────────────────────────────
async function playNext(client, guildId) {
  const queue = client.music.get(guildId);
  if (!queue) return;

  if (queue.loop === 'song') {
    // repeat current index unchanged
  } else if (queue.loop === 'queue') {
    queue.currentIndex = (queue.currentIndex + 1) % (queue.songs.length || 1);
  } else {
    queue.currentIndex++;
  }

  if (queue.currentIndex >= queue.songs.length) {
    queue.playing = false;
    queue.textChannel?.send({ embeds: [new EmbedBuilder().setTitle('✅ Queue Ended').setDescription('All songs have been played!').setColor(0x57F287).setTimestamp()] }).catch(() => {});
    setTimeout(() => { if (!client.music.get(guildId)?.playing) { queue.connection?.destroy(); client.music.delete(guildId); } }, 300_000);
    return;
  }

  const song = queue.songs[queue.currentIndex];
  if (!song) return;

  try {
    const stream = await getStream(song.url, song.title);
    const resource = createAudioResource(stream.stream, { inputType: stream.type, inlineVolume: true });
    resource.volume?.setVolumeLogarithmic(queue.volume / 100);
    queue.player.play(resource);
    queue.resource = resource;
    queue.playing = true;
    queue.paused = false;

    const e = new EmbedBuilder().setTitle('🎵 Now Playing').setDescription(`**[${song.title}](${song.url})**`)
      .addFields({ name: 'Duration', value: msToTime(song.duration), inline: true }, { name: 'Author', value: song.author || 'Unknown', inline: true }, { name: 'Requested by', value: song.requestedBy, inline: true })
      .setThumbnail(song.thumbnail || null).setColor(0xFF6B6B).setFooter({ text: `Volume: ${queue.volume}% | Loop: ${queue.loop} | Queue: ${queue.songs.length} songs` }).setTimestamp();
    queue.textChannel?.send({ embeds: [e] }).catch(() => {});
  } catch {
    queue.textChannel?.send(`⏭️ Could not play **${song.title}** — skipping.`).catch(() => {});
    queue.currentIndex++;
    if (queue.currentIndex < queue.songs.length) await playNext(client, guildId);
    else { queue.playing = false; queue.connection?.destroy(); client.music.delete(guildId); }
  }
}

// ─── Song resolver ────────────────────────────────────────────────────────────
async function resolveSongs(query, requestedBy) {
  if (query.startsWith('http')) {
    const type = await playdl.validate(query);
    if (type === 'yt_video') {
      const info = await playdl.video_info(query);
      const v = info.video_details;
      return [{ url: v.url, title: v.title, duration: (v.durationInSec || 0) * 1000, thumbnail: v.thumbnails?.[0]?.url || '', author: v.channel?.name || 'Unknown', requestedBy }];
    }
    if (type === 'yt_playlist') {
      const pl = await playdl.playlist_info(query, { incomplete: true });
      return (pl.videos || []).slice(0, 50).map(v => ({ url: v.url, title: v.title, duration: (v.durationInSec || 0) * 1000, thumbnail: v.thumbnails?.[0]?.url || '', author: v.channel?.name || 'Unknown', requestedBy }));
    }
    if (type?.startsWith('sp_')) {
      const sp = await playdl.spotify(query);
      const tracks = sp.type === 'track' ? [sp] : (sp.tracks || []).slice(0, 25);
      const songs = [];
      for (const t of tracks.slice(0, 10)) {
        const q = `${t.name} ${t.artists?.[0]?.name || ''}`.trim();
        const results = await playdl.search(q, { source: { youtube: 'video' }, limit: 1 });
        if (results[0]) songs.push({ url: results[0].url, title: results[0].title, duration: results[0].durationInSec * 1000, thumbnail: results[0].thumbnails?.[0]?.url || '', author: results[0].channel?.name || 'Unknown', requestedBy });
      }
      return songs;
    }
  }
  const results = await playdl.search(query, { source: { youtube: 'video' }, limit: 1 });
  if (!results.length) throw new Error('No results found');
  const v = results[0];
  return [{ url: v.url, title: v.title, duration: (v.durationInSec || 0) * 1000, thumbnail: v.thumbnails?.[0]?.url || '', author: v.channel?.name || 'Unknown', requestedBy }];
}

module.exports = {
  data: new SlashCommandBuilder().setName('play').setDescription('Play a song or playlist from YouTube, Spotify or search')
    .addStringOption(o => o.setName('query').setDescription('Song name, YouTube URL, or Spotify URL').setRequired(true)),
  guildOnly: true, cooldown: 2,
  playNext, initQueue, resolveSongs, getStream,
  async execute(client, interaction) {
    const query = interaction.options.getString('query');
    const vc = interaction.member?.voice?.channel;
    if (!vc) return interaction.reply({ content: '❌ Join a voice channel first!', ephemeral: true });
    const botVc = interaction.guild.members.me?.voice?.channel;
    if (botVc && botVc.id !== vc.id) return interaction.reply({ content: '❌ Already playing in another channel!', ephemeral: true });

    await interaction.deferReply();
    try {
      const songs = await resolveSongs(query, interaction.user.toString());
      if (!songs.length) return interaction.editReply({ content: '❌ No playable songs found.' });

      const queue = await initQueue(client, interaction.guild, vc, interaction.channel);
      const wasEmpty = queue.songs.length === 0;
      queue.songs.push(...songs);

      if (songs.length > 1) {
        await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('📋 Playlist Queued').setDescription(`Added **${songs.length}** songs`).setColor(0xFF6B6B).setTimestamp()] });
      } else {
        const s = songs[0];
        await interaction.editReply({ embeds: [new EmbedBuilder().setTitle(wasEmpty ? '🎵 Now Playing' : '✅ Added to Queue').setDescription(`**[${s.title}](${s.url})**`).addFields({ name: 'Duration', value: msToTime(s.duration), inline: true }, { name: 'Position', value: `#${queue.songs.length}`, inline: true }).setThumbnail(s.thumbnail || null).setColor(0xFF6B6B).setTimestamp()] });
      }

      if (wasEmpty) { queue.currentIndex = 0; await playNext(client, interaction.guild.id); }
    } catch (err) {
      await interaction.editReply({ content: `❌ ${err.message}` });
    }
  },
};
