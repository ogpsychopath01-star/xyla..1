const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('bio').setDescription('Manage your profile bio')
    .addSubcommand(s => s.setName('set').setDescription('Set your bio').addStringOption(o => o.setName('text').setDescription('Your bio (max 150 chars)').setRequired(true).setMaxLength(150)))
    .addSubcommand(s => s.setName('clear').setDescription('Clear your bio')),
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'set') {
      const text = interaction.options.getString('text');
      client.db.prepare('INSERT INTO user_config (user_id, bio) VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET bio = ?').run(interaction.user.id, text, text);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Bio Updated').setColor(0x57F287).setDescription(`Your bio: *${text}*`).setTimestamp()], ephemeral: true });
    }
    if (sub === 'clear') {
      client.db.prepare('UPDATE user_config SET bio = NULL WHERE user_id = ?').run(interaction.user.id);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Bio Cleared').setColor(0xED4245).setTimestamp()], ephemeral: true });
    }
  },
};
