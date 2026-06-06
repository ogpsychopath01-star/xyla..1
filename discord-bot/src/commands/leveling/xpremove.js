const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('xpremove').setDescription('Remove XP from a user')
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addIntegerOption(o => o.setName('amount').setDescription('XP amount').setRequired(true).setMinValue(1).setMaxValue(100000))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const target = interaction.options.getUser('user');
    const amount = interaction.options.getInteger('amount');
    const gid = interaction.guild.id;
    client.db.prepare('UPDATE levels SET xp = MAX(0, xp - ?), total_xp = MAX(0, total_xp - ?) WHERE user_id = ? AND guild_id = ?').run(amount, amount, target.id, gid);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ XP Removed').setColor(0xED4245).setDescription(`Removed **${amount.toLocaleString()} XP** from ${target}`).setTimestamp()] });
  },
};
