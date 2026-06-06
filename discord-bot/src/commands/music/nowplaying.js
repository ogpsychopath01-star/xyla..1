const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { msToTime } = require('../../utils/format');
module.exports = {
  data: new SlashCommandBuilder().setName('nowplaying').setDescription('Show the currently playing song').addStringOption(o => o),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue?.playing) return interaction.reply({ content: '❌ Nothing is playing!', ephemeral: true });
    const song = queue.songs[queue.currentIndex];
    if (!song) return interaction.reply({ content: '❌ No song data.', ephemeral: true });
    const elapsed = queue.resource?.playbackDuration || 0;
    const total = song.duration;
    const pct = total > 0 ? Math.floor((elapsed / total) * 20) : 0;
    const bar = '▬'.repeat(pct) + '🔘' + '▬'.repeat(20 - pct);
    const e = new EmbedBuilder().setTitle('🎵 Now Playing')
      .setDescription(`**[${song.title}](${song.url})**\n\n${bar}\n\`${msToTime(elapsed)} / ${msToTime(total)}\``)
      .addFields(
        { name: '👤 Author', value: song.author || 'Unknown', inline: true },
        { name: '🔊 Volume', value: `${queue.volume}%`, inline: true },
        { name: '🔁 Loop', value: queue.loop, inline: true },
        { name: '⏸️ Paused', value: queue.paused ? 'Yes' : 'No', inline: true },
        { name: '📋 Queue', value: `${queue.songs.length} songs`, inline: true },
        { name: '👤 Requested by', value: song.requestedBy, inline: true }
      ).setThumbnail(song.thumbnail || null).setColor(0xFF6B6B).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
