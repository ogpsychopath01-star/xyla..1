const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('premium').setDescription('Manage Xyla Premium')
    .addSubcommand(s => s.setName('status').setDescription('Check premium status'))
    .addSubcommand(s => s.setName('give').setDescription('Give premium to a user').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)).addIntegerOption(o => o.setName('days').setDescription('Days').setRequired(true).setMinValue(1)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove premium from a user').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .addSubcommand(s => s.setName('perks').setDescription('View premium perks')),
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const isOwner = interaction.user.id === process.env.OWNER_ID;
    if (sub === 'perks') {
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('⭐ Xyla Premium Perks').setDescription([
        '🎵 **Music:** 200+ volume, custom filters, unlimited queue',
        '🤖 **AI:** Access to GPT-4o model, longer context',
        '💰 **Economy:** 2x daily/weekly rewards, higher bank limit',
        '⬆️ **Levels:** 2x XP rate',
        '🎨 **Profile:** Custom color & animated profile card',
        '⭐ **Exclusive:** Premium badge in profile',
        '🔊 **TTS:** All voices & languages',
        '📋 **Tags:** Unlimited tags',
      ].join('\n')).setColor(0xFFD700).setTimestamp()] });
    }
    if (sub === 'status') {
      const prem = client.db.prepare('SELECT * FROM premium WHERE user_id = ?').get(interaction.user.id);
      if (!prem || (prem.expires_at && prem.expires_at < Date.now())) return interaction.reply({ embeds: [new EmbedBuilder().setTitle('❌ No Premium').setColor(0xED4245).setDescription('You don\'t have Xyla Premium.\nUse `/premium perks` to see benefits.').setTimestamp()] });
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('⭐ Premium Active').setColor(0xFFD700).addFields({ name: 'Expires', value: prem.expires_at ? `<t:${Math.floor(prem.expires_at / 1000)}:R>` : 'Never (Lifetime)', inline: true }).setTimestamp()] });
    }
    if (sub === 'give') {
      if (!isOwner) return interaction.reply({ content: '❌ Owner only.', ephemeral: true });
      const target = interaction.options.getUser('user');
      const days = interaction.options.getInteger('days');
      const exp = Date.now() + days * 86400000;
      client.db.prepare('INSERT INTO premium (user_id, expires_at) VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET expires_at = ?').run(target.id, exp, exp);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Premium Given').setColor(0xFFD700).setDescription(`Gave ${target} **${days} days** of premium.`).setTimestamp()] });
    }
    if (sub === 'remove') {
      if (!isOwner) return interaction.reply({ content: '❌ Owner only.', ephemeral: true });
      const target = interaction.options.getUser('user');
      client.db.prepare('DELETE FROM premium WHERE user_id = ?').run(target.id);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Premium Removed').setColor(0xED4245).setDescription(`Removed premium from ${target}.`).setTimestamp()] });
    }
  },
};
