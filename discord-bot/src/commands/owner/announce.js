const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('announce').setDescription('[OWNER] Announce to all servers')
    .addStringOption(o => o.setName('message').setDescription('Announcement message').setRequired(true))
    .addStringOption(o => o.setName('title').setDescription('Title').setRequired(false)),
  ownerOnly: true,
  async execute(client, interaction) {
    if (interaction.user.id !== process.env.OWNER_ID) return interaction.reply({ content: '❌ Owner only.', ephemeral: true });
    const msg = interaction.options.getString('message');
    const title = interaction.options.getString('title') || '📢 Xyla Announcement';
    await interaction.deferReply({ ephemeral: true });
    let success = 0, fail = 0;
    const e = new EmbedBuilder().setTitle(title).setDescription(msg).setColor(0x5865F2).setFooter({ text: 'Xyla Bot | Global Announcement' }).setTimestamp();
    for (const [, guild] of client.guilds.cache) {
      try {
        const ch = guild.systemChannel || guild.channels.cache.find(c => c.name.includes('general') && c.isTextBased());
        if (ch) { await ch.send({ embeds: [e] }); success++; }
        else fail++;
      } catch { fail++; }
    }
    await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('📢 Announcement Sent').setColor(0x57F287).addFields({ name: '✅ Success', value: `${success}`, inline: true }, { name: '❌ Failed', value: `${fail}`, inline: true }).setTimestamp()] });
  },
};
