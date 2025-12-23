const express = require("express");
const fetch = require("node-fetch");
require("dotenv").config();

const app = express();
app.use(express.static("public"));

app.get("/random-user", async (req, res) => {
  try {
    const userResp = await fetch("https://randomuser.me/api/");
    const userData = await userResp.json();
    const u = userData.results[0];

    const user = {
      firstName: u.name.first,
      lastName: u.name.last,
      gender: u.gender,
      picture: u.picture.large,
      age: u.dob.age,
      dob: u.dob.date,
      city: u.location.city,
      country: u.location.country,
      address: `${u.location.street.name} ${u.location.street.number}`
    };

    
    const countryResp = await fetch(`https://restcountries.com/v3.1/name/${user.country}`);
    const countryData = await countryResp.json();
    const c = countryData[0];

    const countryInfo = {
      name: c.name.common,
      capital: c.capital ? c.capital[0] : "N/A",
      languages: c.languages ? Object.values(c.languages).join(", ") : "N/A",
      currency: c.currencies ? Object.keys(c.currencies)[0] : "N/A",
      flag: c.flags.png
    };

    
    const currency = countryInfo.currency;
    const rateResp = await fetch(`https://v6.exchangerate-api.com/v6/${process.env.EXCHANGE_API_KEY}/latest/${currency}`);
    const rateData = await rateResp.json();

    const rates = {
      toUSD: rateData.conversion_rates.USD,
      toKZT: rateData.conversion_rates.KZT
    };

    
    const newsResp = await fetch(
      `https://newsapi.org/v2/everything?q=${user.country}&language=en&pageSize=5&apiKey=${process.env.NEWS_API_KEY}`
    );
    const newsData = await newsResp.json();


    

    const headlines = newsData.articles.map(a => ({
      title: a.title,
      description: a.description,
      image: a.urlToImage,
      url: a.url
    }));

    res.json({ user, countryInfo, rates, headlines });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
