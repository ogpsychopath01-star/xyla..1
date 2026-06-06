module.exports = {
  name: 'messageCreate',
  async execute(client, message) {
    if (message.author.bot || !message.guild) return;

    // Snipe storage
    // (stored on messageDelete)

    // AI Chat Channel
    const aiCfg = client.db.prepare('SELECT * FROM ai_config WHERE guild_id = ?').get(message.guild.id);
    if (aiCfg && aiCfg.channel_id === message.channel.id && aiCfg.enabled) {
      await handleAIChat(client, message, aiCfg);
      return;
    }

    // Custom commands (prefix-less)
    const customCmds = client.db.prepare('SELECT * FROM custom_commands WHERE guild_id = ?').all(message.guild.id);
    const lowerContent = message.content.toLowerCase();
    for (const cc of customCmds) {
      if (lowerContent === cc.trigger.toLowerCase() || lowerContent.startsWith(cc.trigger.toLowerCase() + ' ')) {
        client.db.prepare('UPDATE custom_commands SET uses = uses + 1 WHERE id = ?').run(cc.id);
        await message.channel.send(cc.response).catch(() => {});
        break;
      }
    }

    // XP / Leveling
    await handleXP(client, message);

    // Automod
    await handleAutomod(client, message);
  },
};

async function handleAIChat(client, message, cfg) {
  try {
    const axios = require('axios');
    if (!client.aiChats.has(message.channel.id)) client.aiChats.set(message.channel.id, []);
    const history = client.aiChats.get(message.channel.id);
    history.push({ role: 'user', parts: [{ text: message.content }] });
    if (history.length > 20) history.splice(0, history.length - 20);

    await message.channel.sendTyping();

    if (process.env.GEMINI_API_KEY) {
      const res = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
        { contents: history, systemInstruction: { parts: [{ text: cfg.system_prompt || 'You are Xyla, a helpful Discord bot.' }] } }
      );
      const text = res.data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response.';
      history.push({ role: 'model', parts: [{ text }] });
      client.aiChats.set(message.channel.id, history);
      const chunks = text.match(/[\s\S]{1,1900}/g) || [text];
      for (const chunk of chunks) await message.reply(chunk).catch(() => {});
    } else {
      await message.reply('AI is not configured. Ask the server owner to set an API key.').catch(() => {});
    }
  } catch (e) {
    await message.reply('❌ AI error. Please try again.').catch(() => {});
  }
}

async function handleXP(client, message) {
  try {
    const cfg = client.db.prepare('SELECT * FROM level_config WHERE guild_id = ?').get(message.guild.id);
    if (!cfg || !cfg.enabled) return;

    // Check no-xp channel/role
    const noXpCh = client.db.prepare('SELECT 1 FROM no_xp_channels WHERE guild_id = ? AND channel_id = ?').get(message.guild.id, message.channel.id);
    if (noXpCh) return;
    const member = message.member;
    if (member) {
      const noXpRole = client.db.prepare('SELECT 1 FROM no_xp_roles WHERE guild_id = ? AND role_id IN (' + member.roles.cache.map(() => '?').join(',') + ')').get(message.guild.id, ...member.roles.cache.map(r => r.id));
      if (noXpRole) return;
    }

    const xpKey = `${message.guild.id}-${message.author.id}`;
    if (client.cooldowns.has('xp_' + xpKey)) return;
    client.cooldowns.set('xp_' + xpKey, true);
    setTimeout(() => client.cooldowns.delete('xp_' + xpKey), 60000);

    const xp = Math.floor(Math.random() * (cfg.xp_max - cfg.xp_min + 1)) + cfg.xp_min;
    const gainedXp = Math.floor(xp * (cfg.xp_rate || 1));

    let row = client.db.prepare('SELECT * FROM levels WHERE guild_id = ? AND user_id = ?').get(message.guild.id, message.author.id);
    if (!row) {
      client.db.prepare('INSERT INTO levels (guild_id, user_id, xp, level, messages) VALUES (?, ?, 0, 0, 0)').run(message.guild.id, message.author.id);
      row = { xp: 0, level: 0, messages: 0 };
    }

    const newXp = row.xp + gainedXp;
    const newMsgs = row.messages + 1;
    const xpForNextLevel = (row.level + 1) * 100 * (row.level + 1);

    if (newXp >= xpForNextLevel) {
      const newLevel = row.level + 1;
      client.db.prepare('UPDATE levels SET xp = ?, level = ?, messages = ? WHERE guild_id = ? AND user_id = ?').run(newXp, newLevel, newMsgs, message.guild.id, message.author.id);

      // Level up message
      const lvlMsg = (cfg.message || 'GG {user}, you leveled up to **Level {level}**! 🎉')
        .replace('{user}', message.author.toString())
        .replace('{level}', newLevel);

      const targetChannel = cfg.channel_id ? message.guild.channels.cache.get(cfg.channel_id) : message.channel;
      if (targetChannel) await targetChannel.send(lvlMsg).catch(() => {});

      // Level roles
      const lvlRole = client.db.prepare('SELECT role_id FROM level_roles WHERE guild_id = ? AND level = ?').get(message.guild.id, newLevel);
      if (lvlRole && message.member) {
        const role = message.guild.roles.cache.get(lvlRole.role_id);
        if (role) await message.member.roles.add(role).catch(() => {});
      }
    } else {
      client.db.prepare('UPDATE levels SET xp = ?, messages = ? WHERE guild_id = ? AND user_id = ?').run(newXp, newMsgs, message.guild.id, message.author.id);
    }
  } catch (e) {}
}

