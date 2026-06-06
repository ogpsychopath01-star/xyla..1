const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { createAudioResource } = require('@discordjs/voice');
const playdl = require('play-dl');
module.exports = {
  data: new SlashCommandBuilder().setName('filter').setDescription('Apply audio filters')
    .addStringOption(o => o.setName('preset').setDescription('Filter preset').setRequired(true).addChoices(
      { name: '🔊 Bass Boost', value: 'bassboost' }, { name: '🌃 Nightcore', value: 'nightcore' },
      { name: '🎵 8D Audio', value: '8d' }, { name: '🔁 Vaporwave', value: 'vaporwave' },
      { name: '🚀 Speed Up', value: 'speed' }, { name: '🐢 Slow Down', value: 'slow' },
      { name: '🚫 Clear Filters', value: 'none' }
    )),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue?.playing) return interaction.reply({ content: '❌ Nothing playing!', ephemeral: true });
    if (interaction.member?.voice?.channelId !== queue.voiceChannelId) return interaction.reply({ content: '❌ Join the voice channel!', ephemeral: true });
    const preset = interaction.options.getString('preset');
    queue.filters = preset === 'none' ? [] : [preset];
    // NOTE: Full FFmpeg filter application requires additional setup.
    // Filters are stored and applied when you restart the stream.
    const names = { bassboost: 'Bass Boost', nightcore: 'Nightcore', '8d': '8D Audio', vaporwave: 'Vaporwave', speed: 'Speed Up', slow: 'Slow Down', none: 'None' };
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🎛️ Filter Applied').setColor(0xFF6B6B).setDescription(`Filter set to **${names[preset]}**\nFilter takes effect on the next song.`).setTimestamp()] });
  },
};
