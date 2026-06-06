const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('purge').setDescription('Delete multiple messages')
    .addIntegerOption(o => o.setName('amount').setDescription('Number of messages (1-100)').setRequired(true).setMinValue(1).setMaxValue(100))
    .addUserOption(o => o.setName('user').setDescription('Only delete from this user'))
    .addStringOption(o => o.setName('filter').setDescription('Filter: bots, links, embeds, attachments'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
  userPerms: ['ManageMessages'], botPerms: ['ManageMessages'], guildOnly: true, cooldown: 5,
  async execute(client, interaction) {
    await interaction.deferReply({ ephemeral: true });
    const amount = interaction.options.getInteger('amount');
    const user = interaction.options.getUser('user');
    const filter = interaction.options.getString('filter');
    let msgs = await interaction.channel.messages.fetch({ limit: 100 });
    let filtered = msgs.filter(m => !m.pinned && (Date.now() - m.createdTimestamp < 1209600000));
    if (user) filtered = filtered.filter(m => m.author.id === user.id);
    if (filter === 'bots') filtered = filtered.filter(m => m.author.bot);
    if (filter === 'links') filtered = filtered.filter(m => /https?:\/\//.test(m.content));
    if (filter === 'embeds') filtered = filtered.filter(m => m.embeds.length > 0);
    if (filter === 'attachments') filtered = filtered.filter(m => m.attachments.size > 0);
    filtered = [...filtered.values()].slice(0, amount);
    const deleted = await interaction.channel.bulkDelete(filtered, true).catch(() => null);
    await interaction.editReply({ content: `🗑️ Deleted **${deleted?.size || 0}** messages.` });
  },
};