async function handleAutomod(client, message) {
  try {
    const cfg = client.db.prepare('SELECT * FROM automod_config WHERE guild_id = ?').get(message.guild.id);
    if (!cfg || !cfg.enabled) return;

    // Bypass check
    const bypass = client.db.prepare('SELECT 1 FROM automod_whitelist WHERE guild_id = ? AND (type = \'channel\' AND target_id = ? OR type = \'role\')').get(message.guild.id, message.channel.id);
    if (bypass) return;
    if (message.member?.permissions.has('ManageMessages')) return;

    const content = message.content;
    let violated = false;
    let reason = '';

    // Bad words
    const words = client.db.prepare('SELECT word FROM automod_words WHERE guild_id = ?').all(message.guild.id);
    for (const { word } of words) {
      if (content.toLowerCase().includes(word.toLowerCase())) {
        violated = true; reason = 'Blocked word detected'; break;
      }
    }

    // Anti link
    if (!violated && cfg.anti_link && /https?:\/\/[^\s]+/i.test(content)) {
      violated = true; reason = 'Links are not allowed';
    }

    // Anti invite
    if (!violated && cfg.anti_invite && /discord\.gg\/|discord\.com\/invite\//i.test(content)) {
      violated = true; reason = 'Discord invites are not allowed';
    }

    // Anti caps
    if (!violated && cfg.anti_caps && content.length > 8) {
      const upper = content.replace(/[^a-zA-Z]/g, '');
      if (upper.length > 0 && (upper.replace(/[^A-Z]/g, '').length / upper.length) * 100 > cfg.caps_threshold) {
        violated = true; reason = 'Too many caps';
      }
    }

    // Anti mention
    if (!violated && cfg.anti_mention && message.mentions.users.size + message.mentions.roles.size > cfg.max_mentions) {
      violated = true; reason = 'Too many mentions';
    }

    if (!violated) return;

    await message.delete().catch(() => {});
    const warn = await message.channel.send(`⚠️ <@${message.author.id}>, **${reason}**. Please follow the server rules.`).catch(() => null);
    if (warn) setTimeout(() => warn.delete().catch(() => {}), 5000);

    // Log
    if (cfg.log_channel) {
      const { EmbedBuilder } = require('discord.js');
      const logCh = message.guild.channels.cache.get(cfg.log_channel);
      if (logCh) {
        const e = new EmbedBuilder()
          .setTitle('🛡️ AutoMod Action')
          .setColor(0xFEE75C)
          .addFields(
            { name: 'User', value: `${message.author.tag} (${message.author.id})`, inline: true },
            { name: 'Channel', value: `${message.channel}`, inline: true },
            { name: 'Reason', value: reason, inline: true },
            { name: 'Message', value: content.slice(0, 1000) || 'empty' }
          ).setTimestamp();
        await logCh.send({ embeds: [e] }).catch(() => {});
      }
    }
  } catch (e) {}
}
