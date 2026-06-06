const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dares = [
  "Change your nickname to something embarrassing for 1 hour.", "Send a random emoji to your last contact.",
  "Type everything backwards for the next 5 minutes.", "Use only emojis for the next 3 messages.",
  "Change your profile picture to a potato for 30 minutes.", "Sing a song in VC.",
  "Speak with an accent for the next 10 minutes.", "Tell a joke in the next 5 minutes.",
  "Say something nice about everyone in this server.", "Do 10 push-ups. No cap.",
  "Post your best dance move GIF.", "Tell us your most cringe memory.",
  "Copy the last message you sent in another channel here.", "Pretend to be a bot for 5 minutes.",
  "Describe your personality with only 3 emojis.", "Do a tongue twister 3 times fast in VC.",
];
module.exports = {
  data: new SlashCommandBuilder().setName('dare').setDescription('Get a dare challenge (Truth or Dare)')
    .addUserOption(o => o.setName('user').setDescription('User to dare')),
  async execute(client, interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const dare = dares[Math.floor(Math.random() * dares.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`😈 Dare for ${target.username}`).setDescription(`**${dare}**`).setColor(0xED4245).setFooter({ text: 'Truth or Dare · No backing out!' }).setTimestamp()] });
  },
};
