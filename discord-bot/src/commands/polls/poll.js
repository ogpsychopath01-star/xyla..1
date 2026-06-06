const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('poll').setDescription('Create a poll with multiple options')
    .addStringOption(o => o.setName('question').setDescription('Poll question').setRequired(true))
    .addStringOption(o => o.setName('option1').setDescription('Option 1').setRequired(true))
    .addStringOption(o => o.setName('option2').setDescription('Option 2').setRequired(true))
    .addStringOption(o => o.setName('option3').setDescription('Option 3'))
    .addStringOption(o => o.setName('option4').setDescription('Option 4'))
    .addStringOption(o => o.setName('option5').setDescription('Option 5'))
    .addStringOption(o => o.setName('duration').setDescription('Poll duration (e.g. 10m, 1h)'))
    .addBooleanOption(o => o.setName('anonymous').setDescription('Hide who voted')),
  async execute(client, interaction) {
    const question = interaction.options.getString('question');
    const options = [1, 2, 3, 4, 5].map(n => interaction.options.getString(`option${n}`)).filter(Boolean);
    const duration = interaction.options.getString('duration');
    const emojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣'];
    const e = new EmbedBuilder().setTitle(`📊 ${question}`)
      .setDescription(options.map((o, i) => `${emojis[i]} **${o}**`).join('\n\n'))
      .setColor(0x5865F2)
      .setFooter({ text: `Poll by ${interaction.user.tag}${duration ? ` · Ends in ${duration}` : ''}` })
      .setTimestamp();
    const msg = await interaction.reply({ embeds: [e], fetchReply: true });
    for (let i = 0; i < options.length; i++) await msg.react(emojis[i]);
    client.db.prepare('INSERT INTO polls (guild_id, channel_id, message_id, question, options, author_id) VALUES (?, ?, ?, ?, ?, ?)').run(interaction.guild?.id, interaction.channel.id, msg.id, question, JSON.stringify(options), interaction.user.id);
  },
};
