const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('servers').setDescription('[OWNER] List all servers Xyla is in')
    .addIntegerOption(o => o.setName('page').setDescription('Page').setMinValue(1)),
  ownerOnly: true,
  async execute(client, interaction) {
    if (interaction.user.id !== process.env.OWNER_ID) return interaction.reply({ content: '❌ Owner only.', ephemeral: true });
    const page = (interaction.options.getInteger('page') || 1) - 1;
    const perPage = 10;
    const guilds = [...client.guilds.cache.values()].sort((a, b) => b.memberCount - a.memberCount);
    const slice = guilds.slice(page * perPage, page * perPage + perPage);
    const desc = slice.map((g, i) => `**${page * perPage + i + 1}.** ${g.name} (${g.id})\n👥 ${g.memberCount} members | 👑 ${g.ownerId}`).join('\n\n');
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🌐 Servers [${guilds.length}]`).setDescription(desc || 'None').setColor(0x5865F2).setFooter({ text: `Page ${page + 1}/${Math.ceil(guilds.length / perPage)}` }).setTimestamp()], ephemeral: true });
  },
};
