const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const roasts = [
  "I'd roast you, but my parents told me not to burn trash.",
  "You're the reason they put instructions on shampoo.",
  "Somewhere out there, a tree is working hard to produce oxygen for you. Go apologize to it.",
  "You're not stupid; you just have bad luck thinking.",
  "If ignorance is bliss, you must be the happiest person alive.",
  "I've seen smarter people on a keyboard.",
  "You're proof that evolution can go backwards.",
  "Your WiFi signal has more personality than you.",
  "I'd give you a nasty look, but you've already got one.",
  "You're the human version of a participation trophy.",
];
module.exports = {
  data: new SlashCommandBuilder().setName('roast').setDescription('Roast a user')
    .addUserOption(o => o.setName('user').setDescription('User to roast').setRequired(true)),
  async execute(client, interaction) {
    const target = interaction.options.getUser('user');
    if (target.id === client.user.id) return interaction.reply({ content: 'Nice try! 😏', ephemeral: true });
    const roast = roasts[Math.floor(Math.random() * roasts.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🔥 Roasting ${target.username}`).setDescription(roast).setThumbnail(target.displayAvatarURL()).setColor(0xFF6B6B).setFooter({ text: `Requested by ${interaction.user.username} · Just for fun!` }).setTimestamp()] });
  },
};
