const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { createAudioResource } = require('@discordjs/voice');
const playdl = require('play-dl');
module.exports = {
  data: new SlashCommandBuilder().setName('seek').setDescription('Seek to a position in the current song')
    .addStringOption(o => o.setName('time').setDescription('Time (e.g. 1:30 or 90)').setRequired(true)),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue?.playing) return interaction.reply({ content: '❌ Nothing is playing!', ephemeral: true });
    if (interaction.member?.voice?.channelId !== queue.voiceChannelId) return interaction.reply({ content: '❌ Join the voice channel first!', ephemeral: true });
    const timeStr = interaction.options.getString('time');
    let seconds = 0;
    if (timeStr.includes(':')) {
      const parts = timeStr.split(':').map(Number);
      seconds = parts.length === 3 ? parts[0] * 3600 + parts[1] * 60 + parts[2] : parts[0] * 60 + parts[1];
    } else {
      seconds = parseInt(timeStr);
    }
    if (isNaN(seconds) || seconds < 0) return interaction.reply({ content: '❌ Invalid time format! Use `mm:ss` or seconds.', ephemeral: true });
    const song = queue.songs[queue.currentIndex];
    if (seconds * 1000 > song.duration) return interaction.reply({ content: '❌ Time exceeds song duration!', ephemeral: true });
    await interaction.deferReply();
    try {
      const stream = await playdl.stream(song.url, { seek: seconds, discordPlayerCompatibility: true });
      const resource = createAudioResource(stream.stream, { inputType: stream.type, inlineVolume: true });
      resource.volume?.setVolumeLogarithmic(queue.volume / 100);
      queue.player.play(resource);
      queue.resource = resource;
      const mm = Math.floor(seconds / 60), ss = seconds % 60;
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('⏩ Seeked').setColor(0xFF6B6B).setDescription(`Seeked to \`${mm}:${ss.toString().padStart(2, '0')}\` in **${song.title}**`).setTimestamp()] });
    } catch (err) {
      await interaction.editReply({ content: `❌ Could not seek: ${err.message}` });
    }
  },
};
