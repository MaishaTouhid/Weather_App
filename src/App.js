import React, { useState } from "react";
import "./App.css";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  const API_KEY = "d4faf0e38111fc9d3506ec36d498ac7a";

  const fetchSuggestions = async (query) => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`
      );
      const data = await res.json();
      setSuggestions(data);
    } catch (err) {
      console.log(err);
    }
  };

  const getWeather = async (name = city, lat, lon) => {
    try {
      setError("");
      let url = "";
      if (lat && lon) {
        url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
      } else {
        url = `https://api.openweathermap.org/data/2.5/weather?q=${name}&appid=${API_KEY}&units=metric`;
      }
      const response = await fetch(url);
      if (!response.ok) throw new Error("city not found");
      const data = await response.json();
      setWeather(data);
      setCity(name);
      setSuggestions([]);
    } catch (err) {
      setError("❌ city not found. try again....");
      setWeather(null);
    }
  };
  return (
    <div className="app">
      <h1 className="title">🌏 Weather App</h1>

      <div className="searchbox">
        <input
          type="text"
          placeholder="Enter city...."
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            fetchSuggestions(e.target.value);
          }}
          onKeyDown={(e)=>{
            if(e.key === "Enter"){
              getWeather(city)
            }
          }}
        />
        <button onClick={() => getWeather(city)}> Search</button>
      </div>

      {suggestions.length > 0 && (
        <ul className="suggestions">
          {suggestions.map((s, idx) => (
            <li key={idx} onClick={() => getWeather(`${s.name},${s.country}`)}>
              {s.name},{s.country}{" "}
            </li>
          ))}
        </ul>
      )}
      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="weather-card">
          <h2>
            {weather.name},{weather.sys.country}
          </h2>
          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            alt="weather icon"
          />
          <p className="des">{weather.weather[0].description}</p>
          <p className="temp">{weather.main.temp}°C</p>
          <div className="details">
            <p> 🌡️Feels like:{weather.main.feels_like}°c</p>
            <p>⬆️Max temp:{weather.main.temp_max}°c</p>
            <p>⬇️Min temp:{weather.main.min_temp}°c</p>
            <p>💧Humidity:{weather.main.humidity}%</p>
            <p>⚡️Pressure:{weather.main.pressure} hpa</p>
            <p>☁️clouds:{weather.clouds.all}%</p>
            <p>🌫️Visibility:{weather.visibility / 100} km</p>
            <p>
              {" "}
              🌅sunrise:{" "}
              {new Date(weather.sys.sunrise * 1000).toLocaleTimeString()}
            </p>
            <p>
              🌆sunset:{" "}
              {new Date(weather.sys.sunset * 1000).toLocaleTimeString()}
            </p>
            <p>
              🌁Lat:{weather.coord.lat}, Lon:{weather.coord.lon}
            </p>
            <p> 🕑 Local Time:{" "}
              {new Date( Date.now() + weather.timezone * 1000 - new Date().getTimezoneOffset() * 60000 ).toLocaleTimeString()}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
