const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('clearwarn').setDescription('Clear warnings for a user')
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addIntegerOption(o => o.setName('id').setDescription('Specific warning ID (leave empty to clear all)'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  userPerms: ['ModerateMembers'], guildOnly: true,
  async execute(client, interaction) {
    const target = interaction.options.getUser('user');
    const warnId = interaction.options.getInteger('id');
    if (warnId) {
      const warn = client.db.prepare('SELECT * FROM warnings WHERE id = ? AND guild_id = ? AND user_id = ?').get(warnId, interaction.guild.id, target.id);
      if (!warn) return interaction.reply({ content: '❌ Warning not found.', ephemeral: true });
      client.db.prepare('DELETE FROM warnings WHERE id = ?').run(warnId);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Warning Cleared').setColor(0x57F287).setDescription(`Cleared warning #${warnId} for **${target.tag}**`).setTimestamp()] });
    } else {
      const count = client.db.prepare('SELECT COUNT(*) as c FROM warnings WHERE guild_id = ? AND user_id = ?').get(interaction.guild.id, target.id).c;
      client.db.prepare('DELETE FROM warnings WHERE guild_id = ? AND user_id = ?').run(interaction.guild.id, target.id);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Warnings Cleared').setColor(0x57F287).setDescription(`Cleared **${count}** warning(s) for **${target.tag}**`).setTimestamp()] });
    }
  },
};
