const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('xpadd').setDescription('Add XP to a user')
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addIntegerOption(o => o.setName('amount').setDescription('XP amount').setRequired(true).setMinValue(1).setMaxValue(100000))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const target = interaction.options.getUser('user');
    const amount = interaction.options.getInteger('amount');
    const gid = interaction.guild.id;
    const existing = client.db.prepare('SELECT * FROM levels WHERE user_id = ? AND guild_id = ?').get(target.id, gid);
    if (!existing) client.db.prepare('INSERT INTO levels (user_id, guild_id, xp, level, total_xp) VALUES (?, ?, 0, 0, 0)').run(target.id, gid);
    client.db.prepare('UPDATE levels SET xp = xp + ?, total_xp = total_xp + ? WHERE user_id = ? AND guild_id = ?').run(amount, amount, target.id, gid);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ XP Added').setColor(0x57F287).setDescription(`Added **${amount.toLocaleString()} XP** to ${target}`).setTimestamp()] });
  },
};
