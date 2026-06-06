const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
module.exports = {
  data: new SlashCommandBuilder().setName('balance').setDescription('Check your or someone else\'s balance')
    .addUserOption(o => o.setName('user').setDescription('User to check')),
  async execute(client, interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const eco = getOrCreateEco(client, target.id, interaction.guild?.id);
    const rank = interaction.guild ? client.db.prepare('SELECT COUNT(*) as r FROM economy WHERE guild_id = ? AND wallet + bank > (SELECT wallet + bank FROM economy WHERE user_id = ? AND guild_id = ?)').get(interaction.guild.id, target.id, interaction.guild.id)?.r + 1 : null;
    const e = new EmbedBuilder().setTitle(`💰 ${target.username}'s Balance`).setThumbnail(target.displayAvatarURL())
      .addFields(
        { name: '👛 Wallet', value: `**${eco.wallet.toLocaleString()}** coins`, inline: true },
        { name: '🏦 Bank', value: `**${eco.bank.toLocaleString()}** / ${(eco.bank_limit || 50000).toLocaleString()}`, inline: true },
        { name: '💎 Net Worth', value: `**${(eco.wallet + eco.bank).toLocaleString()}** coins`, inline: true },
      ).setColor(0xFFD700).setFooter({ text: rank ? `Server Rank: #${rank}` : '' }).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
