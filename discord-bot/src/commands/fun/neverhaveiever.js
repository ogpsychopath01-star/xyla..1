const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const statements = [
  "Never have I ever gone skydiving.", "Never have I ever eaten a whole pizza alone.",
  "Never have I ever lied to get out of trouble.", "Never have I ever broken a bone.",
  "Never have I ever stayed up for 24+ hours.", "Never have I ever met a celebrity.",
  "Never have I ever cried at a movie.", "Never have I ever accidentally sent a message to the wrong person.",
  "Never have I ever eaten sushi.", "Never have I ever won a contest.",
  "Never have I ever ghosted someone.", "Never have I ever walked into a glass door.",
  "Never have I ever traveled outside my country.", "Never have I ever deleted an app and reinstalled it the same day.",
  "Never have I ever read a book in one day.", "Never have I ever been in a fist fight.",
  "Never have I ever fallen asleep in class.", "Never have I ever cheated on a test.",
  "Never have I ever spoken to a stranger and become best friends.", "Never have I ever been on TV.",
];
module.exports = {
  data: new SlashCommandBuilder().setName('neverhaveiever').setDescription('Get a Never Have I Ever statement'),
  async execute(client, interaction) {
    const stmt = statements[Math.floor(Math.random() * statements.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🙋 Never Have I Ever').setDescription(`**${stmt}**\n\nReact with ✅ if you HAVE, ❌ if you HAVEN'T!`).setColor(0xFF6B6B).setTimestamp()] });
    const msg = await interaction.fetchReply();
    await msg.react('✅');
    await msg.react('❌');
  },
};
