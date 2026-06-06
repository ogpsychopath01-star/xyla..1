const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('dm').setDescription('[OWNER] DM a user')
    .addUserOption(o => o.setName('user').setDescription('User to DM').setRequired(true))
    .addStringOption(o => o.setName('message').setDescription('Message content').setRequired(true)),
  ownerOnly: true,
  async execute(client, interaction) {
    if (interaction.user.id !== process.env.OWNER_ID) return interaction.reply({ content: '❌ Owner only.', ephemeral: true });
    const target = interaction.options.getUser('user');
    const msg = interaction.options.getString('message');
    try {
      await target.send({ embeds: [new EmbedBuilder().setTitle('📩 Message from Xyla Bot').setDescription(msg).setColor(0x5865F2).setFooter({ text: 'Xyla Bot' }).setTimestamp()] });
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ DM Sent').setColor(0x57F287).setDescription(`Message sent to ${target.tag}`).setTimestamp()], ephemeral: true });
    } catch {
      await interaction.reply({ content: '❌ Could not DM this user. They may have DMs disabled.', ephemeral: true });
    }
  },
};
