const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('avatar').setDescription('Get a user\'s avatar')
    .addUserOption(o => o.setName('user').setDescription('User'))
    .addStringOption(o => o.setName('type').setDescription('Avatar type').addChoices({ name: 'Global', value: 'global' }, { name: 'Server', value: 'server' })),
  async execute(client, interaction) {
    const user = interaction.options.getUser('user') || interaction.user;
    const type = interaction.options.getString('type') || 'global';
    const member = interaction.guild?.members.cache.get(user.id);
    let url;
    if (type === 'server' && member?.avatar) url = member.displayAvatarURL({ size: 4096, forceStatic: false });
    else url = user.displayAvatarURL({ size: 4096, forceStatic: false });
    const formats = ['png', 'jpg', 'webp', user.avatar?.startsWith('a_') ? 'gif' : null].filter(Boolean);
    const e = new EmbedBuilder().setTitle(`🖼️ ${user.username}'s ${type === 'server' ? 'Server' : 'Global'} Avatar`).setImage(url).setColor(0x5865F2)
      .setDescription(formats.map(f => `[${f.toUpperCase()}](${url.replace(/\.[a-z]+$/, `.${f}`)})`).join(' | ')).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
