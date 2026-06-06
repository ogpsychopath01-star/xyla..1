const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('leave').setDescription('Leave the voice channel'),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    const me = interaction.guild.members.me;
    if (!me.voice.channel) return interaction.reply({ content: '❌ Not in a voice channel!', ephemeral: true });
    if (queue) { queue.player?.stop(true); queue.connection?.destroy(); client.music.delete(interaction.guild.id); }
    else { me.voice.disconnect(); }
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('👋 Left').setColor(0xED4245).setDescription('Left the voice channel and cleared the queue.').setTimestamp()] });
  },
};
