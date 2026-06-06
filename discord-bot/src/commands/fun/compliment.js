const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const compliments = [
  "You have an incredible smile that brightens everyone's day! ☀️",
  "You're genuinely one of the kindest people I know. 💖",
  "Your creativity and ideas are absolutely amazing! 🎨",
  "You make every room (and server) a better place! 🌟",
  "You are braver than you believe and stronger than you know. 💪",
  "The world is a better place with you in it! 🌍",
  "You have the ability to light up the room just by being there. ✨",
  "Your presence is a gift to everyone around you. 🎁",
  "You always know how to make people feel valued. 💛",
  "You are enough, exactly as you are. 🌹",
];
module.exports = {
  data: new SlashCommandBuilder().setName('compliment').setDescription('Give someone a compliment')
    .addUserOption(o => o.setName('user').setDescription('User to compliment')),
  async execute(client, interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const c = compliments[Math.floor(Math.random() * compliments.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`💝 Compliment for ${target.username}`).setDescription(c).setThumbnail(target.displayAvatarURL()).setColor(0xFF69B4).setFooter({ text: `From ${interaction.user.username} with love` }).setTimestamp()] });
  },
};
