// Coin Walk data: coins, cities, things to buy. No logic, no screen code. Works in the browser (window.CoinData) and in Node (require).
(function (root) {
  "use strict";
  // ================= the rare coins =================
  // value: a rough price for a worn coin, used for the game's money. range: what we tell the kids. r: 2 uncommon … 5 legendary
  const RAR = ["", "", "Uncommon", "Rare", "Super rare", "Legendary"];
  const COINS = [
    { id: "wheat", name: "Wheat penny", years: "1909–1958", metal: "copper", d: "1¢", r: 2, value: .1, range: "A few cents to 10¢", look: "Two stalks of wheat on the back.", fact: "The first US coin made for everyday spending with a real person on it: Abraham Lincoln." },
    { id: "indian", name: "Indian Head penny", years: "1859–1909", metal: "copper", d: "1¢", r: 2, value: 2, range: "About $1–$3", look: "Lady Liberty wearing a feathered headdress, and the word LIBERTY on her headband.", fact: "These pennies were in people's pockets during the Civil War." },
    { id: "steel", name: "1943 steel penny", years: "1943", metal: "steel", d: "1¢", r: 3, value: .5, range: "About 10¢–$1", look: "A penny that's silver-grey, not brown! A magnet sticks to it.", fact: "Copper was needed for World War II, so pennies were steel for one year." },
    { id: "d1914", name: "1914-D wheat penny", years: "1914", metal: "copper", d: "1¢", r: 4, value: 200, range: "About $150–$300, even worn", look: "A wheat penny dated 1914 with a little D under the date.", fact: "Only about 1.2 million were made in Denver, and most got used up." },
    { id: "vdb", name: "1909-S VDB penny", years: "1909", metal: "copper", d: "1¢", r: 5, value: 900, range: "About $700–$1,500, even worn", look: "1909 with an S under the date, and VDB at the bottom of the back.", fact: "VDB are the designer's initials. Only about 484,000 were made." },
    { id: "dd1955", name: "1955 doubled die penny", years: "1955", metal: "copper", d: "1¢", r: 5, value: 1500, range: "About $1,000–$2,000, even worn", look: "The date and the words IN GOD WE TRUST look doubled, like you're seeing double.", fact: "The stamp that made these coins was doubled by mistake, so every coin from it looks doubled." },
    { id: "vnickel", name: "Liberty \"V\" nickel", years: "1883–1912", metal: "nickel", d: "5¢", r: 2, value: 3, range: "About $1–$5", look: "A big Roman numeral V on the back. That V means 5.", fact: "Some people gold-plated them and tried to spend them as $5 gold coins!" },
    { id: "buffalo", name: "Buffalo nickel", years: "1913–1938", metal: "nickel", d: "5¢", r: 2, value: 1, range: "About $1, more if the date shows", look: "An American bison on the back, and a Native American face on the front.", fact: "The date wore off fast, so many old ones have no date left." },
    { id: "threeleg", name: "1937-D three-legged buffalo", years: "1937", metal: "nickel", d: "5¢", r: 5, value: 800, range: "About $600–$1,200, even worn", look: "A 1937-D buffalo nickel where the bison has only THREE legs.", fact: "A worker polished the die too hard and rubbed one leg off." },
    { id: "warnickel", name: "Silver war nickel", years: "1942–1945", metal: "silver", d: "5¢", r: 2, value: 2, range: "About $1.50–$3 (it has silver)", look: "A big P, D or S above Monticello's dome on the back.", fact: "Nickel metal was needed for the war, so these have silver in them." },
    { id: "silverdime", name: "Silver dime", years: "1946–1964", metal: "silver", d: "10¢", r: 2, value: 2.5, range: "About $2–$3 (90% silver)", look: "A dime dated 1964 or older. Look at the edge: no brown stripe!", fact: "Collectors check dime edges for a copper stripe. No stripe = silver!" },
    { id: "mercury", name: "Mercury dime", years: "1916–1945", metal: "silver", d: "10¢", r: 3, value: 3, range: "About $2–$4 (90% silver)", look: "A face with a winged cap on the front.", fact: "It's not Mercury. It's Lady Liberty with wings on her cap!" },
    { id: "d1916", name: "1916-D Mercury dime", years: "1916", metal: "silver", d: "10¢", r: 5, value: 1200, range: "About $1,000 or more, even worn", look: "A Mercury dime dated 1916 with a D on the back, near the bottom.", fact: "Only 264,000 were made: the rarest Mercury dime of all." },
    { id: "slq", name: "Standing Liberty quarter", years: "1916–1930", metal: "silver", d: "25¢", r: 3, value: 8, range: "About $5–$15 (silver)", look: "Lady Liberty standing in a gateway holding a shield.", fact: "The date was on a raised step, so it wore off. Many have no date now." },
    { id: "silverquarter", name: "Silver Washington quarter", years: "1932–1964", metal: "silver", d: "25¢", r: 3, value: 6, range: "About $5–$7 (90% silver)", look: "An eagle on the back, a date of 1964 or earlier, no copper stripe on the edge.", fact: "In 1965 silver got too expensive, so quarters stopped having it." },
    { id: "d1932", name: "1932-D Washington quarter", years: "1932", metal: "silver", d: "25¢", r: 4, value: 150, range: "About $100–$200, even worn", look: "A quarter dated 1932 with a D on the back under the eagle.", fact: "It was the very first year of the Washington quarter, and few were made in Denver." },
    { id: "wquarter", name: "W quarter", years: "2019–2020", metal: "silver-clad", d: "25¢", r: 3, value: 10, range: "About $5–$15", look: "A little W on the front, by Washington's ponytail.", fact: "The West Point Mint made them on purpose so kids could find them in change." },
    { id: "wisconsin", name: "2004 Wisconsin extra leaf", years: "2004", metal: "silver-clad", d: "25¢", r: 4, value: 100, range: "About $50 to a few hundred", look: "On the Wisconsin quarter, an extra leaf on the corn stalk. The photo is a normal one: count the leaves!", fact: "It's a mistake from the mint, and nobody knows for sure how it happened." },
    { id: "walking", name: "Walking Liberty half dollar", years: "1916–1947", metal: "silver", d: "50¢", r: 3, value: 15, range: "About $12–$20 (silver)", look: "Lady Liberty walking toward the sun, wrapped in a flag.", fact: "Lots of people think it's the most beautiful US coin ever made." },
    { id: "franklin", name: "Franklin half dollar", years: "1948–1963", metal: "silver", d: "50¢", r: 3, value: 12, range: "About $10–$15 (silver)", look: "Benjamin Franklin on the front and the Liberty Bell (with its crack!) on the back.", fact: "Look for the crack in the bell. It's really there!" },
    { id: "silverhalf", name: "1964 Kennedy half", years: "1964", metal: "silver", d: "50¢", r: 3, value: 12, range: "About $10–$15 (90% silver)", look: "A Kennedy half with the date 1964.", fact: "People saved them to remember President Kennedy instead of spending them." },
    { id: "morgan", name: "Morgan silver dollar", years: "1878–1921", metal: "silver", d: "$1", r: 4, value: 40, range: "About $30–$60 (lots of silver)", look: "A big heavy silver coin with Lady Liberty and an eagle with spread wings.", fact: "Many sat in bank vaults for decades, so lots still look new." },
    { id: "peace", name: "Peace dollar", years: "1921–1935", metal: "silver", d: "$1", r: 4, value: 35, range: "About $30–$50 (lots of silver)", look: "A big silver coin with an eagle on a rock and the word PEACE.", fact: "It was made to celebrate the end of World War I." },
    { id: "silvereagle", name: "American Silver Eagle", years: "1986–now", metal: "silver", d: "$1", r: 3, value: 40, range: "A bit more than an ounce of silver is worth", look: "A shiny 1-ounce silver coin with Walking Liberty on the front.", fact: "It's pure silver: 99.9%. People buy them to save, not to spend." },
    { id: "cheerios", name: "2000 Cheerios dollar", years: "2000", metal: "gold", d: "$1", r: 5, value: 5000, range: "Thousands of dollars", look: "A 2000 golden dollar whose eagle has extra-detailed tail feathers. They came in boxes of Cheerios!", fact: "Nobody knew they were special until 2005." },
    { id: "eagle20", name: "$20 gold Double Eagle", years: "1850–1933", metal: "gold", d: "$20", r: 5, value: 3000, range: "Thousands of dollars (almost an ounce of gold)", look: "A heavy gold coin. The famous one shows Lady Liberty striding forward with a torch.", fact: "In 1933 the US stopped making gold coins for spending." },
    // ---- around the world ----
    { id: "kew50p", country: "UK", name: "Kew Gardens 50p", years: "2009", metal: "silver-clad", d: "50p", r: 4, value: 150, range: "About £100–£200 (about $130–$260)", look: "A 50p with a Chinese pagoda on the back.", fact: "Only 210,000 were made. That's very few for a 50p!" },
    { id: "undated20p", country: "UK", name: "Undated 20p", years: "2008", metal: "silver-clad", d: "20p", r: 4, value: 70, range: "About £50–£100", look: "A 20p with no date anywhere on it!", fact: "The mint used the wrong front design, so the date got left off." },
    { id: "sixpence", country: "UK", name: "Silver sixpence", years: "before 1947", metal: "silver", d: "6d", r: 2, value: 2, range: "About £1–£2 (silver)", look: "A tiny coin that says SIX PENCE, dated 1946 or earlier.", fact: "Brides put a sixpence in their shoe for good luck." },
    { id: "britannia", country: "UK", name: "Silver Britannia", years: "1997–now", metal: "silver", d: "£2", r: 3, value: 40, range: "A bit more than an ounce of silver", look: "Britannia with a shield and a trident.", fact: "Britannia has been on British coins for over 300 years." },
    { id: "showa62", country: "Japan", name: "1987 (Showa 62) 50 yen", years: "1987", metal: "nickel", d: "50¥", r: 4, value: 12, range: "About ¥1,000–¥3,000 ($7–$20)", look: "A 50 yen coin with a hole and chrysanthemum flowers, dated 昭和六十二年 (Showa 62).", fact: "That year they were only made for collector sets, not for spending." },
    { id: "showa64", country: "Japan", name: "Showa 64 (1989) coin", years: "1989", metal: "copper", d: "10¥", r: 3, value: 2, range: "A few times its face value", look: "A coin dated 昭和六十四年 (Showa 64).", fact: "This date lasted only 7 days! Fun to find, but not worth much." },
    { id: "olympic1000", country: "Japan", name: "1964 Tokyo Olympics 1,000 yen", years: "1964", metal: "silver", d: "1000¥", r: 4, value: 70, range: "About ¥10,000 ($70)", look: "A big silver coin with Mount Fuji and cherry blossoms.", fact: "It was Japan's first commemorative coin, made for the first Olympics in Asia." },
    { id: "grace", country: "Monaco", name: "Monaco Grace Kelly €2", years: "2007", metal: "gold", d: "€2", r: 5, value: 2000, range: "About €1,500–€3,000", look: "A €2 coin from Monaco with the face of Princess Grace.", fact: "Only about 20,000 were made. It's the most famous €2 coin." },
    { id: "vatican", country: "Vatican", name: "Vatican euro coin", years: "2002–now", metal: "gold", d: "€", r: 3, value: 10, range: "A few euros to €20+", look: "A euro with the word VATICANO on it.", fact: "The Vatican is the smallest country in the world, so its coins are scarce." },
    { id: "semeuse", country: "France", name: "Silver 5 francs Semeuse", years: "1960–1969", metal: "silver", d: "5F", r: 3, value: 15, range: "About $10–$15 (silver)", look: "Marianne sowing seeds, walking toward the sun.", fact: "France used francs before euros arrived in 2002." },
    { id: "mule2000", country: "Australia", name: "2000 $1 mule", years: "2000", metal: "gold", d: "$1", r: 4, value: 1500, range: "About A$1,000–A$4,000", look: "A 2000 Australian $1 coin with a DOUBLE rim around the Queen's head.", fact: "The mint used a 10 cent design by mistake, so the edge got two rims." },
    { id: "penny1930", country: "Australia", name: "1930 penny", years: "1930", metal: "copper", d: "1d", r: 5, value: 20000, range: "About A$20,000 or more, even worn", look: "An Australian penny dated 1930.", fact: "Nobody knows exactly how many were made. It's Australia's most famous coin." },
    { id: "round50c", country: "Australia", name: "1966 round 50c", years: "1966", metal: "silver", d: "50c", r: 3, value: 12, range: "About A$15 (80% silver)", look: "A round 50 cent coin (newer ones have 12 sides!).", fact: "Its silver was worth more than 50c, so they stopped making it. The new one has 12 sides so nobody mixes it up with a 20c." },
    { id: "dollar1948", country: "Canada", name: "1948 silver dollar", years: "1948", metal: "silver", d: "$1", r: 5, value: 1000, range: "About C$1,000 or more", look: "A Canadian silver dollar dated 1948 with a canoe on the back.", fact: "The new tools for 1948 came late, so very few were made." },
    { id: "maple", country: "Canada", name: "Silver Maple Leaf", years: "1988–now", metal: "silver", d: "$5", r: 3, value: 40, range: "A bit more than an ounce of silver", look: "A shiny silver coin with one big maple leaf.", fact: "It's 99.99% pure silver, purer than almost any other coin." },
    { id: "centenario", country: "Mexico", name: "50 pesos Centenario", years: "1921–1947", metal: "gold", d: "50$", r: 5, value: 4000, range: "Thousands of dollars (over an ounce of gold)", look: "A big gold coin with an angel holding a wreath and two volcanoes.", fact: "It celebrated 100 years since Mexico's independence." },
    { id: "libertad", country: "Mexico", name: "Silver Libertad", years: "1982–now", metal: "silver", d: "1oz", r: 3, value: 40, range: "A bit more than an ounce of silver", look: "The Angel of Independence with two volcanoes behind her.", fact: "The angel is a real statue in Mexico City." },
  ];
  COINS.forEach((c) => { c.country = c.country || "USA"; });
  const FLAG = { USA: "🇺🇸", UK: "🇬🇧", Japan: "🇯🇵", Monaco: "🇲🇨", Vatican: "🇻🇦", France: "🇫🇷", Australia: "🇦🇺", Canada: "🇨🇦", Mexico: "🇲🇽" };
  // ================= cities =================
  const CITIES = [
    { id: "home", name: "Home town", flag: "🏡", ticket: 0, country: "USA", sky: ["#8ec5ff", "#d8efff"], grass: "#6fbf5a", walk: "#d9d6cf", houses: ["#d98c6a", "#8fb3d9", "#e3c67a", "#a3c48f", "#c79ad9", "#e0a0a0"], landmark: null, traffic: ["#2a6fd6", "#d03030", "#30a050", "#eeeeee", "#333333"], coins: [] },
    { id: "nyc", name: "New York", flag: "🇺🇸", ticket: 20, country: "USA", sky: ["#9cc8f0", "#e0eef8"], grass: "#7a8a7a", walk: "#cfcfcf", houses: ["#b0a090", "#8a8a9a", "#c0b8a8", "#9a7a6a"], tall: true, landmark: "liberty", traffic: ["#f8c800", "#f8c800", "#f8c800", "#333", "#eee"], coins: [] },
    { id: "toronto", name: "Toronto", flag: "🇨🇦", ticket: 60, country: "Canada", sky: ["#a0c8f0", "#e8f2fa"], grass: "#6fae5a", walk: "#d6d3cc", houses: ["#c0705a", "#8aa0c0", "#d8c090"], tall: true, landmark: "cntower", traffic: ["#d02020", "#eee", "#2a5fb0", "#333"], coins: ["dollar1948", "maple"] },
    { id: "mexico", name: "Mexico City", flag: "🇲🇽", ticket: 80, country: "Mexico", sky: ["#80c0f0", "#f0e8d0"], grass: "#8ab050", walk: "#e0d0b8", houses: ["#e06a8a", "#f0b030", "#40a0b0", "#e08040", "#9060c0"], landmark: "angel", traffic: ["#40a040", "#e0e0e0", "#d04040", "#f0c020"], coins: ["centenario", "libertad"] },
    { id: "london", name: "London", flag: "🇬🇧", ticket: 150, country: "UK", sky: ["#a8b8c8", "#e0e4e8"], grass: "#5a9a4a", walk: "#c8c4bc", houses: ["#a05a40", "#d8d0c0", "#606a80", "#b88060"], landmark: "bigben", traffic: ["#d01818", "#d01818", "#111", "#111", "#eee"], bus: true, coins: ["kew50p", "undated20p", "sixpence", "britannia"] },
    { id: "paris", name: "Paris", flag: "🇫🇷", ticket: 150, country: "France", sky: ["#90c0f0", "#f0e8f0"], grass: "#7aa060", walk: "#dcd4c4", houses: ["#e8dcc4", "#d8ccb4", "#c8bca4"], landmark: "eiffel", traffic: ["#3050a0", "#eee", "#c03030", "#80a0c0"], coins: ["grace", "vatican", "semeuse"] },
    { id: "tokyo", name: "Tokyo", flag: "🇯🇵", ticket: 250, country: "Japan", sky: ["#90c8f8", "#f8e0f0"], grass: "#6aa050", walk: "#d0d0d8", houses: ["#e8e8e8", "#c84040", "#5a6a8a", "#f0c0d0"], tall: true, landmark: "fuji", traffic: ["#eee", "#30a060", "#f0f0f0", "#1a1a1a"], coins: ["showa62", "showa64", "olympic1000"] },
    { id: "sydney", name: "Sydney", flag: "🇦🇺", ticket: 300, country: "Australia", sky: ["#70c0ff", "#e0f4ff"], grass: "#8ac060", walk: "#e4dcc8", houses: ["#f0a060", "#60a0d0", "#f0d080", "#e07070"], landmark: "opera", traffic: ["#f0c030", "#eee", "#2a6fd6", "#333"], coins: ["mule2000", "penny1930", "round50c"] },
  ];
  // places close to home: a cheap bus ride, their own scenery and their own little finds
  CITIES.push(
    { id: "beach", place: true, name: "The beach", flag: "🏖️", ticket: 3, country: "USA", sky: ["#6ec8ff", "#e8f8ff"], grass: "#f0d890", walk: "#f4e4b8", houses: ["#f0a0a0", "#90d0f0", "#f8e090", "#a0e0b0"], landmark: "lighthouse", sea: true, traffic: ["#f0c030", "#40b0e0", "#eee"], coins: [], junk: ["shell", "seaglass", "sanddollar", "bottlecap"] },
    { id: "park", place: true, name: "The park", flag: "🌳", ticket: 2, country: "USA", sky: ["#8ec5ff", "#e0f4ff"], grass: "#5fb05a", walk: "#d8cfb8", houses: ["#c8a070", "#a0c080"], landmark: "pond", trees: true, traffic: ["#2a6fd6", "#30a050"], coins: [], junk: ["acorn", "button", "bottlecap", "marble"] },
    { id: "fair", place: true, name: "The fair", flag: "🎡", ticket: 5, country: "USA", sky: ["#9ad0ff", "#fff0f8"], grass: "#78c060", walk: "#e8d8c0", houses: ["#ff7070", "#ffd040", "#70b0ff", "#ff90d0"], landmark: "ferris", traffic: ["#ff7070", "#ffd040", "#70b0ff"], coins: [], junk: ["token", "ticket", "bottlecap", "button"] },
  );
  const cityById = Object.fromEntries(CITIES.map((c) => [c.id, c]));
  const byId = Object.fromEntries(COINS.map((c) => [c.id, c]));
  // pocket change: picked up straight into your wallet, no card
  const CHANGE = [{ d: "1¢", v: .01, metal: "copper" }, { d: "5¢", v: .05, metal: "nickel" }, { d: "10¢", v: .1, metal: "silver-clad" }, { d: "25¢", v: .25, metal: "silver-clad" }];
  const SPAWN = { change: 70, 2: 18, 3: 6, 4: .5, 5: .03 };   // tuned by the QA economy check: a car in about 2–3 weeks of play   // how often each kind turns up on the street

  // ================= things to buy =================
  const ITEMS = [
    { id: "cap", kind: "style", name: "Cool cap", ic: "🧢", price: 5 },
    { id: "shades", kind: "style", name: "Sunglasses", ic: "🕶️", price: 25 },
    { id: "kicks", kind: "style", name: "Fancy sneakers", ic: "👟", price: 60 },
    { id: "chain", kind: "style", name: "Gold chain", ic: "📿", price: 250 },
    { id: "suit", kind: "style", name: "Sharp suit", ic: "🤵", price: 800 },
    { id: "tophat", kind: "style", name: "Top hat", ic: "🎩", price: 2500 },
    { id: "umbrella", kind: "style", name: "Umbrella", ic: "☂️", price: 15, desc: "Rain doesn't slow you down" },
    { id: "crown", kind: "style", name: "Crown", ic: "👑", price: 10000 },
    { id: "bike", kind: "ride", name: "Bike", ic: "🚲", price: 40, speed: 1.5 },
    { id: "scooter", kind: "ride", name: "Scooter", ic: "🛴", price: 200, speed: 1.8 },
    { id: "car", kind: "ride", name: "Car", ic: "🚗", price: 2000, speed: 2.4 },
    { id: "sportscar", kind: "ride", name: "Sports car", ic: "🏎️", price: 12000, speed: 3 },
    { id: "purse", kind: "purse", name: "Coin purse", ic: "👛", price: 40, guard: .5, carry: 60, desc: "Holds 60 g more, and pickpockets get half as much" },
    { id: "zipwallet", kind: "purse", name: "Zip wallet", ic: "👝", price: 400, guard: .25, carry: 90, desc: "Holds 90 g more, and pickpockets get only a quarter" },
    { id: "backpack", kind: "purse", name: "Backpack", ic: "🎒", price: 30, carry: 350, desc: "Holds 350 g more before you have to go home" },
    { id: "wagon", kind: "purse", name: "Wagon", ic: "🛒", price: 300, carry: 1200, desc: "Holds 1.2 kg more before you have to go home" },
    { id: "moneybelt", kind: "purse", name: "Money belt", ic: "🎽", price: 3000, guard: 0, carry: 120, desc: "Holds 120 g more, and pickpockets get nothing" },
    { id: "detector", kind: "purse", name: "Metal detector", ic: "🧲", price: 45, desc: "Beeps over coins buried in the ground. Walk up to the X and dig! Best at the beach and the park" },
    { id: "safe", kind: "safe", name: "Home safe", ic: "🔒", price: 40, desc: "Every trip home, your cash goes in the safe: pickpockets and bills on the street can't touch it" },
    { id: "apartment", kind: "home", name: "Apartment", ic: "🏢", price: 300, level: 1, rest: 20, desc: "Sleep here: +20 seconds of walking every day" },
    { id: "house", kind: "home", name: "House", ic: "🏠", price: 3000, level: 2, rest: 25, desc: "Sleep here: +25 seconds of walking every day" },
    { id: "bighouse", kind: "home", name: "Big house", ic: "🏡", price: 15000, level: 3, rest: 35, desc: "Sleep here: +35 seconds of walking every day" },
    { id: "mansion", kind: "home", name: "Mansion", ic: "🏰", price: 60000, level: 4, rest: 50, desc: "Sleep here: +50 seconds of walking every day" },
  ];
  const itemById = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const RANKS = [[0, "Coin finder"], [50, "Collector"], [500, "Coin pro"], [3000, "Rich kid"], [15000, "Fancy"], [60000, "Tycoon"], [200000, "Coin king"]];
  // gag pickups: shiny things that are not coins. Worth nothing, fun to collect in the junk drawer
  // litter on the sidewalk. Picking it up is a good deed, but it fills your pockets. Cans and bottles get a 5¢ deposit back when you go home
  const TRASH = [
    { id: "wrapper", name: "Candy wrapper", ic: "🍬", look: "#e04060", recycle: 0 },
    { id: "can", name: "Soda can", ic: "🥫", look: "#c8ccd2", recycle: .05 },
    { id: "bottle", name: "Plastic bottle", ic: "🍶", look: "#a8d8f0", recycle: .05 },
    { id: "paper", name: "Crumpled paper", ic: "📄", look: "#f4f2ea", recycle: 0 },
    { id: "gumwrap", name: "Gum wrapper", ic: "✨", look: "#d8d8d8", recycle: 0 },
    { id: "straw", name: "Straw", ic: "🥤", look: "#ff9040", recycle: 0 },
  ];
  const trashById = Object.fromEntries(TRASH.map((x) => [x.id, x]));
  const JUNK = [
    { id: "bottlecap", name: "Bottle cap", ic: "🧢", look: "#d03030", line: "Shiny! …but it's a bottle cap." },
    { id: "button", name: "Lost button", ic: "🔘", look: "#5080d0", line: "Somebody's coat is missing a button." },
    { id: "token", name: "Arcade token", ic: "🪙", look: "#d0a030", line: "An arcade token: good for one game, not for the bank." },
    { id: "washer", name: "Metal washer", ic: "⚙️", look: "#a0a8b0", line: "It has a hole in the middle. It's a washer, not a coin!" },
    { id: "sodatab", name: "Soda can tab", ic: "🥫", look: "#c0c8d0", line: "A soda can tab. Into the junk drawer!" },
    { id: "marble", name: "Marble", ic: "🔵", look: "#40a0e0", line: "A glass marble! Not money, but cool." },
    { id: "shell", name: "Seashell", ic: "🐚", look: "#f0c8b0", line: "A pretty seashell." },
    { id: "seaglass", name: "Sea glass", ic: "💎", look: "#70d0b0", line: "Sea glass: smooth glass polished by the waves." },
    { id: "sanddollar", name: "Sand dollar", ic: "🌕", look: "#e8e0c8", line: "A sand dollar! It's a sea animal's shell, not a dollar." },
    { id: "acorn", name: "Acorn", ic: "🌰", look: "#a07040", line: "An acorn. A squirrel is looking at you." },
    { id: "ticket", name: "Ride ticket", ic: "🎟️", look: "#ff7080", line: "A ride ticket! Too bad it's used." },
    { id: "spacetoken", name: "Space token", ic: "🛸", look: "#70f0a0", line: "A glowing token from the flying saucer! Nobody knows what it's for." },
  ];
  const junkById = Object.fromEntries(JUNK.map((j) => [j.id, j]));
  // the closet: free colours to choose, and what you bought
  const WARDROBE = { shirt: ["#2a6fd6", "#d63a3a", "#2f9a52", "#f0a020", "#8a4ad0", "#202028", "#f070b0"], pants: ["#2a3550", "#4a4a4a", "#6a4a2a", "#2a5a8a", "#202020"] };
  // little stories that happen on the street
  const STORIES = ["dog", "birds", "ufo", "balloon", "icecream", "squirrel", "dropper", "dropper", "crow"];   // "dropper": a little cat trots ahead of you, dropping a trail of coins
  // vending machine snacks: each one is a power-up for the rest of the day
  const SNACKS = [
    { id: "soda", short: "walk faster", name: "Fizzy soda", ic: "🥤", price: 1, effect: "speed", amount: 1.25, desc: "Walk 25% faster for the rest of today" },
    { id: "coffee", short: "walk much faster", name: "Iced coffee", ic: "☕", price: 2, effect: "speed", amount: 1.4, desc: "Walk 40% faster for the rest of today (adds up with soda!)" },
    { id: "juice", short: "longer day", name: "Sunshine juice", ic: "🧃", price: 2, effect: "time", amount: 30, desc: "The sun sets 30 seconds later today" },
    { id: "gum", short: "more rare coins", name: "Lucky gum", ic: "🍀", price: 3, effect: "lucky", amount: 2, desc: "Rare coins turn up twice as often today" },
    { id: "magnet", short: "grab from far", name: "Magnet mints", ic: "🧲", price: 5, effect: "reach", amount: 1.8, desc: "Grab coins from much farther away today" },
  ];
  const snackById = Object.fromEntries(SNACKS.map((x) => [x.id, x]));
  // ---- money as each country writes it: symbol, how many of it make one US dollar, and the smallest step a machine counts in ----
  const MONEY = { us: { sym: "$", rate: 1, step: .05, dec: 2 }, ca: { sym: "$", rate: 1 / .73, step: .05, dec: 2 }, uk: { sym: "£", rate: 1 / 1.27, step: .05, dec: 2 }, eu: { sym: "€", rate: 1 / 1.08, step: .1, dec: 2, after: true, comma: true }, jp: { sym: "¥", rate: 100 / .67, step: 10, dec: 0, vend: .65 }, mx: { sym: "$", rate: 10 / .55, step: 1, dec: 0, vend: .8 }, au: { sym: "$", rate: 1 / .65, step: .1, dec: 2 } };
  // ---- vending machines look and read like the country they're in. Japan's have a lamp button under every drink (no code to punch),
  // cold drinks on blue and hot ones on red. Each city has its own made-up brands, each with a mascot ----
  const VEND_LOCALE = {
    us: { titles: ["SNACKS", "COLD DRINKS", "MUNCHIES"], coins: "COINS ONLY", credit: "CREDIT", ret: "COIN RETURN", push: "SNACK LANDS HERE", sold: "SOLD OUT", names: { soda: ["Soda"] }, brands: ["penny", "fizz", "star"] },
    ca: { titles: ["SNACKS · COLLATIONS", "DRINKS · BOISSONS"], coins: "COINS · MONNAIE", credit: "CREDIT · CRÉDIT", ret: "RETURN · RETOUR", push: "PUSH · POUSSEZ", sold: "SOLD OUT · VIDE", names: { soda: ["Fizzy pop", "boisson gazeuse"], coffee: ["Iced coffee", "café glacé"], juice: ["Sunshine juice", "jus de soleil"], gum: ["Lucky gum", "gomme chanceuse"], magnet: ["Magnet mints", "menthes aimantées"] }, brands: ["loonie", "fox"] },
    uk: { titles: ["CRISPS & SWEETS", "COLD DRINKS", "TUCK SHOP"], coins: "COINS ONLY", credit: "CREDIT", ret: "REJECT COINS", push: "SNACK LANDS HERE", sold: "SOLD OUT", names: { soda: ["Fizzy pop"], juice: ["Fizzy orange"], gum: ["Lucky bubblegum"], magnet: ["Extra-strong magnet mints"] }, brands: ["foxy", "star"] },
    eu: { titles: ["BOISSONS FRAÎCHES", "FRIANDISES"], coins: "PIÈCES SEULEMENT", coinsEn: "coins only", credit: "CRÉDIT", ret: "RENDU MONNAIE", retEn: "coin return", push: "POUSSEZ", pushEn: "snack lands here", sold: "ÉPUISÉ", names: { soda: ["Limonade", "fizzy lemonade"], coffee: ["Café glacé", "iced coffee"], juice: ["Jus d'orange", "orange juice"], gum: ["Chewing-gum porte-bonheur", "lucky gum"], magnet: ["Pastilles aimantées", "magnet mints"] }, brands: ["pipou"] },
    jp: { direct: true, titles: ["ドリンク"], coins: "硬貨専用", coinsEn: "coins only", credit: "CREDIT", ret: "おつり・返却", retEn: "coin return", push: "取出口", pushEn: "snack lands here", sold: "売切", cold: "つめた〜い", hot: "あったか〜い", onsale: "販売中", names: { soda: ["Melon soda", "メロンソーダ"], coffee: ["Hot canned coffee", "缶コーヒー"], juice: ["Mikan juice", "みかんジュース"], gum: ["Lucky gum", "ラッキーガム"], magnet: ["Magnet mints", "じしゃくミント"] }, hotIds: ["coffee"], coldIds: ["soda", "juice"], brands: ["neko", "poka", "robo"] },
    mx: { titles: ["REFRESCOS", "BOTANAS", "DULCES"], coins: "SOLO MONEDAS", coinsEn: "coins only", credit: "CRÉDITO", ret: "DEVOLUCIÓN", retEn: "coin return", push: "EMPUJE", pushEn: "snack lands here", sold: "AGOTADO", names: { soda: ["Refresco", "fizzy soda"], coffee: ["Café helado", "iced coffee"], juice: ["Jugo de sol", "sunshine juice"], gum: ["Chicle de la suerte", "lucky gum"], magnet: ["Mentas magnéticas", "magnet mints"] }, brands: ["ajolito"] },
    au: { titles: ["COLD DRINKS", "SNACKS", "LOLLIES"], coins: "COINS ONLY", credit: "CREDIT", ret: "COIN RETURN", push: "SNACK LANDS HERE", sold: "SOLD OUT", names: { soda: ["Fizzy drink"], juice: ["Juice popper"] }, brands: ["sunny", "fizz"] },
  };
  // made-up brands: a name, colours, a mascot (drawn as pixels) and what the mascot says on the poster
  const VEND_BRANDS = [
    { id: "penny", name: "PENNY POP", body: "#d8242c", trim: "#ffd84a", mascot: "coin", says: "Got change? Pop one in!" },
    { id: "fizz", name: "CAPTAIN FIZZ", body: "#2a6fd6", trim: "#eaf6ff", mascot: "robot", says: "Beep! Thirsty, explorer?" },
    { id: "star", name: "STAR SNACKS", body: "#7a3fc0", trim: "#ffd84a", mascot: "star", says: "Reach for a treat!" },
    { id: "loonie", name: "LOONIE POP", body: "#c8242c", trim: "#fff", mascot: "coin", says: "One loonie, one treat, eh?" },
    { id: "fox", name: "FROSTY FOX", body: "#20a060", trim: "#fff1a8", mascot: "fox", says: "Cool drinks, clever picks!" },
    { id: "foxy", name: "FOXY'S TUCK BOX", body: "#c81e2a", trim: "#ffd84a", mascot: "fox", says: "Fancy a treat, guv?" },
    { id: "pipou", name: "PIPOU LE PIGEON", body: "#2f5d9a", trim: "#f4e6c8", mascot: "pigeon", says: "Coucou! Une limonade?" },
    { id: "ajolito", name: "AJOLITO", body: "#e0508a", trim: "#ffe27a", mascot: "axolotl", says: "¡Hola! ¿Un refresco?" },
    { id: "sunny", name: "SUNNY SIPS", body: "#f0a020", trim: "#fff", mascot: "sun", says: "G'day! Something cold?" },
    { id: "neko", name: "NEKO DRINKS", body: "#f4f4f0", trim: "#e04a5a", mascot: "cat", says: "Meow! Hot or cold?", jp: "ねこドリンク" },
    { id: "poka", name: "POKA POKA", body: "#f0a020", trim: "#fff", mascot: "sun", says: "Warm drinks for cold days!", jp: "ぽかぽか" },
    { id: "robo", name: "ROBO CAFÉ", body: "#2a6fd6", trim: "#eaf6ff", mascot: "robot", says: "Beep! Drink ready!", jp: "ロボカフェ" },
  ];
  // mascots as tiny pixel pictures: each letter is a colour (see MASCOT_INK), "." is see-through
  const MASCOT_INK = { k: "#1d1d1a", w: "#ffffff", y: "#ffd84a", o: "#e8872a", r: "#e04a5a", b: "#5b9cff", g: "#9aa4b0", p: "#f4b4c8", n: "#8a5a3a" };
  const MASCOTS = {
    coin: ["...kkkkkk...", "..kyyyyyyk..", ".kyyyyyyyyk.", "kyykkyykkyyk", "kyykkyykkyyk", "kyyyyyyyyyyk", "kyyryyyyryyk", "kyyyrrrryyyk", ".kyyyyyyyyk.", "..kyyyyyyk..", "...kkkkkk...", "............"],
    robot: ["....kkkk....", "....krrk....", "..kkkkkkkk..", ".kggggggggk.", ".kgwkggwkgk.", ".kgwkggwkgk.", ".kggggggggk.", ".kgkkkkkkgk.", ".kggggggggk.", "..kkkkkkkk..", "..kbk..kbk..", "..kkk..kkk.."],
    cat: [".kk......kk.", "kppk....kppk", "kpwwkkkkwwpk", "kwwwwwwwwwwk", "kwkkwwwwkkwk", "kwkkwwwwkkwk", "kwwwwppwwwwk", "kwwkwkkwkwwk", ".kwwwwwwwwk.", "..kwwwwwwk..", "...kkkkkk...", "............"],
    star: [".....kk.....", "....kyyk....", "....kyyk....", "kkkkyyyykkkk", "kyyyyyyyyyyk", ".kyykyykyyk.", "..kyyyyyyk..", "..kyyrryyk..", ".kyyykkyyyk.", ".kyyk..kyyk.", "kkkk....kkkk", "............"],
    fox: ["kk........kk", "kok......kok", "koowkkkkwook", "kooooooooook", "kokkooookkok", "kooooooooook", ".kwwwkkwwwk.", "..kwwwwwwk..", "...kwwwwk...", "....kkkk....", "............", "............"],
    pigeon: ["....rrrr....", "...rrrrrr...", "....kkkk....", "...kggggk...", "..kgkgggok..", "..kgggggk...", ".kggggggk...", "kgggwwgggk..", "kggwwwwggk..", ".kggggggk...", "...ko.ko....", "...oo.oo...."],
    axolotl: ["r.r......r.r", "rr........rr", ".rkkkkkkkkr.", "rkppppppppkr", "kppkppppkppk", "kppkppppkppk", "kpppppppppk.", "kppkkkkkkppk", ".kppppppppk.", "..kkkkkkkk..", "...kp..pk...", "............"],
    sun: ["..k..kk..k..", "...k.yy.k...", "....kkkk....", "k.kyyyyyyk.k", ".kyyyyyyyyk.", "yyykkyykkyyy", "yyyyyyyyyyyy", ".kyyrrrryyk.", "k.kyyyyyyk.k", "....kkkk....", "...k.yy.k...", "..k..kk..k.."],
  };

  // ---- seasons and weather: a season lasts 7 days; south of the equator the seasons are flipped ----
  const SEASONS = [
    { id: "spring", name: "Spring", ic: "🌸", day: 150, wx: { sun: .6, rain: .4 } },
    { id: "summer", name: "Summer", ic: "☀️", day: 170, wx: { sun: .85, rain: .15 } },
    { id: "fall", name: "Fall", ic: "🍂", day: 145, wx: { sun: .6, rain: .25, wind: .15 }, hide: .25 },
    { id: "winter", name: "Winter", ic: "⛄", day: 130, wx: { sun: .45, snow: .55 } },
  ];
  const WEATHER = {
    sun: { name: "Sunny", ic: "🌤️" },
    rain: { name: "Rainy", ic: "🌧️", slow: .85, shine: 1.15, desc: "Wet coins shine, so you can grab them from farther. Rain slows you down unless you have an umbrella." },
    snow: { name: "Snowy", ic: "🌨️", slow: .8, hide: .35, desc: "Snow hides some coins: walk right up to the little lumps. Snow slows you down unless you're in a car." },
    wind: { name: "Windy", ic: "💨", desc: "Leaves are blowing everywhere. Some coins are hiding under leaf piles." },
  };
  // ---- time travel: the further back, the more it costs. Coins from after that year don't exist yet ----
  const ERAS = [
    { year: 1990, price: 60, name: "1990", desc: "Walkmans and neon" },
    { year: 1950, price: 180, name: "1950", desc: "Milkshakes and silver dimes" },
    { year: 1920, price: 450, name: "1920", desc: "Model T cars and silver dollars" },
    { year: 1880, price: 1200, name: "1880", desc: "Horse carriages and gold coins" },
  ];
  const NOW = 2026;
  COINS.forEach((c) => { c.from = c.from || +(String(c.years).match(/\d{4}/) || [0])[0]; });
  byId.sixpence.from = 1816;
  // the year each city's subway opened (home town and the places nearby only have buses)
  Object.assign(cityById.london, { subway: 1863, subwayName: "Underground" }); Object.assign(cityById.nyc, { subway: 1904, subwayName: "Subway" }); Object.assign(cityById.paris, { subway: 1900, subwayName: "Métro" });
  Object.assign(cityById.tokyo, { subway: 1927, subwayName: "Metro" }); Object.assign(cityById.toronto, { subway: 1954, subwayName: "Subway" }); Object.assign(cityById.mexico, { subway: 1969, subwayName: "Metro" }); Object.assign(cityById.sydney, { subway: 1926, subwayName: "Trains" });
  // each place's own sidewalk (pattern + colour), and how much litter and dog poo turns up there (1 = normal)
  for (const [id, pave, walk, trash, poo] of [
    ["home", "slabs", null, .8, 1], ["nyc", "slabs", "#c4c4c6", 1.6, 1.2], ["toronto", "band", null, .8, .8], ["mexico", "tile", "#d9a483", 1.3, 1.5],
    ["london", "flags", "#bdb8ae", 1.1, .7], ["paris", "cobble", "#b9b2a6", 1.1, 2.2], ["tokyo", "tactile", "#cfd0d6", .15, .1], ["sydney", "brick", "#c99272", .7, .6],
    ["beach", "boards", "#c89b68", 1.3, .3], ["park", "gravel", "#d2c3a0", .6, 1.8], ["fair", "brick", "#c8a888", 2.2, .2],
  ]) Object.assign(cityById[id], { pave, trashRate: trash, pooRate: poo }, walk ? { walk } : {});
  // which land each place is on: a bus can take you anywhere on the same land (no bus crosses an ocean). Britain and Japan are islands.
  for (const [land, ids] of Object.entries({ "North America": ["home", "nyc", "toronto", "mexico", "beach", "park", "fair"], Europe: ["paris"], Britain: ["london"], Japan: ["tokyo"], Australia: ["sydney"] })) for (const id of ids) cityById[id].land = land;
  for (const [id, cur] of Object.entries({ toronto: "ca", london: "uk", paris: "eu", tokyo: "jp", mexico: "mx", sydney: "au" })) cityById[id].cur = cur;
  for (const c of CITIES) c.cur = c.cur || "us";   // which money people carry there
  cityById.home.quiet = true;   // the home town is a small, quiet place: one-lane street, fewer people, cars, stops and shops
  cityById.sydney.south = true;                                     // seasons flipped: summer at Christmas
  for (const id of ["sydney", "mexico", "beach"]) cityById[id].warm = true;   // never snows there: winter rain instead   // silver sixpences go back to 1816
  // ---- weight (grams): your pockets hold so much, then you have to go home ----
  const COIN_G = { "1¢": 3.1, "5¢": 5, "10¢": 2.5, "25¢": 6.3, "50¢": 12.5, "$1": 26.7, "$20": 33.4, "$5": 8.4, "1oz": 31.1, "50$": 41.7, "£2": 12, "50p": 8, "20p": 5, "6d": 2.8, "€2": 8.5, "1000¥": 20 };
  for (const c of COINS) c.g = c.g || COIN_G[c.d] || 7;
  CHANGE.forEach((c) => { c.g = { "1¢": 2.5, "5¢": 5, "10¢": 2.3, "25¢": 5.7 }[c.d]; });
  JUNK.forEach((j) => { j.g = j.g || 4; }); Object.assign(junkById.marble || {}, { g: 5 });
  for (const [id, g] of Object.entries({ wrapper: 2, can: 15, bottle: 25, paper: 5, gumwrap: 1, straw: 1 })) trashById[id].g = g;
  // ---- pets you take home eat: food costs this much every night ----
  const PET_FOOD = { cat: 2, dog: 3 };
  const PET_NAMES = { cat: ["Mittens", "Pepper", "Biscuit", "Luna", "Tiger", "Socks"], dog: ["Buddy", "Scout", "Max", "Daisy", "Rocket", "Waffles"] };
  // coin-pun names: dogs with these have the best noses for coins
  const PUN_NAMES = { cat: ["Penny", "Nickel", "Goldie"], dog: ["Penny", "Nickel", "Dime", "Copper", "Goldie", "Sterling", "Quarter", "Cash"] };
  // ---- everyday coins: every penny, nickel, dime and quarter you pick up has a real design and a year ----
  // photo = the id of a coin picture we have; from/to = the years that design was made
  const CHANGE_TYPES = [
    { id: "indianc", d: "1¢", from: 1859, to: 1909, name: "Indian Head cent", photo: "indian", fact: "Lady Liberty wears a feathered headdress on this old penny." },
    { id: "wheatc", d: "1¢", from: 1909, to: 1958, name: "Wheat cent", photo: "wheat", fact: "Two stalks of wheat on the back. Grandparents spent these!" },
    { id: "memorial", d: "1¢", from: 1959, to: 2008, name: "Lincoln Memorial cent", photo: "memorial", fact: "Look closely at the back: tiny Lincoln is sitting inside the Memorial." },
    { id: "shieldc", d: "1¢", from: 2010, to: 2025, name: "Lincoln shield cent", photo: "shield", fact: "The shield on the back stands for the states joining as one country." },
    { id: "shieldn", d: "5¢", photo: "shieldn", from: 1866, to: 1883, name: "Shield nickel", fact: "The very first nickel! It has a shield on the front." },
    { id: "libertyn", d: "5¢", from: 1883, to: 1912, name: "Liberty Head nickel", photo: "vnickel", fact: "The big V on the back is the Roman number for 5." },
    { id: "buffalon", d: "5¢", from: 1913, to: 1938, name: "Buffalo nickel", photo: "buffalo", fact: "People say the buffalo was Black Diamond, who lived in a zoo in New York." },
    { id: "jefferson", d: "5¢", from: 1938, to: 2026, name: "Jefferson nickel", photo: "jefferson", fact: "Thomas Jefferson's house, Monticello, is on the back of most of them." },
    { id: "seatedd", d: "10¢", photo: "seatedd", from: 1837, to: 1891, name: "Seated Liberty dime", fact: "Lady Liberty sits on a rock holding a shield." },
    { id: "barberd", d: "10¢", photo: "barberd", from: 1892, to: 1916, name: "Barber dime", fact: "Named after Charles Barber, the man who designed it." },
    { id: "mercuryd", d: "10¢", from: 1916, to: 1945, name: "Mercury dime", photo: "mercury", fact: "It's really Lady Liberty with a winged cap, not the god Mercury." },
    { id: "roosevelt", d: "10¢", from: 1946, to: 2026, name: "Roosevelt dime", photo: "roosevelt", fact: "Franklin Roosevelt helped start the March of Dimes to fight polio." },
    { id: "seatedq", d: "25¢", photo: "seatedq", from: 1838, to: 1891, name: "Seated Liberty quarter", fact: "An eagle with spread wings is on the back of this old silver quarter." },
    { id: "barberq", d: "25¢", photo: "barberq", from: 1892, to: 1916, name: "Barber quarter", fact: "This quarter was made of real silver." },
    { id: "slqq", d: "25¢", from: 1916, to: 1930, name: "Standing Liberty quarter", photo: "slq", fact: "The date wore off easily because it stuck out on the coin." },
    { id: "washington", d: "25¢", from: 1932, to: 1998, name: "Washington quarter", photo: "washington", fact: "George Washington's face has been on the quarter since 1932." },
    { id: "stateq", d: "25¢", from: 1999, to: 2008, name: "State quarter", photo: "state", fact: "Every state got its own quarter: 50 different backs to collect!" },
    { id: "parkq", d: "25¢", from: 2010, to: 2021, name: "National Park quarter", photo: "park", fact: "56 quarters show national parks and places to visit." },
    { id: "womenq", d: "25¢", photo: "womenq", from: 2022, to: 2025, name: "American Women quarter", fact: "These quarters honor famous American women, like Maya Angelou and Jovita Idar (in the picture)." },
  ];
  // ---- pocket change around the world. Values are in dollars (the game's money), roughly what each coin is worth in US dollars ----
  // POCKET[cur]: the coins people really carry, w = how often you find one (small coins turn up most)
  const POCKET = {
    us: [{ d: "1¢", v: .01, metal: "copper", w: 40 }, { d: "5¢", v: .05, metal: "nickel", w: 22 }, { d: "10¢", v: .1, metal: "silver-clad", w: 22 }, { d: "25¢", v: .25, metal: "silver-clad", w: 16 }],
    ca: [{ d: "1¢", v: .01, metal: "copper", w: 20 }, { d: "5¢", v: .04, metal: "nickel", w: 22 }, { d: "10¢", v: .07, metal: "silver-clad", w: 22 }, { d: "25¢", v: .18, metal: "silver-clad", w: 20 }, { d: "$1", v: .73, metal: "gold", w: 10 }, { d: "$2", v: 1.46, metal: "gold", w: 6 }],
    uk: [{ d: "1p", v: .01, metal: "copper", w: 26 }, { d: "2p", v: .03, metal: "copper", w: 18 }, { d: "5p", v: .06, metal: "nickel", w: 16 }, { d: "10p", v: .13, metal: "nickel", w: 14 }, { d: "20p", v: .25, metal: "nickel", w: 10 }, { d: "50p", v: .63, metal: "nickel", w: 8 }, { d: "£1", v: 1.27, metal: "gold", w: 6 }, { d: "£2", v: 2.54, metal: "gold", w: 2 }],
    eu: [{ d: "1c", v: .01, metal: "copper", w: 22 }, { d: "2c", v: .02, metal: "copper", w: 18 }, { d: "5c", v: .05, metal: "copper", w: 16 }, { d: "10c", v: .11, metal: "gold", w: 14 }, { d: "20c", v: .22, metal: "gold", w: 12 }, { d: "50c", v: .54, metal: "gold", w: 8 }, { d: "€1", v: 1.08, metal: "gold", w: 6 }, { d: "€2", v: 2.16, metal: "gold", w: 4 }],
    jp: [{ d: "1円", v: .01, metal: "nickel", w: 26 }, { d: "5円", v: .03, metal: "gold", w: 18 }, { d: "10円", v: .07, metal: "copper", w: 22 }, { d: "50円", v: .33, metal: "nickel", w: 12 }, { d: "100円", v: .67, metal: "nickel", w: 16 }, { d: "500円", v: 3.33, metal: "gold", w: 6 }],
    mx: [{ d: "50¢", v: .03, metal: "nickel", w: 20 }, { d: "$1", v: .05, metal: "gold", w: 30 }, { d: "$2", v: .11, metal: "gold", w: 22 }, { d: "$5", v: .27, metal: "gold", w: 18 }, { d: "$10", v: .55, metal: "gold", w: 10 }],
    au: [{ d: "5c", v: .03, metal: "nickel", w: 26 }, { d: "10c", v: .07, metal: "nickel", w: 22 }, { d: "20c", v: .13, metal: "nickel", w: 18 }, { d: "50c", v: .33, metal: "nickel", w: 12 }, { d: "$1", v: .65, metal: "gold", w: 14 }, { d: "$2", v: 1.3, metal: "gold", w: 8 }],
  };
  const CUR_NAME = { us: "American", ca: "Canadian", uk: "British", eu: "euro", jp: "Japanese", mx: "Mexican", au: "Australian" };
  const FOREIGN_CHANCE = .05;   // now and then a coin from another country turns up (a traveller dropped it)
  CHANGE_TYPES.push(
    { cur: "ca", id: "cacent", d: "1¢", from: 1937, to: 2012, name: "Canadian maple leaf cent", photo: "cacent", fact: "Canada stopped making pennies in 2012. The maple leaf is Canada's symbol." },
    { cur: "ca", id: "canickel", d: "5¢", from: 1937, to: 2026, name: "Canadian beaver nickel", photo: "canickel", fact: "A beaver sitting on a rock: Canada's hard-working animal." },
    { cur: "ca", id: "cadime", d: "10¢", from: 1937, to: 2026, name: "Bluenose dime", photo: "cadime", fact: "The Bluenose was a famous racing schooner from Nova Scotia." },
    { cur: "ca", id: "caquarter", d: "25¢", from: 1937, to: 2026, name: "Caribou quarter", photo: "caquarter", fact: "A caribou is a reindeer. This one has lived on the quarter since 1937." },
    { cur: "ca", id: "loonie", d: "$1", from: 1987, to: 2026, name: "Loonie", photo: "loonie", fact: "It has a loon on it, so everyone calls the dollar coin a loonie!" },
    { cur: "ca", id: "toonie", d: "$2", from: 1996, to: 2026, name: "Toonie", photo: "toonie", fact: "Two loonies make a toonie. The polar bear's middle is a different metal." },
    { cur: "ca", id: "caoldcent", d: "1¢", from: 1858, to: 1936, name: "Old Canadian cent", fact: "Old Canadian pennies had maple leaves on the back. The very old ones were big, with a wreath." },
    { cur: "uk", id: "uk1p", d: "1p", from: 1971, to: 2026, name: "One penny", photo: "uk1p", fact: "Britain went decimal in 1971: 100 pence in a pound." },
    { cur: "uk", id: "uk2p", d: "2p", from: 1971, to: 2026, name: "Two pence", photo: "uk2p", fact: "A big copper coin worth two pennies." },
    { cur: "uk", id: "uk5p", d: "5p", from: 1968, to: 2026, name: "Five pence", photo: "uk5p", fact: "The smallest silver-coloured British coin." },
    { cur: "uk", id: "uk10p", d: "10p", from: 1968, to: 2026, name: "Ten pence", photo: "uk10p", fact: "Some 10p coins have letters of the alphabet on them!" },
    { cur: "uk", id: "uk20p", d: "20p", from: 1982, to: 2026, name: "Twenty pence", photo: "uk20p", fact: "It has seven sides, so it rolls but is easy to feel in your pocket." },
    { cur: "uk", id: "uk50p", d: "50p", from: 1969, to: 2026, name: "Fifty pence", photo: "uk50p", fact: "Seven sides, and lots of special designs: even Peter Rabbit!" },
    { cur: "uk", id: "uk1pound", d: "£1", from: 1983, to: 2026, name: "Pound coin", photo: "uk1pound", fact: "The new pound coin has 12 sides and two metals." },
    { cur: "uk", id: "uk2pound", d: "£2", from: 1997, to: 2026, name: "Two pound coin", photo: "uk2pound", fact: "Gold colour outside, silver colour inside. Feel the edge: it has words on it!" },
    { cur: "uk", id: "ukoldpenny", d: "1p", from: 1860, to: 1970, name: "Old British penny", photo: "ukoldpenny", fact: "Before 1971 there were 240 pennies in a pound!" },
    { cur: "uk", id: "ukshilling", d: "5p", from: 1816, to: 1970, name: "Shilling", photo: "ukshilling", fact: "A shilling was 12 old pennies. People called it a 'bob'." },
    { cur: "eu", id: "eu1c", d: "1c", from: 2002, to: 2026, name: "1 euro cent", photo: "eu1c", fact: "Every euro country puts its own picture on one side." },
    { cur: "eu", id: "eu2c", d: "2c", from: 2002, to: 2026, name: "2 euro cents", photo: "eu2c", fact: "The French side shows Marianne, the face of France." },
    { cur: "eu", id: "eu5c", d: "5c", from: 2002, to: 2026, name: "5 euro cents", photo: "eu5c", fact: "The euro cents are made of copper-covered steel: a magnet sticks to them!" },
    { cur: "eu", id: "eu10c", d: "10c", from: 2002, to: 2026, name: "10 euro cents", photo: "eu10c", fact: "The French side shows the Sower, planting seeds." },
    { cur: "eu", id: "eu20c", d: "20c", from: 2002, to: 2026, name: "20 euro cents", photo: "eu20c", fact: "It has notches on the edge so blind people can tell it apart." },
    { cur: "eu", id: "eu50c", d: "50c", from: 2002, to: 2026, name: "50 euro cents", photo: "eu50c", fact: "Made of 'Nordic gold', which isn't gold at all." },
    { cur: "eu", id: "eu1", d: "€1", from: 2002, to: 2026, name: "1 euro", photo: "eu1", fact: "France's euro shows a tree, for life and growth." },
    { cur: "eu", id: "eu2", d: "€2", from: 2002, to: 2026, name: "2 euros", photo: "eu2", fact: "A euro from France can be spent in Italy, Spain, Germany and more." },
    { cur: "eu", id: "frcentimes", d: "10c", from: 1962, to: 2001, name: "10 centimes", photo: "frcentimes", fact: "Before the euro, France used francs and centimes." },
    { cur: "eu", id: "frfranc", d: "€1", from: 1960, to: 2001, name: "French franc", photo: "frfranc", fact: "A woman sowing seeds. You can still find her on French 10, 20 and 50 euro cents." },
    { cur: "eu", id: "froldfranc", d: "1c", from: 1914, to: 1959, name: "Old French coin", fact: "Old French coins had a hole in the middle so you could string them." },
    { cur: "jp", id: "jp1", d: "1円", from: 1955, to: 2026, name: "1 yen", photo: "jp1", fact: "So light it can float on water!" },
    { cur: "jp", id: "jp5", d: "5円", from: 1949, to: 2026, name: "5 yen", photo: "jp5", fact: "It has a hole in the middle. People give it for good luck." },
    { cur: "jp", id: "jp10", d: "10円", from: 1951, to: 2026, name: "10 yen", photo: "jp10", fact: "A famous temple, Byōdō-in, is on this coin." },
    { cur: "jp", id: "jp50", d: "50円", from: 1955, to: 2026, name: "50 yen", photo: "jp50", fact: "Another coin with a hole, with chrysanthemum flowers." },
    { cur: "jp", id: "jp100", d: "100円", from: 1957, to: 2026, name: "100 yen", photo: "jp100", fact: "Cherry blossoms! You can buy a drink from a machine with it." },
    { cur: "jp", id: "jp500", d: "500円", from: 1982, to: 2026, name: "500 yen", photo: "jp500", fact: "One of the most valuable coins in the world that people really spend." },
    { cur: "jp", id: "jpsen", d: "1円", from: 1870, to: 1948, name: "Old Japanese sen", photo: "jpsen", fact: "100 sen made one yen. Sen coins are from long ago." },
    { cur: "mx", id: "mx50c", d: "50¢", from: 1992, to: 2026, name: "50 centavos", fact: "The smallest Mexican coin you'll often find." },
    { cur: "mx", id: "mx1", d: "$1", from: 1992, to: 2026, name: "1 peso", photo: "mx1", fact: "Mexico's money sign looks just like the dollar sign: $." },
    { cur: "mx", id: "mx2", d: "$2", from: 1992, to: 2026, name: "2 pesos", photo: "mx2", fact: "The eagle on a cactus eating a snake is on every Mexican coin." },
    { cur: "mx", id: "mx5", d: "$5", from: 1992, to: 2026, name: "5 pesos", photo: "mx5", fact: "Two metals: a silver ring around a gold middle." },
    { cur: "mx", id: "mx10", d: "$10", from: 1992, to: 2026, name: "10 pesos", photo: "mx10", fact: "Shows the Aztec sun stone, a giant stone calendar." },
    { cur: "mx", id: "mxcentavos", d: "50¢", from: 1905, to: 1991, name: "Old centavos", photo: "mxcentavos", fact: "Before 1993 Mexico used old pesos: 1000 old pesos made one new one!" },
    { cur: "au", id: "au5c", d: "5c", from: 1966, to: 2026, name: "Echidna 5 cents", photo: "au5c", fact: "An echidna: a spiky animal that lays eggs!" },
    { cur: "au", id: "au10c", d: "10c", from: 1966, to: 2026, name: "Lyrebird 10 cents", photo: "au10c", fact: "Lyrebirds can copy any sound, even a camera click." },
    { cur: "au", id: "au20c", d: "20c", from: 1966, to: 2026, name: "Platypus 20 cents", photo: "au20c", fact: "The platypus has a duck's bill and lays eggs." },
    { cur: "au", id: "au50c", d: "50c", from: 1969, to: 2026, name: "50 cents", photo: "au50c", fact: "Australia's 50c has 12 sides." },
    { cur: "au", id: "au1", d: "$1", from: 1984, to: 2026, name: "Kangaroo dollar", photo: "au1", fact: "Five kangaroos jump across the gold dollar." },
    { cur: "au", id: "au2", d: "$2", from: 1988, to: 2026, name: "2 dollars", photo: "au2", fact: "The $2 coin is smaller than the $1, even though it's worth more!" },
    { cur: "au", id: "auoldpenny", d: "5c", from: 1911, to: 1964, name: "Old Australian penny", fact: "Australia used pounds and pennies until 1966." },
  );
  for (const t of CHANGE_TYPES) t.cur = t.cur || "us";
  const changeTypeById = Object.fromEntries(CHANGE_TYPES.map((x) => [x.id, x]));
  // ---- the storyline (written with Fable; source: cw3/story.json) ----
  const STORY = /*STORY*/{"title": "The Doorstep Coin Mystery", "premise": "Every morning, a shiny old coin appears on the Coin Shop doorstep, and nobody knows who leaves it. Help Mr. Pim follow the clues and fill the empty Lucky Frame on his wall.", "characters": [{"id": "pim", "name": "Mr. Pim Fennimore", "where": "coinshop", "look": "Round glasses, red bow tie, magnifying glass, sneezes a lot"}, {"id": "gus", "name": "Gus", "where": "street", "look": "Tall street sweeper, green overalls, always whistling"}, {"id": "dot", "name": "Dot", "where": "store", "look": "Polka-dot scarf, pins in her sleeve, big laugh"}, {"id": "juniper", "name": "Captain Juniper", "where": "airport", "look": "Blue pilot jacket, gold wings pin, pockets full of postcards"}, {"id": "nickel", "name": "Nickel the cat", "where": "street", "look": "Small quiet cat with very muddy paws"}], "chapters": [{"id": "c1", "title": "A Coin on the Doorstep", "giver": "pim", "intro": ["Welcome, welcome! I am Mr. Pim. This shop was my grandpa's. We called him Pop.", "Look! Another old coin on my doorstep. That makes seven mornings in a row!", "Who leaves them? I must know. But first, let's warm up your coin eyes.", "Walk the sidewalk and pick up 20 coins for me."], "goal": {"type": "collect_change", "count": 20}, "hint": "Tap pennies, nickels, dimes and quarters on the sidewalk.", "done": ["Sharp eyes! You are a real coin hunter.", "Go ask Gus, the street sweeper. He is out there before the sun comes up."], "reward": {"cash": 5}, "eta": 2}, {"id": "c2", "title": "Gus and the Tidy Street", "giver": "gus", "intro": ["Morning! I am Gus. I whistle while I sweep. It helps me think.", "The doorstep coins? Hmm. I did see something small and quick at sunrise.", "But I can't think on a messy street. Pick up 5 bits of litter for me?"], "goal": {"type": "litter", "count": 5}, "hint": "Tap litter on the sidewalk to pick it up.", "done": ["Now that is a tidy street! My brain works again.", "It was low to the ground. It ran toward Dot's clothes store. Ask her!"], "reward": {"cash": 8}, "eta": 1}, {"id": "c3", "title": "Dot's Missing Button", "giver": "dot", "intro": ["Hello, sweet pea! I am Dot. I sew every coat in this store.", "I did find a clue on my window. But oh dear, I am one button short!", "People drop buttons on the sidewalk all the time. Find me one, please?"], "goal": {"type": "junk", "id": "button"}, "hint": "Buttons are junk pickups. Keep walking and tap every little thing you see.", "done": ["A perfect match! You saved this coat.", "Here is my clue. Tiny muddy paw prints on my window sill!", "Take this umbrella. A good detective stays dry."], "reward": {"item": "umbrella"}, "eta": 2}, {"id": "c4", "title": "Heads Up!", "giver": "pim", "intro": ["Paw prints? How odd! Achoo! Excuse me. Fur makes me sneeze.", "Here is another clue. Every doorstep coin was heads up.", "Pop always said heads means good luck. Find 10 coins that land on heads."], "goal": {"type": "heads", "count": 10}, "hint": "Each coin you tap lands heads or tails. Keep tapping until you have 10 heads.", "done": ["Ten lucky heads! Pop would be proud.", "Someone is leaving me good luck on purpose. Gus may know who has paws."], "reward": {"cash": 10}, "eta": 2}, {"id": "c5", "title": "Soft Paws", "giver": "gus", "intro": ["Paw prints, you say? Ha! I know just who that is.", "A small cat sits by the Coin Shop every night. Very shy. Very clever.", "Be gentle and give a cat a nice pet. Cats tell secrets to kind people."], "goal": {"type": "pet", "kind": "cat"}, "hint": "Find a cat on the sidewalk and tap it softly to pet it.", "done": ["Purr, purr. The cat drops something shiny by your shoe.", "It is an old penny! The cat is the coin bringer! But why?"], "reward": {"cash": 10}, "eta": 1}, {"id": "c6", "title": "Old Coins, Sharp Eyes", "giver": "pim", "intro": ["A cat! Achoo! Well, that explains my sneezing.", "The cat only brings old, rare coins. It has very good taste.", "Can you spot them too? Find 3 rare coins for your bag."], "goal": {"type": "find_any_rare", "count": 3}, "hint": "Rare coins look different and go in your bag. Check their trading cards!", "done": ["Three rare coins! You see what the cat sees.", "Take Pop's old coin hunting backpack. It holds so much more.", "Pop wrote about a cat in his diary. My cousin keeps it in Toronto."], "reward": {"item": "backpack"}, "eta": 1}, {"id": "c7", "title": "Captain Juniper's Flight", "giver": "juniper", "intro": ["Ahoy, detective! Captain Juniper here. I fly high and I tell cloud jokes.", "Why did the cloud stay home? It was feeling under the weather! Ha!", "Mr. Pim's cousin has Pop's diary in Toronto. No ocean in the way, so you can take the bus! Go and read it."], "goal": {"type": "visit", "city": "toronto"}, "hint": "Toronto is on the same land as Home town, so the bus goes all the way there ($59.85). Need more cash? Sell some coins at the Coin Shop.", "done": ["The diary says: Opening day, 1950. My first coin was a Mercury dime.", "It also says: A little cat watched me all day. I gave her some milk.", "Here is some cash from Mr. Pim for your next big trip."], "reward": {"cash": 60}, "eta": 2}, {"id": "c8", "title": "Opening Day", "giver": "juniper", "intro": ["So it all started in 1950. Lucky for you, I know a shortcut.", "Old red phone booths in the big city are really time machines!", "They're locked. People drop the little gold keys on the sidewalk.", "And they run on coins! Put in a coin from the 1950s to go to 1950.", "Take the bus to New York City. Find a key, a 1950s coin and a booth!"], "goal": {"type": "time_travel", "year": 1950}, "hint": "Ride the bus to New York City. You need 3 things: a gold key from the sidewalk, a coin from the 1950s (the Coin Shop sells one), and $179.85. Then find a red phone booth.", "done": ["Wow! The shop sign is brand new. A young man is sweeping the step.", "It is Pop! He puts out a dish of milk. A small cat drinks it.", "Pop says: A coin for a kindness, little friend. So that is how it began!"], "reward": {"cash": 30}, "eta": 6}, {"id": "c9", "title": "The Lucky Dime", "giver": "pim", "intro": ["You saw Pop? Oh my. Did he still whistle out of tune?", "See the empty Lucky Frame on my wall? It held Pop's first coin.", "The Mercury dime was lost long ago. Please find one to fill the frame."], "goal": {"type": "find_coin", "id": "mercury"}, "hint": "Mercury dimes are easy to find in 1950. Or buy one at the Coin Shop: Mr. Pim keeps one in stock.", "done": ["A Mercury dime! It fits the Lucky Frame just right.", "I put milk out every night, just like Pop did. Now I know why.", "The cat was saying thank you. One coin for each kindness."], "reward": {"cash": 50}, "eta": 1}, {"id": "c10", "title": "A Home for Nickel", "giver": "pim", "intro": ["I named our coin bringer Nickel. She sits by my door every night.", "But a doorstep is cold. And I just sneeze and sneeze. Achoo!", "Nickel likes you best. Will you pet a cat and take it home tonight?"], "goal": {"type": "adopt", "kind": "cat"}, "hint": "Pet a cat so it follows you. Then walk home with it at night.", "done": ["Nickel curls up on your bed. She purrs like a tiny motor.", "Mr. Pim sends a gift. A crown, for the best coin detective in town!"], "reward": {"cash": 100, "item": "crown"}, "eta": 1}], "ending": ["The Lucky Frame is full. The doorstep mystery is solved.", "Gus whistles, Dot waves, and Captain Juniper tells one more cloud joke.", "Mr. Pim still puts out milk each night, just in case.", "Some mornings, a shiny coin waits on your own doorstep. Heads up, of course."]}/*/STORY*/;
  // ---- prices: almost nothing costs an even dollar, so paying with bills gives you change (real coins with years) ----
  const PRICES = { cap: 4.95, shades: 24.75, kicks: 59.95, chain: 249.5, suit: 799.99, tophat: 2499.95, umbrella: 14.85, crown: 9999.95, bike: 39.95, scooter: 199.95, car: 1999.95, sportscar: 11999.95,
    purse: 39.85, zipwallet: 399.95, backpack: 29.65, wagon: 299.95, moneybelt: 2999.95, safe: 39.95, apartment: 299.95, house: 2999.95, bighouse: 14999.95, mansion: 59999.95 };
  for (const it of ITEMS) if (PRICES[it.id]) it.price = PRICES[it.id];
  Object.assign(snackById, {}); for (const [id, pr] of Object.entries({ soda: 1.35, coffee: 1.85, juice: 1.6, gum: 2.45, magnet: 4.15 })) snackById[id].price = pr;
  for (const [id, t] of Object.entries({ nyc: 19.85, toronto: 59.85, mexico: 79.65, london: 149.85, paris: 149.65, tokyo: 249.85, sydney: 299.65, beach: 2.85, park: 1.85, fair: 4.85 })) cityById[id].ticket = t;
  for (const [y, pr] of [[1990, 59.85], [1950, 179.85], [1920, 449.85], [1880, 1199.85]]) ERAS.find((e) => e.year === y).price = pr;
  // What's new (shown on the phone): newest first. Add one entry per release; `id` must be new each time.
  const NEWS = {
    recent: [
      { id: "54", title: "Tips, pets and a crow", items: ["Dress well and people flip you a coin. Do a good deed (pick up litter, shoo a pickpocket) and they might too", "A cat by your side makes you luckier. A dog fetches coins and drops them at your feet", "Watch for the crow! It has spotted a shiny coin. Grab it before the crow does", "When you find a rare coin, its card shows the street where you found it", "Stores have a bottle machine: put in cans and bottles, get coins back"] },
      { id: "53", title: "Sharper, bigger, and more to hop", items: ["The picture is crisp now: hard pixel edges, no fuzz. On a phone everything on the street is bigger", "Less dog poo! But watch out for puddles, gum, banana peels and road cones. Tap them to hop", "Coins come in different sizes. Some are small and easy to miss", "Now and then a little cat trots ahead, dropping a trail of coins. Follow it!"] },
      { id: "52", title: "Go to your coin's year", items: ["The time machine now goes to the exact year on your coin: a 1957 penny takes you to 1957", "You see your coin spin as you travel. Coming home never takes a coin", "Today's challenge: one short goal every day, with a little prize", "Buses go anywhere on the same land. Toronto and Mexico City are a bus ride from home", "Pickpockets move in new ways: some wait ahead and lunge, some dash and freeze", "Their striped giveaway can be a hat, sleeves, trousers or tall socks"] },
      { id: "51", title: "The time machine runs on coins", items: ["The phone booth goes to the time stamped on the coin you put in. A coin from the 1950s takes you to 1950", "The booth keeps the coin, but it picks your cheapest one from that time", "No coin from that time? The Coin Shop sells an old penny for it"] },
      { id: "50", title: "More ways to find coins", items: ["Buy a roll of coins at the Coin Shop and search it for old ones, like real collectors do", "New at the bag shop: a metal detector! It finds coins buried in the ground. Look for the X and dig", "Every coin card now tells you what was happening in the world the year it was made", "Pickpockets wear disguises now, and they get sneakier. The trick: they always wear something striped"] },
      { id: "49", title: "Your coin Album", items: ["New on your phone: 📚 Album. Seven folders to fill, like real collectors use", "Put a coin in each hole. Find a better one later and it swaps in: that's called upgrading", "Finish a folder to win a prize", "Every 7 days the Coin Shop becomes a Coin Show: more coins for sale, and judges give your folders ribbons", "Finished the stories? Your phone now shows your next folder to fill"] },
      { id: "48", title: "New music", items: ["Every place has its own real tune now, written by hand. Can you hum them?", "Each place has three songs that take turns", "The second time a song plays, a quiet harmony joins in"] },
      { id: "47", title: "Easier to read", items: ["Numbers and words use a clear, round font now. No more mixing up 5 and S!", "First time at a vending machine? It tells you what to do: Step 1, Step 2, Step 3", "New on your phone: 🎨 Look. Switch between big pixels and a smooth picture"] },
      { id: "46", title: "Your own kid", items: ["Your kid's hair and first outfit now come from your name. Same name, same kid, every time", "Try a new name to meet a new kid!"] },
      { id: "44b", title: "New vending machines", items: ["The whole machine fits on your screen now", "Each snack says what it does: walk faster, longer day, more rare coins", "Machines use local money and words: yen in Tokyo, euros in Paris, pesos in Mexico City", "Tokyo machines have a lamp under each drink. It lights up when you've put in enough", "Every city has its own snack brand and mascot. Meet Pipou the pigeon and Ajolito the axolotl!"] },
      { id: "44", title: "Every coin is one of a kind", items: ["Each coin has the year it was made and a condition: Worn, Nice, Sharp or Like new", "Condition changes what it's worth. A Like new coin is worth 3 times a Nice one!", "Old coins are usually worn. Go back in time and they're still shiny", "The Coin Shop shows each coin's year and condition, and buys your most worn one first", "Only some coins sparkle on the sidewalk now. Dull ones just lie there, so look closely", "Sharper pixels: the fuzzy edges are gone, like a handheld game console"] },
            { id: "43", title: "Old times look old", items: ["Street lamps from each time: gas lanterns in 1880, round globes in 1920, curvy lamps in 1950, orange lamps in 1990", "1950s cars are pastel with tail fins. 1990s cars are boxy", "No vending machines or flying saucers before the 1950s", "Mornings are pink and misty, and lamps glow in the evening"] },
      { id: "42", title: "Story 2 + a brand-new phone", items: ["New story: Postcards from Everywhere! It starts when you finish the Doorstep Coin Mystery", "Hop over poo, shoo pickpockets, find coins in Toronto and Sydney, and visit 1990", "Your phone has apps now: Messages, Posts, News, Places, Game Maker and Ride", "Posts: your big finds post themselves, and 📸 snaps the street. Friends like and comment", "Every city has its own sidewalk: cobbles in Paris, a yellow guide strip in Tokyo, boardwalk at the beach", "Paris has lots of dog poo, Tokyo hardly any. The fair is the messiest place", "Every screen uses the same pixel look"] },
      { id: "41", title: "Neater coins + news", items: ["Every coin photo is cut out round, so flipping a coin never shows a square box", "The News page: what's new and what's coming"] },
      { id: "40", title: "Coins from around the world", items: ["Real photos of Canadian, British, euro, yen, peso and Australian coins", "Photos of the Shield nickel, Seated and Barber dimes and quarters, and the Women quarter"] },
      { id: "39", title: "Local money and a smarter Robot", items: ["Each country gives its own coins (Canada: loonies and beaver nickels!). Now and then a foreign one turns up", "Shops give change in local coins, and machines only take local coins", "Your phone shows about how long each story goal usually takes", "The Mercury dime is always for sale at the Coin Shop", "The Robot shops, buys snacks, pets dogs, adopts a pet, and hops over poo"] },
      { id: "38", title: "16-bit look", items: ["The street is drawn in chunky pixels, like an old game console", "A new pixel kid with a proper walk"] },
      { id: "37", title: "Buses and buying coins", items: ["Buses stop at the bus stops, and you can ride along the street", "Buy coins at the Coin Shop", "You hold your umbrella in the rain", "Your screen stays awake while the Robot plays"] },
    ],
    coming: ["Clothes and shop signs from each time in history", "Each country looks right: which side cars drive on, signs and shop names in the local language, real skylines", "People step around you and pets come to say hi", "Sidewalk construction to walk around", "The UFO picks things up and drops them somewhere else", "Different kinds of poo (some much stinkier!)", "Story friends get homes and faces on the phone", "More stories"],
  };
  // ---- story arcs: the Doorstep Coin Mystery is arc 1. Each later arc starts when the one before it ends.
  // Arc goals point at things the game can measure: a place, a season, a year, dog poo, pickpockets, local coins.
  const ARC2 = { id: "postcards", title: "Postcards from Everywhere", premise: "A gust of wind blew Captain Juniper's postcard collection all over the world. Each postcard is a clue to where it landed.",
    characters: STORY.characters,
    chapters: [
      { id: "p1", title: "Watch Your Step", giver: "gus", intro: ["Morning, detective! Gus here. Did you hear? Captain Juniper lost her postcards!", "A good detective watches where they step. Dogs leave little surprises.", "Poo, puddles, gum, banana peels… Tap the thing just ahead of you to hop over it. Hop over 3!"], goal: { type: "hop", count: 3 }, hint: "When something is in your way, tap it to hop. Don't step in dog poo, or you'll be stinky!", done: ["Clean shoes! Light feet!", "Look, a postcard was stuck to the lamp post. It shows stripes… and a sneaky face."], reward: { cash: 10 }, eta: 2 },
      { id: "p2", title: "Stripes on the Street", giver: "gus", intro: ["Pickpockets wear stripes and sneak up behind you.", "One of them grabbed a postcard! Shoo 2 pickpockets away."], goal: { type: "shoo", count: 2 }, hint: "When someone in stripes sneaks close, tap them to shoo them away.", done: ["Ha! They dropped it. Two postcards back!", "This one has a maple leaf on it. That means Canada!"], reward: { cash: 15 }, eta: 3 },
      { id: "p3", title: "Loonies and Toonies", giver: "juniper", intro: ["My postcard from Toronto! A loonie is stuck to it. Canadian money is so fun.", "Fly to Toronto and pick up 10 coins there. You'll see beavers, maple leaves and loons!"], goal: { type: "change_in", city: "toronto", count: 10 }, hint: "Take the bus to Toronto from any bus station on this side of the ocean. Pick up pocket change on the sidewalk.", done: ["Ten Canadian coins! Did you spot the caribou on the quarter?", "The next postcard is snowy. But it's not winter everywhere at once…"], reward: { cash: 40 }, eta: 1 },
      { id: "p4", title: "Upside-Down Seasons", giver: "juniper", intro: ["Here's a secret pilots know. Sydney is on the bottom half of the world.", "So its seasons are flipped! When it's summer here, it's winter there.", "My postcard landed in Sydney. Fly there and find 5 coins. What season is it?"], goal: { type: "change_in", city: "sydney", count: 5 }, hint: "Fly to Sydney ($299.65). Look at the season when you land: it's the opposite of home!", done: ["G'day! Did you notice? The season flipped when you landed.", "The last postcard smells like croissants. That's Paris, for sure."], reward: { cash: 60 }, eta: 1 },
      { id: "p5", title: "Pardon My Poo", giver: "dot", intro: ["Bonjour, sweet pea! Paris is so pretty. But oh, the dogs!", "Paris sidewalks have more dog poo than anywhere. My postcard is past all of it.", "Fly to Paris and hop over 3 poos there."], goal: { type: "hop_in", city: "paris", count: 3 }, hint: "Fly to Paris. Watch the cobblestones and tap poo to hop over it.", done: ["Magnifique! Not one stinky shoe.", "The postcard says: Wish you were here… in 1990! It's from the past!"], reward: { cash: 60 }, eta: 1 },
      { id: "p6", title: "Rewind to 1990", giver: "juniper", intro: ["A postcard from 1990? Then someone mailed it from the past!", "Feed a red phone booth a coin from the 1990s, and off you go. Walkmans and neon!"], goal: { type: "time_travel", year: 1990 }, hint: "You need a gold key, a coin from the 1990s (check your pocket, or the Coin Shop) and $59.85. Then find a red phone booth in a big city.", done: ["It's 1990! A young Captain Juniper is mailing postcards to her future self.", "Every postcard is home. Thank you, detective!"], reward: { cash: 80 }, eta: 1 },
    ],
    ending: ["Captain Juniper pins every postcard to her wall: Toronto, Sydney, Paris, and 1990.", "She gives you one more: a postcard of your own street, signed by the whole town.", "More adventures are coming. Heads up!"] };
  const ARCS = [STORY, ARC2];
  // collectors' corrections: years a coin was NOT struck, "key dates" whose listed price is already for a worn one,
  // and bullion coins (worth their metal: condition barely matters). Silver and gold coins never drop below most of their metal.
  for (const [id, gaps] of Object.entries({ morgan: [[1905, 1920]], peace: [[1929, 1933]] })) if (byId[id]) byId[id].gaps = gaps;
  for (const id of ["d1914", "vdb", "d1916", "dd1955", "d1932", "threeleg"]) if (byId[id]) byId[id].key = true;
  for (const id of ["silvereagle", "maple", "britannia", "libertad", "eagle20", "centenario"]) if (byId[id]) byId[id].bullion = true;
  for (const [id, gaps] of Object.entries({ washington: [[1933, 1933], [1975, 1975]] })) if (changeTypeById[id]) changeTypeById[id].gaps = gaps;
  // ---- collections: what coin collectors really do once they have some coins. A folder has holes; each hole wants one kind of coin.
  // You file a coin in its hole (it leaves your pocket or bag for good), and swap it for a better one when you find one ("upgrading").
  // A slot can ask for certain rare coins (coins), certain everyday designs (kinds), a decade, a country's money (cur), or a condition (grade).
  const FOLDERS = [
    { id: "cents", name: "Pennies through time", ic: "🟤", prize: 15, why: "A type set: one penny of every design. Most collectors start with one of these.",
      slots: [{ label: "Indian Head", kinds: ["indianc"], coins: ["indian"] }, { label: "Wheat back", kinds: ["wheatc"], coins: ["wheat"] }, { label: "1943 steel", coins: ["steel"] }, { label: "Memorial", kinds: ["memorial"] }, { label: "Shield", kinds: ["shieldc"] }] },
    { id: "nickels", name: "Nickel folder", ic: "⚪", prize: 15, why: "Four designs and a wartime oddity. Press a coin into each hole.",
      slots: [{ label: "Liberty head", kinds: ["libertyn"], coins: ["vnickel"] }, { label: "Buffalo", kinds: ["buffalon"], coins: ["buffalo"] }, { label: "War nickel", coins: ["warnickel"] }, { label: "Jefferson", kinds: ["jefferson"] }] },
    { id: "quarters", name: "Quarter board", ic: "🔵", prize: 30, why: "Collectors filled maps and boards with State quarters. Here's every quarter design.",
      slots: [{ label: "Barber", kinds: ["barberq"] }, { label: "Standing Liberty", kinds: ["slqq"], coins: ["slq"] }, { label: "Washington", kinds: ["washington"], coins: ["silverquarter"] }, { label: "State", kinds: ["stateq"] }, { label: "Park", kinds: ["parkq"] }, { label: "Women", kinds: ["womenq"] }] },
    { id: "silver", name: "Silver stack", ic: "🪙", prize: 60, why: "Real silver coins, from before 1965. Hold them by the edge!",
      slots: [{ label: "Mercury dime", kinds: ["mercuryd"], coins: ["mercury"] }, { label: "Silver dime", coins: ["silverdime"] }, { label: "Silver quarter", coins: ["silverquarter", "slq"] }, { label: "Walking Liberty", coins: ["walking"] }, { label: "Franklin half", coins: ["franklin"] }, { label: "Morgan dollar", coins: ["morgan"] }, { label: "Peace dollar", coins: ["peace"] }] },
    { id: "world", name: "Around the world", ic: "🌍", prize: 50, why: "World collectors keep one coin from every country they visit.",
      slots: [{ label: "USA", cur: "us" }, { label: "Canada", cur: "ca" }, { label: "Britain", cur: "uk" }, { label: "Euro", cur: "eu" }, { label: "Japan", cur: "jp" }, { label: "Mexico", cur: "mx" }, { label: "Australia", cur: "au" }] },
    { id: "decades", name: "A coin from every decade", ic: "📅", prize: 120, why: "A date run: one coin for each stretch of time. The old ones mean a trip in the time machine.",
      slots: [1880, 1890, 1900, 1910, 1920, 1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].map((d) => ({ label: d + "s", decade: d })) },
    { id: "gems", name: "Top shelf", ic: "✨", prize: 80, why: "Condition is everything. Five different coins, every one of them Like new.",
      slots: [1, 2, 3, 4, 5].map((n) => ({ label: "Like new #" + n, grade: 3, distinct: true })) },
  ];
  const folderById = Object.fromEntries(FOLDERS.map((f) => [f.id, f]));
  const SHOW_EVERY = 7, RIBBONS = [{ id: "blue", name: "Blue ribbon", ic: "🥇", min: .85, prize: 40 }, { id: "red", name: "Red ribbon", ic: "🥈", min: .55, prize: 20 }, { id: "white", name: "White ribbon", ic: "🥉", min: 0, prize: 8 }];
  // ---- every coin has a history: what was going on in the world the year it was made (kid-sized, and true) ----
  const HISTORY = {
    years: { 1886: "The Statue of Liberty opened in New York.", 1903: "The Wright brothers flew the first airplane.", 1909: "The Lincoln penny was brand new, 100 years after Lincoln was born.", 1912: "The Titanic set sail, and sank.",
      1918: "World War I ended.", 1927: "Charles Lindbergh flew alone across the Atlantic Ocean.", 1929: "The stock market crashed, and hard times began.", 1932: "The Washington quarter came out, 200 years after Washington was born.",
      1943: "World War II: copper was needed for the war, so pennies were made of steel.", 1945: "World War II ended.", 1964: "The last year US dimes and quarters were made of silver.", 1969: "People walked on the Moon for the first time.",
      1976: "The United States turned 200 years old.", 1989: "The Berlin Wall came down.", 1999: "The first State quarters came out.", 2002: "People started spending euro coins.", 2007: "The first iPhone came out.", 2020: "A worldwide pandemic kept many people at home." },
    decades: { 1850: "The California Gold Rush was on.", 1860: "The Civil War was fought in the United States.", 1870: "The telephone was invented.", 1880: "People got around by horse and train. Light bulbs were brand new.",
      1890: "The first movies were shown, and bicycles were the hot new thing.", 1900: "The first cars and airplanes appeared.", 1910: "Model T cars filled the roads, and World War I was fought.", 1920: "Radio was new, and movies learned to talk.",
      1930: "The Great Depression: money was very hard to come by.", 1940: "World War II, and then peace.", 1950: "Families got their first TV sets.", 1960: "The space race: rockets, astronauts and the Moon.",
      1970: "The first video games and pocket calculators.", 1980: "Home computers and arcade games.", 1990: "The World Wide Web began.", 2000: "Smartphones arrived.", 2010: "Tablets and video calls became everyday things.", 2020: "This coin is nearly new." },
  };
  // a roll of coins from the bank: collectors buy rolls at face value and search them for old ones ("coin roll hunting")
  const ROLL_SIZE = 20, ROLLS_A_DAY = 2, ROLL_FINDS = { "1¢": ["wheat", "wheat", "indian", "steel"], "5¢": ["buffalo", "warnickel", "vnickel"], "10¢": ["silverdime", "silverdime", "mercury"], "25¢": ["silverquarter"] };
  // ---- today's challenge: one short thing to do each day (a few minutes), for a small prize. Never needed for the story ----
  const DAILIES = [
    { id: "coins", text: "Pick up 12 coins", goal: { type: "collect_change", count: 12 }, prize: 2 },
    { id: "heads", text: "Find 5 coins that land heads up", goal: { type: "heads", count: 5 }, prize: 2 },
    { id: "tails", text: "Find 5 coins that land tails up", goal: { type: "tails", count: 5 }, prize: 2 },
    { id: "tidy", text: "Pick up 4 bits of litter", goal: { type: "litter", count: 4 }, prize: 3 },
    { id: "hop", text: "Hop over 2 things in your way", goal: { type: "hop", count: 2 }, prize: 3 },
    { id: "old", text: "Find 2 coins older than 1990", goal: { type: "old_change", count: 2 }, prize: 4 },
    { id: "slot", text: "Look in 2 coin-return slots", goal: { type: "check_slot", count: 2 }, prize: 3, needsMachines: true },
    { id: "rare", text: "Find a rare coin", goal: { type: "find_any_rare", count: 1 }, prize: 4 },
  ];
  // ---- things in your way on the sidewalk. Tap one just ahead to hop over it. Only dog poo makes you stinky; the others cost a moment ----
  const OBSTACLES = { poo: { name: "dog poo", share: .3, delay: 4, stink: true, oops: "Eww! You stepped in dog poo." }, puddle: { name: "puddle", share: .25, delay: 1.5, oops: "Splash! Wet socks." },
    gum: { name: "chewing gum", share: .2, delay: 2.5, oops: "Stuck! Gum on your shoe." }, banana: { name: "banana peel", share: .15, delay: 2, oops: "Whoops! You slipped on a banana peel." }, cone: { name: "road cone", share: .1, delay: 1.5, oops: "Bonk! You bumped a cone." } };
  const D = { OBSTACLES, DAILIES, HISTORY, ROLL_SIZE, ROLLS_A_DAY, ROLL_FINDS, FOLDERS, folderById, SHOW_EVERY, RIBBONS, MONEY, VEND_LOCALE, VEND_BRANDS, MASCOTS, MASCOT_INK, ARCS, NEWS, POCKET, CUR_NAME, FOREIGN_CHANCE, PUN_NAMES, STORY, CHANGE_TYPES, changeTypeById, PET_FOOD, PET_NAMES, TRASH, trashById, SEASONS, WEATHER, ERAS, NOW, JUNK, junkById, WARDROBE, STORIES, SNACKS, snackById, RAR, COINS, FLAG, CITIES, cityById, byId, CHANGE, SPAWN, ITEMS, itemById, RANKS };
  if (typeof module !== "undefined" && module.exports) module.exports = D; else root.CoinData = D;
})(typeof window !== "undefined" ? window : globalThis);
