const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('invites').setDescription('Check invite count for a user')
    .addUserOption(o => o.setName('user').setDescription('User to check')),
  guildOnly: true,
  async execute(client, interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const data = client.db.prepare('SELECT * FROM invite_tracking WHERE guild_id = ? AND user_id = ?').get(interaction.guild.id, target.id);
    const total = (data?.regular || 0) + (data?.bonus || 0);
    const e = new EmbedBuilder().setTitle(`📨 ${target.username}'s Invites`).setThumbnail(target.displayAvatarURL())
      .addFields(
        { name: '📊 Total', value: `**${total}**`, inline: true },
        { name: '✅ Regular', value: `**${data?.regular || 0}**`, inline: true },
        { name: '🎁 Bonus', value: `**${data?.bonus || 0}**`, inline: true },
        { name: '❌ Leaves', value: `**${data?.leaves || 0}**`, inline: true },
        { name: '🚫 Fakes', value: `**${data?.fakes || 0}**`, inline: true },
      ).setColor(0x5865F2).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
