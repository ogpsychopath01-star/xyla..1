const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('warns').setDescription('View warnings for a user')
    .addUserOption(o => o.setName('user').setDescription('User to check').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  guildOnly: true,
  async execute(client, interaction) {
    const target = interaction.options.getUser('user');
    const warnings = client.db.prepare('SELECT * FROM warnings WHERE guild_id = ? AND user_id = ? ORDER BY created_at DESC').all(interaction.guild.id, target.id);
    if (!warnings.length) return interaction.reply({ content: `✅ **${target.tag}** has no warnings.`, ephemeral: true });
    const list = warnings.slice(0, 10).map((w, i) => `**${i + 1}.** ${w.reason} — <@${w.moderator_id}> • <t:${w.created_at}:R>`).join('\n');
    const e = new EmbedBuilder().setTitle(`⚠️ Warnings for ${target.tag}`).setDescription(list).setColor(0xFEE75C)
      .setFooter({ text: `Total: ${warnings.length} warning(s)` }).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
