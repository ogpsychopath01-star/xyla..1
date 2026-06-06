const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { exec } = require('child_process');
module.exports = {
  data: new SlashCommandBuilder().setName('exec').setDescription('[OWNER] Execute a shell command')
    .addStringOption(o => o.setName('command').setDescription('Shell command').setRequired(true)),
  ownerOnly: true,
  async execute(client, interaction) {
    if (interaction.user.id !== process.env.OWNER_ID) return interaction.reply({ content: '❌ Owner only.', ephemeral: true });
    const cmd = interaction.options.getString('command');
    // Basic safety filter
    const blocked = ['rm -rf', 'mkfs', 'dd if=', ':(){:|:&};:', 'shutdown', 'reboot', 'format'];
    if (blocked.some(b => cmd.includes(b))) return interaction.reply({ content: '❌ Blocked command.', ephemeral: true });
    await interaction.deferReply({ ephemeral: true });
    exec(cmd, { timeout: 10000, maxBuffer: 1024 * 512 }, async (err, stdout, stderr) => {
      const output = (stdout || '') + (stderr ? `\nSTDERR:\n${stderr}` : '');
      const truncated = output.length > 3800 ? output.slice(0, 3800) + '...' : output;
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle(`🖥️ Exec: ${cmd.slice(0, 50)}`).setDescription(`\`\`\`\n${truncated || '(no output)'}\n\`\`\``).setColor(err ? 0xED4245 : 0x57F287).setTimestamp()] });
    });
  },
};
