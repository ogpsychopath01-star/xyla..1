const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const truths = [
  "What's your biggest fear?", "Have you ever lied to your best friend?",
  "What's the most embarrassing thing you've done?", "Who was your first crush?",
  "Have you ever cheated on a test?", "What's your biggest regret?",
  "What's the worst thing you've ever done?", "Have you ever stalked someone online?",
  "What's the most childish thing you still do?", "What's your biggest insecurity?",
  "Have you ever been in love?", "What's the silliest thing you're afraid of?",
  "Have you ever lied about your age?", "What's the most money you've ever stolen?",
  "What's your biggest secret?", "Have you ever pretended to be sick to avoid something?",
  "Who do you secretly dislike in this server?", "Have you ever broken a promise?",
  "What's the weirdest dream you've ever had?", "What's the most embarrassing text you've sent?",
];
module.exports = {
  data: new SlashCommandBuilder().setName('truth').setDescription('Get a truth question (Truth or Dare)')
    .addUserOption(o => o.setName('user').setDescription('User to ask')),
  async execute(client, interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const truth = truths[Math.floor(Math.random() * truths.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🤔 Truth for ${target.username}`).setDescription(`**${truth}**`).setColor(0x5865F2).setFooter({ text: 'Truth or Dare · Be honest!' }).setTimestamp()] });
  },
};
