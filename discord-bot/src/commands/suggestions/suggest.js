const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('suggest').setDescription('Submit a suggestion to the server')
    .addStringOption(o => o.setName('suggestion').setDescription('Your suggestion').setRequired(true).setMaxLength(1000)),
  cooldown: 30,
  async execute(client, interaction) {
    const text = interaction.options.getString('suggestion');
    const cfg = client.db.prepare('SELECT * FROM suggestion_config WHERE guild_id = ?').get(interaction.guild?.id);
    if (!cfg?.channel_id) return interaction.reply({ content: '❌ Suggestions not set up in this server. Ask an admin to use `/suggestion setup`.', ephemeral: true });
    const ch = interaction.guild.channels.cache.get(cfg.channel_id);
    if (!ch) return interaction.reply({ content: '❌ Suggestion channel not found.', ephemeral: true });
    const e = new EmbedBuilder().setTitle('💡 New Suggestion').setDescription(text).setColor(0x5865F2).setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() }).addFields({ name: '📊 Status', value: '⏳ Pending', inline: true }).setTimestamp();
    const msg = await ch.send({ embeds: [e] });
    await msg.react('👍');
    await msg.react('👎');
    client.db.prepare('INSERT INTO suggestions (guild_id, message_id, channel_id, author_id, content, status) VALUES (?, ?, ?, ?, ?, ?)').run(interaction.guild.id, msg.id, ch.id, interaction.user.id, text, 'pending');
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Suggestion Submitted').setColor(0x57F287).setDescription(`Your suggestion has been posted in ${ch}!`).setTimestamp()], ephemeral: true });
  },
};
