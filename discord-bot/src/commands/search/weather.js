const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('weather').setDescription('Get weather information for a city')
    .addStringOption(o => o.setName('city').setDescription('City name').setRequired(true)),
  cooldown: 5,
  async execute(client, interaction) {
    const city = interaction.options.getString('city');
    const apiKey = process.env.WEATHER_API_KEY;
    await interaction.deferReply();
    if (!apiKey) {
      // Use wttr.in as fallback (no API key needed)
      try {
        const res = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);
        const data = await res.json();
        const cc = data.current_condition[0];
        const area = data.nearest_area[0];
        const areaName = area.areaName[0].value;
        const country = area.country[0].value;
        const desc = cc.weatherDesc[0].value;
        const temp = cc.temp_C;
        const feels = cc.FeelsLikeC;
        const humidity = cc.humidity;
        const wind = cc.windspeedKmph;
        const vis = cc.visibility;
        const emoji = desc.toLowerCase().includes('sun') ? '☀️' : desc.toLowerCase().includes('rain') ? '🌧️' : desc.toLowerCase().includes('cloud') ? '☁️' : desc.toLowerCase().includes('snow') ? '❄️' : '🌤️';
        const e = new EmbedBuilder().setTitle(`${emoji} Weather — ${areaName}, ${country}`)
          .addFields(
            { name: '🌡️ Temperature', value: `${temp}°C / ${Math.round(temp * 9/5 + 32)}°F`, inline: true },
            { name: '🤔 Feels Like', value: `${feels}°C`, inline: true },
            { name: '🌤️ Condition', value: desc, inline: true },
            { name: '💧 Humidity', value: `${humidity}%`, inline: true },
            { name: '💨 Wind', value: `${wind} km/h`, inline: true },
            { name: '👁️ Visibility', value: `${vis} km`, inline: true },
          ).setColor(0x5865F2).setTimestamp();
        return interaction.editReply({ embeds: [e] });
      } catch { return interaction.editReply({ content: '❌ City not found or weather API unavailable.' }); }
    }
    try {
      const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`);
      const data = await res.json();
      if (data.cod !== 200) return interaction.editReply({ content: `❌ City not found: ${city}` });
      const emoji = data.weather[0].main === 'Clear' ? '☀️' : data.weather[0].main === 'Rain' ? '🌧️' : data.weather[0].main === 'Snow' ? '❄️' : data.weather[0].main === 'Clouds' ? '☁️' : '🌤️';
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle(`${emoji} ${data.name}, ${data.sys.country}`).addFields(
        { name: '🌡️ Temp', value: `${data.main.temp.toFixed(1)}°C`, inline: true },
        { name: '🤔 Feels Like', value: `${data.main.feels_like.toFixed(1)}°C`, inline: true },
        { name: '☁️ Condition', value: data.weather[0].description, inline: true },
        { name: '💧 Humidity', value: `${data.main.humidity}%`, inline: true },
        { name: '💨 Wind', value: `${data.wind.speed} m/s`, inline: true },
      ).setColor(0x5865F2).setTimestamp()] });
    } catch { await interaction.editReply({ content: '❌ Failed to fetch weather.' }); }
  },
};
