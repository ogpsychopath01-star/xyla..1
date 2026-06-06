const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('serverinfo').setDescription('View detailed server information'),
  guildOnly: true,
  async execute(client, interaction) {
    const g = interaction.guild;
    await g.fetch();
    const owner = await g.fetchOwner();
    const verLevels = { 0: 'None', 1: 'Low', 2: 'Medium', 3: 'High', 4: 'Very High' };
    const e = new EmbedBuilder().setTitle(`📊 ${g.name}`)
      .setThumbnail(g.iconURL({ size: 256 }))
      .setImage(g.bannerURL({ size: 1024 }) || null)
      .addFields(
        { name: '👑 Owner', value: `${owner.user.tag}`, inline: true },
        { name: '🆔 Server ID', value: g.id, inline: true },
        { name: '📅 Created', value: `<t:${Math.floor(g.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '👥 Members', value: `${g.memberCount.toLocaleString()}`, inline: true },
        { name: '💬 Channels', value: `${g.channels.cache.filter(c => c.type !== ChannelType.GuildCategory).size} (${g.channels.cache.filter(c => c.type === ChannelType.GuildText).size} text, ${g.channels.cache.filter(c => c.type === ChannelType.GuildVoice).size} voice)`, inline: true },
        { name: '🎭 Roles', value: `${g.roles.cache.size}`, inline: true },
        { name: '😀 Emojis', value: `${g.emojis.cache.size}`, inline: true },
        { name: '🔒 Verification', value: verLevels[g.verificationLevel] || 'Unknown', inline: true },
        { name: '✨ Boosts', value: `${g.premiumSubscriptionCount || 0} (Tier ${g.premiumTier})`, inline: true },
        { name: '🌍 Region', value: g.preferredLocale, inline: true },
        { name: '🔞 NSFW Level', value: `${g.nsfwLevel}`, inline: true },
        { name: '🎯 Features', value: g.features.length ? g.features.map(f => `\`${f}\``).join(', ').slice(0, 500) : 'None', inline: false },
      )
      .setColor(interaction.guild.members.me?.displayHexColor || 0x5865F2).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
