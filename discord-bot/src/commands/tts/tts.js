const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus } = require('@discordjs/voice');
const { Readable } = require('stream');
module.exports = {
  data: new SlashCommandBuilder().setName('tts').setDescription('Text-to-Speech in your voice channel')
    .addStringOption(o => o.setName('text').setDescription('Text to speak (max 200 chars)').setRequired(true).setMaxLength(200))
    .addStringOption(o => o.setName('lang').setDescription('Language code (en, es, fr, de, ja, etc.)').setMaxLength(5)),
  guildOnly: true, cooldown: 3,
  async execute(client, interaction) {
    const text = interaction.options.getString('text');
    const lang = interaction.options.getString('lang') || 'en';
    const vc = interaction.member?.voice?.channel;
    if (!vc) return interaction.reply({ content: '❌ Join a voice channel first!', ephemeral: true });
    await interaction.deferReply();
    try {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=${lang}&client=tw-ob`;
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (!res.ok) throw new Error('TTS API error');
      const buffer = Buffer.from(await res.arrayBuffer());
      const connection = joinVoiceChannel({ channelId: vc.id, guildId: interaction.guild.id, adapterCreator: interaction.guild.voiceAdapterCreator, selfDeaf: false });
      const player = createAudioPlayer();
      connection.subscribe(player);
      const resource = createAudioResource(Readable.from(buffer));
      player.play(resource);
      player.once(AudioPlayerStatus.Idle, () => { setTimeout(() => { if (!client.music.has(interaction.guild.id)) connection.destroy(); }, 2000); });
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('🔊 Speaking TTS').setDescription(`**"${text}"**\nLanguage: \`${lang}\``).setColor(0x5865F2).setTimestamp()] });
    } catch (err) {
      await interaction.editReply({ content: `❌ TTS error: ${err.message}` });
    }
  },
};
