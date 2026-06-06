const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
module.exports = {
  data: new SlashCommandBuilder().setName('deposit').setDescription('Deposit coins into your bank')
    .addStringOption(o => o.setName('amount').setDescription('Amount or "all"').setRequired(true)),
  async execute(client, interaction) {
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    const input = interaction.options.getString('amount').toLowerCase();
    const space = (eco.bank_limit || 50000) - eco.bank;
    let amount = input === 'all' ? Math.min(eco.wallet, space) : parseInt(input);
    if (isNaN(amount) || amount <= 0) return interaction.reply({ content: '❌ Invalid amount.', ephemeral: true });
    if (amount > eco.wallet) return interaction.reply({ content: `❌ You only have **${eco.wallet.toLocaleString()}** coins in your wallet!`, ephemeral: true });
    amount = Math.min(amount, space);
    if (amount === 0) return interaction.reply({ content: '❌ Bank is full!', ephemeral: true });
    client.db.prepare('UPDATE economy SET wallet = wallet - ?, bank = bank + ? WHERE user_id = ? AND guild_id = ?').run(amount, amount, interaction.user.id, interaction.guild?.id || 'global');
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🏦 Deposit').setColor(0x57F287).addFields({ name: 'Deposited', value: `**${amount.toLocaleString()}** coins`, inline: true }, { name: 'New Wallet', value: `${(eco.wallet - amount).toLocaleString()}`, inline: true }, { name: 'New Bank', value: `${(eco.bank + amount).toLocaleString()}`, inline: true }).setTimestamp()] });
  },
};
