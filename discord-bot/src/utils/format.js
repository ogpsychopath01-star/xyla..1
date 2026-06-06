const ms = require('ms');

module.exports = {
  duration: (ms_) => {
    if (!ms_) return '0s';
    const d = Math.floor(ms_ / 86400000);
    const h = Math.floor((ms_ % 86400000) / 3600000);
    const m = Math.floor((ms_ % 3600000) / 60000);
    const s = Math.floor((ms_ % 60000) / 1000);
    return [d && `${d}d`, h && `${h}h`, m && `${m}m`, s && `${s}s`].filter(Boolean).join(' ') || '0s';
  },
  msToTime: (duration) => {
    const s = Math.floor((duration / 1000) % 60).toString().padStart(2, '0');
    const m = Math.floor((duration / (1000 * 60)) % 60).toString().padStart(2, '0');
    const h = Math.floor(duration / (1000 * 60 * 60));
    return h ? `${h}:${m}:${s}` : `${m}:${s}`;
  },
  capitalize: (str) => str.charAt(0).toUpperCase() + str.slice(1).toLowerCase(),
  titleCase: (str) => str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' '),
  truncate: (str, max = 100) => str.length > max ? str.slice(0, max - 3) + '...' : str,
  ordinal: (n) => {
    const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  },
  number: (n) => n.toLocaleString(),
  bytes: (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(2) + ' KB';
    if (bytes < 1073741824) return (bytes / 1048576).toFixed(2) + ' MB';
    return (bytes / 1073741824).toFixed(2) + ' GB';
  },
  progress: (current, total, length = 20) => {
    const filled = Math.round((current / total) * length);
    const bar = '█'.repeat(filled) + '░'.repeat(length - filled);
    const pct = Math.round((current / total) * 100);
    return `\`${bar}\` ${pct}%`;
  },
  codeBlock: (lang, content) => `\`\`\`${lang}\n${content}\n\`\`\``,
  inlineCode: (str) => `\`${str}\``,
  bold: (str) => `**${str}**`,
  italic: (str) => `*${str}*`,
  strikethrough: (str) => `~~${str}~~`,
  underline: (str) => `__${str}__`,
  spoiler: (str) => `||${str}||`,
  hyperlink: (text, url) => `[${text}](${url})`,
  randomFrom: (arr) => arr[Math.floor(Math.random() * arr.length)],
  pluralize: (count, word, suffix = 's') => `${count} ${word}${count !== 1 ? suffix : ''}`,
};
