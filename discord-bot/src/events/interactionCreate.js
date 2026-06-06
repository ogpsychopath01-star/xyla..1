const { InteractionType } = require('discord.js');
const embed = require('../utils/embed');
const perms = require('../utils/permissions');
const logger = require('../utils/logger');

module.exports = {
  name: 'interactionCreate',
  async execute(client, interaction) {
    if (interaction.isChatInputCommand()) {
      const cmd = client.commands.get(interaction.commandName);
      if (!cmd) return;

      // Blacklist check
      if (perms.isBlacklisted(client.db, interaction.user.id)) {
        return interaction.reply({ embeds: [embed.error('Blacklisted', 'You are blacklisted from using this bot.')], ephemeral: true });
      }

      // Cooldown
      if (cmd.cooldown) {
        const remaining = perms.checkCooldown(client, cmd.data.name, interaction.user.id, cmd.cooldown);
        if (remaining > 0) {
          return interaction.reply({ embeds: [embed.warn('Cooldown', `Please wait **${remaining}s** before using this command again.`)], ephemeral: true });
        }
      }

      // Premium check
      if (cmd.premium && !perms.isPremium(client.db, interaction.user.id) && !perms.isOwner(client, interaction.user.id)) {
        return interaction.reply({ embeds: [embed.premium('Premium Required', 'This command is for **premium users** only.\nUse `/premium info` to learn more.')], ephemeral: true });
      }

      // Owner only
      if (cmd.ownerOnly && !perms.isOwner(client, interaction.user.id)) {
        return interaction.reply({ embeds: [embed.error('Owner Only', 'This command is restricted to the bot owner.')], ephemeral: true });
      }

      // Guild only
      if (cmd.guildOnly && !interaction.guild) {
        return interaction.reply({ embeds: [embed.error('Server Only', 'This command can only be used in a server.')], ephemeral: true });
      }

      // User permissions
      if (cmd.userPerms && interaction.guild) {
        const missing = cmd.userPerms.filter(p => !interaction.member.permissions.has(p));
        if (missing.length) {
          return interaction.reply({ embeds: [embed.error('Missing Permissions', `You need: ${missing.map(p => `\`${p}\``).join(', ')}`)], ephemeral: true });
        }
      }

      // Bot permissions
      if (cmd.botPerms && interaction.guild) {
        const missing = cmd.botPerms.filter(p => !interaction.guild.members.me.permissions.has(p));
        if (missing.length) {
          return interaction.reply({ embeds: [embed.error('Bot Missing Permissions', `I need: ${missing.map(p => `\`${p}\``).join(', ')}`)], ephemeral: true });
        }
      }

      try {
        await cmd.execute(client, interaction);
      } catch (err) {
        logger.error(`Command ${cmd.data.name} errored:`, err);
        const errEmbed = embed.error('Error', 'An unexpected error occurred. Please try again.');
        if (interaction.replied || interaction.deferred) {
          await interaction.editReply({ embeds: [errEmbed] }).catch(() => {});
        } else {
          await interaction.reply({ embeds: [errEmbed], ephemeral: true }).catch(() => {});
        }
      }
    }

    if (interaction.isButton()) {
      // Ticket buttons
      if (interaction.customId.startsWith('ticket_')) {
        const ticketModule = require('../commands/tickets/ticket');
        if (ticketModule.handleButton) return ticketModule.handleButton(client, interaction);
      }
      // Giveaway entries
      if (interaction.customId.startsWith('giveaway_enter_')) {
        const gModule = require('../commands/giveaway/giveaway');
        if (gModule.handleButton) return gModule.handleButton(client, interaction);
      }
    }

    if (interaction.isStringSelectMenu()) {
      if (interaction.customId.startsWith('rr_')) {
        const rrModule = require('../commands/reaction-roles/reactionrole');
        if (rrModule.handleSelect) return rrModule.handleSelect(client, interaction);
      }
    }
  },
};
