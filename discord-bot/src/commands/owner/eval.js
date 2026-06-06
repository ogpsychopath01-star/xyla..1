const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { inspect } = require('util');
module.exports = {
  data: new SlashCommandBuilder().setName('eval').setDescription('[OWNER] Evaluate JavaScript code')
    .addStringOption(o => o.setName('code').setDescription('Code to evaluate').setRequired(true))
    .addBooleanOption(o => o.setName('async').setDescription('Wrap in async function'))
    .addBooleanOption(o => o.setName('silent').setDescription('Silent output')),
  ownerOnly: true,
  async execute(client, interaction) {
    if (interaction.user.id !== process.env.OWNER_ID) return interaction.reply({ content: '❌ Owner only.', ephemeral: true });
    let code = interaction.options.getString('code');
    const async_ = interaction.options.getBoolean('async');
    if (async_) code = `(async () => { ${code} })()`;
    const start = Date.now();
    try {
      let result = eval(code);
      if (result instanceof Promise) result = await result;
      const duration = Date.now() - start;
      let output = inspect(result, { depth: 2, maxArrayLength: 50 });
      if (output.length > 4000) output = output.slice(0, 4000) + '...';
      if (!interaction.options.getBoolean('silent')) {
        await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Eval Success').addFields({ name: '📥 Input', value: `\`\`\`js\n${code.slice(0, 1000)}\n\`\`\`` }, { name: '📤 Output', value: `\`\`\`js\n${output}\n\`\`\`` }, { name: '⏱️ Time', value: `${duration}ms`, inline: true }, { name: '📋 Type', value: typeof result, inline: true }).setColor(0x57F287).setTimestamp()], ephemeral: true });
      } else { await interaction.reply({ content: '✅ Executed silently.', ephemeral: true }); }
    } catch (err) {
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('❌ Eval Error').addFields({ name: '📥 Input', value: `\`\`\`js\n${code.slice(0, 1000)}\n\`\`\`` }, { name: '❌ Error', value: `\`\`\`js\n${err.stack?.slice(0, 1000) || err.message}\n\`\`\`` }).setColor(0xED4245).setTimestamp()], ephemeral: true });
    }
  },
};
