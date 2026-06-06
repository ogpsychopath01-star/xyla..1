const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const questions = [
  ['Be incredibly rich but alone', 'Have many friends but struggle financially'],
  ['Never use the internet again', 'Never eat your favorite food again'],
  ['Know how you die', 'Know when you die'],
  ['Be able to fly', 'Be invisible at will'],
  ['Live in the past', 'Live in the future'],
  ['Have unlimited money', 'Unlimited time'],
  ['Always be hot', 'Always be cold'],
  ['Talk to animals', 'Speak all human languages'],
  ['Never sleep', 'Never dream'],
  ['Lose all your memories', 'Never make new memories'],
  ['Be famous for 5 years', 'Anonymous forever but do work you love'],
  ['Have no arms', 'Have no legs'],
];
module.exports = {
  data: new SlashCommandBuilder().setName('wyr').setDescription('Would You Rather question'),
  async execute(client, interaction) {
    const q = questions[Math.floor(Math.random() * questions.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🤷 Would You Rather...').setDescription(`**🅰️ ${q[0]}**\n\n**OR**\n\n**🅱️ ${q[1]}**`).setColor(0xFF6B6B).setFooter({ text: 'React with 🅰️ or 🅱️!' }).setTimestamp()] });
  },
};
