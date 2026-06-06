const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('xprate').setDescription('Set XP gain rate (multiplier)')
    .addNumberOption(o => o.setName('multiplier').setDescription('XP multiplier (e.g. 1.5 = 1.5x XP)').setRequired(true).setMinValue(0.1).setMaxValue(10))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const mult = interaction.options.getNumber('multiplier');
    client.db.prepare('INSERT INTO level_config (guild_id, xp_rate) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET xp_rate = ?').run(interaction.guild.id, mult, mult);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ XP Rate Set').setColor(0x57F287).setDescription(`XP rate is now **${mult}x**\nUsers will gain ${mult}x the normal XP per message.`).setTimestamp()] });
  },
};
