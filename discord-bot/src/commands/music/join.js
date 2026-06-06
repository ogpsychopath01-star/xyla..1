const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { joinVoiceChannel, entersState, VoiceConnectionStatus } = require('@discordjs/voice');
module.exports = {
  data: new SlashCommandBuilder().setName('join').setDescription('Join your voice channel'),
  guildOnly: true,
  async execute(client, interaction) {
    const vc = interaction.member?.voice?.channel;
    if (!vc) return interaction.reply({ content: '❌ Join a voice channel first!', ephemeral: true });
    const me = interaction.guild.members.me;
    if (me.voice.channelId === vc.id) return interaction.reply({ content: '✅ Already in your channel!', ephemeral: true });
    try {
      const connection = joinVoiceChannel({ channelId: vc.id, guildId: interaction.guild.id, adapterCreator: interaction.guild.voiceAdapterCreator, selfDeaf: true });
      await entersState(connection, VoiceConnectionStatus.Ready, 10_000);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🎙️ Joined').setColor(0x57F287).setDescription(`Joined **${vc.name}**`).setTimestamp()] });
    } catch {
      await interaction.reply({ content: '❌ Failed to join voice channel.', ephemeral: true });
    }
  },
};
