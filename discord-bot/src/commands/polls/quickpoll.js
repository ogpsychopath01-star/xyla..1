const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('quickpoll').setDescription('Create a quick yes/no poll')
    .addStringOption(o => o.setName('question').setDescription('Poll question').setRequired(true)),
  async execute(client, interaction) {
    const question = interaction.options.getString('question');
    const e = new EmbedBuilder().setTitle(`📊 ${question}`).setDescription('Vote below!').setColor(0x5865F2).setFooter({ text: `Poll by ${interaction.user.tag}` }).setTimestamp();
    const msg = await interaction.reply({ embeds: [e], fetchReply: true });
    await msg.react('✅');
    await msg.react('❌');
    await msg.react('🤷');
  },
};
