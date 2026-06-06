const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('emojiinfo').setDescription('Get info about a server emoji')
    .addStringOption(o => o.setName('emoji').setDescription('Emoji (custom or Unicode)').setRequired(true)),
  guildOnly: true,
  async execute(client, interaction) {
    const input = interaction.options.getString('emoji');
    const customMatch = input.match(/<(a?):(\w+):(\d+)>/);
    if (customMatch) {
      const animated = customMatch[1] === 'a';
      const name = customMatch[2];
      const id = customMatch[3];
      const url = `https://cdn.discordapp.com/emojis/${id}.${animated ? 'gif' : 'png'}`;
      const emoji = interaction.guild.emojis.cache.get(id);
      const e = new EmbedBuilder().setTitle(`${animated ? '🎬' : '😀'} ${name}`).setImage(url)
        .addFields(
          { name: '🆔 ID', value: id, inline: true },
          { name: '💫 Animated', value: animated ? 'Yes' : 'No', inline: true },
          { name: '📌 Server', value: emoji ? interaction.guild.name : 'External', inline: true },
          { name: '📅 Created', value: emoji ? `<t:${Math.floor(emoji.createdTimestamp / 1000)}:R>` : 'Unknown', inline: true },
          { name: '🔗 URL', value: `[Click here](${url})`, inline: true },
        ).setColor(0x5865F2).setTimestamp();
      return interaction.reply({ embeds: [e] });
    }
    // Unicode emoji
    const codePoint = [...input][0]?.codePointAt(0)?.toString(16).toUpperCase();
    if (!codePoint) return interaction.reply({ content: '❌ Invalid emoji.', ephemeral: true });
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('😀 Unicode Emoji').setDescription(`**${input}** — U+${codePoint}`).addFields({ name: '🔡 Code Point', value: `U+${codePoint}`, inline: true }, { name: '📋 Name', value: input, inline: true }).setColor(0x5865F2).setTimestamp()] });
  },
};
