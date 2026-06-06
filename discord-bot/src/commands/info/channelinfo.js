const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');
const typeNames = { 0: 'Text', 2: 'Voice', 4: 'Category', 5: 'Announcement', 10: 'Thread', 11: 'Thread', 12: 'Thread', 13: 'Stage', 15: 'Forum' };
module.exports = {
  data: new SlashCommandBuilder().setName('channelinfo').setDescription('Get info about a channel')
    .addChannelOption(o => o.setName('channel').setDescription('Channel (defaults to current)')),
  async execute(client, interaction) {
    const ch = interaction.options.getChannel('channel') || interaction.channel;
    await ch.fetch().catch(() => {});
    const e = new EmbedBuilder().setTitle(`#️⃣ ${ch.name}`)
      .addFields(
        { name: '🆔 ID', value: ch.id, inline: true },
        { name: '📋 Type', value: typeNames[ch.type] || 'Unknown', inline: true },
        { name: '📅 Created', value: `<t:${Math.floor(ch.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '📂 Category', value: ch.parent?.name || 'None', inline: true },
        { name: '🔞 NSFW', value: ch.nsfw ? 'Yes' : 'No', inline: true },
        { name: '🔒 Position', value: `${ch.rawPosition ?? 0}`, inline: true },
      );
    if (ch.type === ChannelType.GuildText) { e.addFields({ name: '🐌 Slowmode', value: ch.rateLimitPerUser ? `${ch.rateLimitPerUser}s` : 'None', inline: true }, { name: '📌 Topic', value: ch.topic || 'None', inline: false }); }
    if (ch.type === ChannelType.GuildVoice) { e.addFields({ name: '👥 Bitrate', value: `${ch.bitrate / 1000}kbps`, inline: true }, { name: '🎙️ User Limit', value: ch.userLimit || 'Unlimited', inline: true }); }
    e.setColor(0x5865F2).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
