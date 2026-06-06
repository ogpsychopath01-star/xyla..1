const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('loop').setDescription('Set loop mode')
    .addStringOption(o => o.setName('mode').setDescription('Loop mode').setRequired(true).addChoices(
      { name: '🚫 Off', value: 'none' }, { name: '🔂 Song', value: 'song' }, { name: '🔁 Queue', value: 'queue' }
    )),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue) return interaction.reply({ content: '❌ Nothing is playing!', ephemeral: true });
    if (interaction.member?.voice?.channelId !== queue.voiceChannelId) return interaction.reply({ content: '❌ Join the voice channel first!', ephemeral: true });
    const mode = interaction.options.getString('mode');
    queue.loop = mode;
    const icons = { none: '🚫', song: '🔂', queue: '🔁' };
    const labels = { none: 'Off', song: 'Song', queue: 'Queue' };
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`${icons[mode]} Loop Mode`).setColor(0xFF6B6B).setDescription(`Loop is now set to **${labels[mode]}**`).setTimestamp()] });
  },
};
