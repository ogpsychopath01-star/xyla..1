const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
module.exports = {
  data: new SlashCommandBuilder().setName('withdraw').setDescription('Withdraw coins from your bank')
    .addStringOption(o => o.setName('amount').setDescription('Amount or "all"').setRequired(true)),
  async execute(client, interaction) {
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    const input = interaction.options.getString('amount').toLowerCase();
    let amount = input === 'all' ? eco.bank : parseInt(input);
    if (isNaN(amount) || amount <= 0) return interaction.reply({ content: '❌ Invalid amount.', ephemeral: true });
    if (amount > eco.bank) return interaction.reply({ content: `❌ You only have **${eco.bank.toLocaleString()}** coins in your bank!`, ephemeral: true });
    client.db.prepare('UPDATE economy SET wallet = wallet + ?, bank = bank - ? WHERE user_id = ? AND guild_id = ?').run(amount, amount, interaction.user.id, interaction.guild?.id || 'global');
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🏦 Withdraw').setColor(0x57F287).addFields({ name: 'Withdrawn', value: `**${amount.toLocaleString()}** coins`, inline: true }, { name: 'New Wallet', value: `${(eco.wallet + amount).toLocaleString()}`, inline: true }, { name: 'New Bank', value: `${(eco.bank - amount).toLocaleString()}`, inline: true }).setTimestamp()] });
  },
};
