const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus } = require('@discordjs/voice');
const stations = {
  lofi: { name: '📻 Lo-Fi Hip Hop', url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk' },
  jazz: { name: '🎺 Jazz Radio', url: 'https://www.youtube.com/watch?v=Dx5qFachd3A' },
  chill: { name: '❄️ Chill Vibes', url: 'https://www.youtube.com/watch?v=5qap5aO4i9A' },
  classical: { name: '🎻 Classical Music', url: 'https://www.youtube.com/watch?v=jgpJVI3tDbY' },
};
module.exports = {
  data: new SlashCommandBuilder().setName('radio').setDescription('Play a non-stop radio station')
    .addStringOption(o => o.setName('station').setDescription('Station').setRequired(true).addChoices(
      { name: '📻 Lo-Fi Hip Hop', value: 'lofi' }, { name: '🎺 Jazz Radio', value: 'jazz' },
      { name: '❄️ Chill Vibes', value: 'chill' }, { name: '🎻 Classical', value: 'classical' }
    )),
  guildOnly: true,
  async execute(client, interaction) {
    const vc = interaction.member?.voice?.channel;
    if (!vc) return interaction.reply({ content: '❌ Join a voice channel first!', ephemeral: true });
    const station = stations[interaction.options.getString('station')];
    await interaction.deferReply();
    try {
      const playCmd = client.commands.get('play');
      const songs = await playCmd.resolveSongs(station.url, interaction.user.toString());
      const queue = await playCmd.initQueue(client, interaction.guild, vc, interaction.channel);
      queue.songs = songs;
      queue.loop = 'song';
      queue.currentIndex = 0;
      await playCmd.playNext(client, interaction.guild.id);
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('📻 Radio Started').setColor(0xFF6B6B).setDescription(`Now streaming **${station.name}**\n*Loop enabled — plays continuously*`).setTimestamp()] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
