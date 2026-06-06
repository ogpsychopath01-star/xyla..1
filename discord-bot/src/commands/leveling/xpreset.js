const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('xpreset').setDescription('Reset XP for a user or the entire server')
    .addSubcommand(s => s.setName('user').setDescription('Reset a user\'s XP').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .addSubcommand(s => s.setName('server').setDescription('Reset ALL XP in the server (destructive!)')).setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  userPerms: ['Administrator'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'user') {
      const target = interaction.options.getUser('user');
      client.db.prepare('UPDATE levels SET xp = 0, level = 0, total_xp = 0 WHERE user_id = ? AND guild_id = ?').run(target.id, interaction.guild.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ XP Reset').setColor(0xED4245).setDescription(`Reset **${target.username}**'s XP to 0`).setTimestamp()] });
    }
    if (sub === 'server') {
      client.db.prepare('UPDATE levels SET xp = 0, level = 0, total_xp = 0 WHERE guild_id = ?').run(interaction.guild.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Server XP Reset').setColor(0xED4245).setDescription('All XP in this server has been reset to 0.').setTimestamp()] });
    }
  },
};
