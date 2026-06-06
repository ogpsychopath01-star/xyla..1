const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { msToTime } = require('../../utils/format');
module.exports = {
  data: new SlashCommandBuilder().setName('queue').setDescription('View the music queue').addIntegerOption(o => o.setName('page').setDescription('Page number').setMinValue(1)),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue?.songs.length) return interaction.reply({ content: '❌ Queue is empty!', ephemeral: true });
    const page = (interaction.options.getInteger('page') || 1) - 1;
    const perPage = 10;
    const pages = Math.ceil(queue.songs.length / perPage);
    const start = page * perPage;
    const songs = queue.songs.slice(start, start + perPage);
    const desc = songs.map((s, i) => {
      const idx = start + i;
      const isPlaying = idx === queue.currentIndex;
      return `${isPlaying ? '▶️' : `**${idx + 1}.**`} [${s.title}](${s.url}) \`${msToTime(s.duration)}\` — ${s.requestedBy}`;
    }).join('\n');
    const totalDur = queue.songs.reduce((a, s) => a + s.duration, 0);
    const e = new EmbedBuilder().setTitle(`🎵 Music Queue — ${queue.songs.length} songs`)
      .setDescription(desc)
      .addFields({ name: '🔁 Loop', value: queue.loop, inline: true }, { name: '🔊 Volume', value: `${queue.volume}%`, inline: true }, { name: '⏱️ Total', value: msToTime(totalDur), inline: true })
      .setFooter({ text: `Page ${page + 1}/${pages}` }).setColor(0xFF6B6B).setTimestamp();
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`queue_prev_${page}`).setLabel('◀').setStyle(ButtonStyle.Secondary).setDisabled(page === 0),
      new ButtonBuilder().setCustomId(`queue_next_${page}`).setLabel('▶').setStyle(ButtonStyle.Secondary).setDisabled(page >= pages - 1)
    );
    await interaction.reply({ embeds: [e], components: pages > 1 ? [row] : [] });
  },
};
