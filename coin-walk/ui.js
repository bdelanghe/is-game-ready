// Coin Walk UI: draws the engine's state and turns taps into engine actions. All rules live in engine.js.
(() => {
  "use strict";
  const E = window.CoinEngine, D = window.CoinData;
  const { COINS, CITIES, cityById, byId, ITEMS, itemById, RAR, FLAG, SNACKS } = D;
  const REAL_GOLD = new Set(["eagle20", "centenario"]);
  const metalName = (c) => ({ copper: "Copper", steel: "Steel", nickel: "Nickel", silver: "Silver", "silver-clad": "Copper-nickel", gold: REAL_GOLD.has(c.id) ? "Gold" : "Gold-colored" })[c.metal] || c.metal;
  const slotResult = {};
  const PHOTOS_OTHER = {"shield": {"note": "", "src": "img/shield-2.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:2017-P_Lincoln_Shield_cent_obverse.jpg"}, "memorial": {"note": "", "src": "img/memorial-2.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:2005_Penny_Obv_Unc_D.png"}, "steel": {"note": "", "src": "img/steel-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1943s_steel_cent_rev.jpg"}, "vdb": {"note": "", "src": "img/vdb-2.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1909-S_VDB_Lincoln_cent_obverse.jpg"}, "warnickel": {"note": "", "src": "img/warnickel-2.webp", "side": "front", "credit": "Bobby131313, CC BY-SA 3.0", "url": "https://commons.wikimedia.org/wiki/File:1945-P-Jefferson-War-Nickel-Obverse.JPG"}, "buffalo": {"note": "", "src": "img/buffalo-2.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Buffalo_Nickel_Obverse.png"}, "threeleg": {"note": "", "src": "img/threeleg-2.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Buffalo_Nickel_Obverse.png"}, "roosevelt": {"note": "", "src": "img/roosevelt-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Dime_Reverse_13.png"}, "mercury": {"note": "", "src": "img/mercury-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1943D_Mercury_Dime_reverse.jpg"}, "d1916": {"note": "", "src": "img/d1916-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1943D_Mercury_Dime_reverse.jpg"}, "state": {"note": "", "src": "img/state-2.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:50_State_and_Territories_quarter_obverse_(Philadelphia).jpg"}, "wisconsin": {"note": "", "src": "img/wisconsin-2.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:50_State_and_Territories_quarter_obverse_(Philadelphia).jpg"}, "park": {"note": "", "src": "img/park-2.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:America_the_Beautiful_quarter_obverse_(Philadeplhia).jpg"}, "silverquarter": {"note": "", "src": "img/silverquarter-2.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Washington_Quarter_Silver_1944S_Obverse.png"}, "d1932": {"note": "", "src": "img/d1932-2.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1932_Washington_quarter_obverse.jpg"}, "morgan": {"note": "", "src": "img/morgan-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Morgan_Dollar_1880S_Reverse.png"}, "peace": {"note": "", "src": "img/peace-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Peace_dollar_reverse.jpg"}, "indian": {"note": "", "src": "img/indian-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1909_Indian_Cent_NGC_MS65RD_Reverse.png"}, "dd1955": {"note": "", "src": "img/dd1955-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1_US_cent_1956_reverse.jpg"}, "vnickel": {"note": "", "src": "img/vnickel-2.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1913_five_cents_obv.jpg"}, "slq": {"note": "", "src": "img/slq-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Standing_Liberty_Quarter_1917_Type1_Reverse.png"}, "walking": {"note": "", "src": "img/walking-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Walking_Liberty_Half_Dollar_1945D_Reverse.png"}, "franklin": {"note": "", "src": "img/franklin-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Franklin_Half_1963_D_Reverse.png"}, "eagle20": {"note": "", "src": "img/eagle20-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1907_Saint-Gaudens_double_eagle_high_relief_reverse.jpg"}, "silverdime": {"note": "", "src": "img/silverdime-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Usa-1-dime-1964_(1).jpg"}, "wheat": {"note": "", "src": "img/wheat-2.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1919-S_Lincoln_cent_obverse.jpg"}, "d1914": {"note": "", "src": "img/d1914-2.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1919-S_Lincoln_cent_obverse.jpg"}, "jefferson": {"note": "", "src": "img/jefferson-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:2006_Nickel_Unc_Rev.jpg"}, "washington": {"note": "", "src": "img/washington-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1932_Washington_quarter_reverse.jpg"}, "silvereagle": {"note": "", "src": "img/silvereagle-2.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:$1_Silver_Eagle_Type_2_Reverse.png"}, "silverhalf": {"note": "", "src": "img/silverhalf-2.webp", "side": "back", "credit": "Albertomos, CC BY 4.0", "url": "https://commons.wikimedia.org/wiki/File:1964-USA-half-dollar-Kennedy-r.jpg"}};
  const PHOTOS = {"wheat": {"note": "", "src": "img/wheat.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Lincoln_Cent_Wheat_Reverse.png"}, "indian": {"note": "", "src": "img/indian.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1909_Indian_Cent_NGC_MS65RD_Obverse.png"}, "steel": {"note": "", "src": "img/steel.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1943s_steel_cent_obv.jpg"}, "d1914": {"note": "The photo is a regular wheat penny. Look for 1914 and a little D on the front.", "src": "img/d1914.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Lincoln_Cent_Wheat_Reverse.png"}, "vdb": {"note": "", "src": "img/vdb.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1909-S_VDB_Lincoln_cent_reverse.jpg"}, "dd1955": {"note": "", "src": "img/dd1955.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1955_doubled_die_Lincoln_cent.jpg"}, "vnickel": {"note": "", "src": "img/vnickel.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1913_five_cents_rev.jpg"}, "buffalo": {"note": "", "src": "img/buffalo.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Buffalo_Nickel_Reverse.png"}, "threeleg": {"note": "The photo is a normal buffalo with four legs. Count the legs on yours!", "src": "img/threeleg.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Buffalo_Nickel_Reverse.png"}, "warnickel": {"note": "", "src": "img/warnickel.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1945-P-Jefferson-War-Nickel-Reverse.JPG"}, "silverdime": {"note": "", "src": "img/silverdime.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Usa-1-dime-1964.jpg"}, "mercury": {"note": "", "src": "img/mercury.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1943D_Mercury_Dime_obverse.jpg"}, "d1916": {"note": "The photo is a regular Mercury dime. Look for 1916 and a D on the back.", "src": "img/d1916.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1943D_Mercury_Dime_obverse.jpg"}, "slq": {"note": "", "src": "img/slq.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Standing_Liberty_Quarter_1917_Type1_Obverse.png"}, "silverquarter": {"note": "", "src": "img/silverquarter.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Washington_Quarter_Silver_1944S_Reverse.png"}, "d1932": {"note": "The photo is a regular silver quarter. Look for 1932 and a D under the eagle.", "src": "img/d1932.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Washington_Quarter_Silver_1944S_Reverse.png"}, "wisconsin": {"note": "", "src": "img/wisconsin.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:2004_WI_Proof.png"}, "walking": {"note": "", "src": "img/walking.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Walking_Liberty_Half_Dollar_1945D_Obverse.png"}, "franklin": {"note": "", "src": "img/franklin.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Franklin_Half_1963_D_Obverse.png"}, "silverhalf": {"note": "", "src": "img/silverhalf.webp", "side": "front", "credit": "Albertomos, CC BY 4.0", "url": "https://commons.wikimedia.org/wiki/File:1964-USA-half-dollar-Kennedy-d.jpg"}, "morgan": {"note": "", "src": "img/morgan.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1889-P_Morgan_dollar_obverse_(transparent).png"}, "peace": {"note": "", "src": "img/peace.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Peace_dollar.jpg"}, "silvereagle": {"note": "", "src": "img/silvereagle.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:American_Silver_Eagle,_obverse,_2022.jpg"}, "cheerios": {"note": "The photo is a regular golden dollar's eagle. The Cheerios one has extra-detailed tail feathers.", "src": "img/cheerios.webp", "side": "back", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:2003_Sacagawea_Rev.png"}, "eagle20": {"note": "", "src": "img/eagle20.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1907_Saint-Gaudens_double_eagle_high_relief_obverse.jpg"}, "memorial": {"note": "", "src": "img/memorial.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:2005_Penny_Rev_Unc_D.png"}, "shield": {"note": "", "src": "img/shield.webp", "side": "front", "credit": "Leopard2A7m, CC BY-SA 4.0", "url": "https://commons.wikimedia.org/wiki/File:Union_Shield_Cent.jpg"}, "shieldn": {"note": "", "src": "img/shieldn.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Shield_nickel_obverse_by_Howard_Spindel.png"}, "jefferson": {"note": "", "src": "img/jefferson.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Jefferson-Nickel-Unc-Obv.jpg"}, "seatedd": {"note": "", "src": "img/seatedd.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:NNC-US-1860-10C-Seated_Liberty_(legend)_obverse_(cropped).jpg"}, "barberd": {"note": "", "src": "img/barberd.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1914_Barber_Dime_NGC_MS64plus_Obverse.png"}, "roosevelt": {"note": "", "src": "img/roosevelt.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Dime_Obverse_13.png"}, "seatedq": {"note": "", "src": "img/seatedq.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:NNC-US-1873-25C-Seated_Liberty_(no_arrows)_obverse_(cropped).jpg"}, "barberq": {"note": "", "src": "img/barberq.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1914_Barber_Quarter_NGC_AU58_Obverse.png"}, "washington": {"note": "", "src": "img/washington.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1994-P_Washington_quarter_obverse.jpg"}, "state": {"note": "", "src": "img/state.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:New_Hampshire_quarter,_reverse_side,_2000.jpg"}, "park": {"note": "", "src": "img/park.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:ATBQ_2010_WY_Yellowstone.jpg"}, "womenq": {"note": "", "src": "img/womenq.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:2023_Jovita_Idar_Womens_Quarter.jpg"}, "cacent": {"note": "", "src": "img/cacent.webp", "side": "front", "credit": "Mark Morgan, CC BY 2.0", "url": "https://commons.wikimedia.org/wiki/File:1982_Canada_1_cent_(5645627003).jpg"}, "canickel": {"note": "", "src": "img/canickel.webp", "side": "front", "credit": "Mark Morgan, CC BY 2.0", "url": "https://commons.wikimedia.org/wiki/File:1987_Canada_5_cents_(5222830658).jpg"}, "cadime": {"note": "", "src": "img/cadime.webp", "side": "front", "credit": "Mark Morgan, CC BY 2.0", "url": "https://commons.wikimedia.org/wiki/File:1977_Canada_10_cents_(5198403999).jpg"}, "caquarter": {"note": "", "src": "img/caquarter.webp", "side": "front", "credit": "Tris T7, CC BY-SA 4.0", "url": "https://commons.wikimedia.org/wiki/File:ELIZABETH_25_cents_CANADA_2015_(back)1_Coin_by_Trisorn_Triboon.jpg"}, "loonie": {"note": "", "src": "img/loonie.webp", "side": "front", "credit": "Creative Tools from Halmstad, Sweden, CC BY 2.0", "url": "https://commons.wikimedia.org/wiki/File:CreativeTools.se_-_PackshotCreator_-_Canada_Dollar_(5078505486).jpg"}, "uk1p": {"note": "", "src": "img/uk1p.webp", "side": "front", "credit": "Perseus1984, CC BY-SA 4.0", "url": "https://commons.wikimedia.org/wiki/File:One_Penny_01.jpg"}, "uk2p": {"note": "", "src": "img/uk2p.webp", "side": "front", "credit": "Perseus1984, CC BY-SA 4.0", "url": "https://commons.wikimedia.org/wiki/File:Two_Pence_01.jpg"}, "uk5p": {"note": "", "src": "img/uk5p.webp", "side": "front", "credit": "Perseus1984, CC BY-SA 4.0", "url": "https://commons.wikimedia.org/wiki/File:Five_New_Pence.jpg"}, "uk10p": {"note": "", "src": "img/uk10p.webp", "side": "front", "credit": "Perseus1984, CC BY-SA 4.0", "url": "https://commons.wikimedia.org/wiki/File:Ten_New_Pence.jpg"}, "uk20p": {"note": "", "src": "img/uk20p.webp", "side": "front", "credit": "CC0", "url": "https://commons.wikimedia.org/wiki/File:%D9%88%D8%AC%D9%87_%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86_%D8%A8%D9%86%D8%B3_1989.jpg"}, "uk50p": {"note": "", "src": "img/uk50p.webp", "side": "front", "credit": "Perseus1984, CC BY-SA 4.0", "url": "https://commons.wikimedia.org/wiki/File:Fifty_Pence_01.jpg"}, "uk2pound": {"note": "", "src": "img/uk2pound.webp", "side": "front", "credit": "mac morrison, CC BY 2.0", "url": "https://commons.wikimedia.org/wiki/File:2_years_till_the_olympics_and_I_get_a_handover_%C2%A32_coin_in_my_change_(cropped).jpg"}, "ukoldpenny": {"note": "", "src": "img/ukoldpenny.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:British_pre-decimal_penny_1967_reverse.png"}, "ukshilling": {"note": "", "src": "img/ukshilling.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:British_shilling_1963_reverse.png"}, "eu1c": {"note": "", "src": "img/eu1c.webp", "side": "front", "credit": "CC0", "url": "https://commons.wikimedia.org/wiki/File:FR-S2-01cent.png"}, "eu2c": {"note": "", "src": "img/eu2c.webp", "side": "front", "credit": "CC0", "url": "https://commons.wikimedia.org/wiki/File:FR-S2-02cent.png"}, "eu5c": {"note": "", "src": "img/eu5c.webp", "side": "front", "credit": "CC0", "url": "https://commons.wikimedia.org/wiki/File:FR-S2-05cent.png"}, "eu10c": {"note": "", "src": "img/eu10c.webp", "side": "front", "credit": "Mark Morgan from Trinidad, CC BY 2.0", "url": "https://commons.wikimedia.org/wiki/File:2001_Euro_10_cent_France_(5139030269).jpg"}, "eu20c": {"note": "", "src": "img/eu20c.webp", "side": "front", "credit": "CC0", "url": "https://commons.wikimedia.org/wiki/File:France_-_Pi%C3%A8ce_de_20c_d%27euro_-_2000.jpg"}, "eu50c": {"note": "", "src": "img/eu50c.webp", "side": "front", "credit": "Mark Morgan from Trinidad, CC BY 2.0", "url": "https://commons.wikimedia.org/wiki/File:2001_Euro_50_cent_(France_mint)_(5138478898).jpg"}, "eu1": {"note": "", "src": "img/eu1.webp", "side": "front", "credit": "Mark Morgan from Trinidad, CC BY 2.0", "url": "https://commons.wikimedia.org/wiki/File:2000_Euro_France_(5137956402).jpg"}, "eu2": {"note": "", "src": "img/eu2.webp", "side": "front", "credit": "Mark Morgan from Trinidad, CC BY 2.0", "url": "https://commons.wikimedia.org/wiki/File:1999_Euro_(France_mint)_(5136129109).jpg"}, "frcentimes": {"note": "", "src": "img/frcentimes.webp", "side": "front", "credit": "Mark Morgan from Trinidad, CC BY 2.0", "url": "https://commons.wikimedia.org/wiki/File:1982_France_10_Centimes_(5645626829).jpg"}, "frfranc": {"note": "", "src": "img/frfranc.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:1Franc1999avers.png"}, "jp1": {"note": "", "src": "img/jp1.webp", "side": "front", "credit": "CC0", "url": "https://commons.wikimedia.org/wiki/File:Moeda_de_1_iene_1996.jpg"}, "jp5": {"note": "", "src": "img/jp5.webp", "side": "front", "credit": "Rafael Pinheiro Aquino, CC BY 4.0", "url": "https://commons.wikimedia.org/wiki/File:5_Yen_Heisei_obverse.jpg"}, "jp10": {"note": "", "src": "img/jp10.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Bruno_Rodr%C3%ADguez_Carapelle_-_Moneda_de_Jap%C3%B3n,_10_yen,_1977.jpg"}, "jp50": {"note": "", "src": "img/jp50.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:50_Yen_Vorderseite.jpg"}, "jp100": {"note": "", "src": "img/jp100.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:100_Yen_Vorderseite.jpg"}, "jp500": {"note": "", "src": "img/jp500.webp", "side": "front", "credit": "Heavy Frisker, CC BY-SA 4.0", "url": "https://commons.wikimedia.org/wiki/File:500_yen_bicolor_clad_coin_obverse.jpg"}, "jpsen": {"note": "", "src": "img/jpsen.webp", "side": "front", "credit": "As6673, CC BY-SA 3.0", "url": "https://commons.wikimedia.org/wiki/File:1sen-T5.jpg"}, "mx1": {"note": "", "src": "img/mx1.webp", "side": "front", "credit": "Rjcastillo, CC BY-SA 4.0", "url": "https://commons.wikimedia.org/wiki/File:Moneda_1_Peso_Mexicano_A741300.jpg"}, "mxcentavos": {"note": "", "src": "img/mxcentavos.webp", "side": "front", "credit": "Albertomos, CC BY 4.0", "url": "https://commons.wikimedia.org/wiki/File:1970-Messico-20-centavos-r.jpg"}, "au5c": {"note": "", "src": "img/au5c.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Australian_5_cent_piece_Scan.jpg"}, "au20c": {"note": "This picture shows the other side, with the King.", "src": "img/au20c.webp", "side": "front", "credit": "BAVhah, CC BY-SA 4.0", "url": "https://commons.wikimedia.org/wiki/File:King_Charles_20c_Coin.jpg"}, "au50c": {"note": "", "src": "img/au50c.webp", "side": "front", "credit": "Public domain", "url": "https://commons.wikimedia.org/wiki/File:Australian_fifty-cent_coin_reverse.jpg"}};
  window.PHOTO_CREDITS = "Most are public domain (many by government mints). Credited: silverhalf: Albertomos, CC BY 4.0; shield: Leopard2A7m, CC BY-SA 4.0; cacent: Mark Morgan, CC BY 2.0; canickel: Mark Morgan, CC BY 2.0; cadime: Mark Morgan, CC BY 2.0; caquarter: Tris T7, CC BY-SA 4.0; loonie: Creative Tools from Halmstad, Sweden, CC BY 2.0; uk1p: Perseus1984, CC BY-SA 4.0; uk2p: Perseus1984, CC BY-SA 4.0; uk5p: Perseus1984, CC BY-SA 4.0; uk10p: Perseus1984, CC BY-SA 4.0; uk50p: Perseus1984, CC BY-SA 4.0; uk2pound: mac morrison, CC BY 2.0; eu10c: Mark Morgan from Trinidad, CC BY 2.0; eu50c: Mark Morgan from Trinidad, CC BY 2.0; eu1: Mark Morgan from Trinidad, CC BY 2.0; eu2: Mark Morgan from Trinidad, CC BY 2.0; frcentimes: Mark Morgan from Trinidad, CC BY 2.0; jp5: Rafael Pinheiro Aquino, CC BY 4.0; jp500: Heavy Frisker, CC BY-SA 4.0; jpsen: As6673, CC BY-SA 3.0; mx1: Rjcastillo, CC BY-SA 4.0; mxcentavos: Albertomos, CC BY 4.0; au20c: BAVhah, CC BY-SA 4.0; warnickel (front): Bobby131313, CC BY-SA 3.0; silverhalf (back): Albertomos, CC BY 4.0. Each coin's card links to its photo.";
  const $ = (id) => document.getElementById(id);
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (_) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} } };
  // cents always show when there are any (prices like $179.85 lead to change); whole big amounts stay short ($500)
  const money = (v) => { const c = Math.round(v * 100) / 100; return v >= 100 && Number.isInteger(c) ? "$" + c.toLocaleString("en-US") : "$" + c.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  // ================= engine + saving =================
  const saved = LS.get("coinwalk3", null) || LS.get("coinwalk2", null);
  const seedParam = +(new URLSearchParams(location.search).get("seed") || 0);   // tests pass a fixed seed so every run plays the same street
  const st = E.create({ story: !/[?&]nostory\b/.test(location.search), seed: seedParam || (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, players: saved ? saved.players : {}, current: saved && saved.current });
  // a player nobody has touched on this phone yet should take whatever the database has
  for (const p of Object.values(st.players)) if (!saved) p.rev = -1;
  let db = null, saveTimer = null; const dirty = new Set();
  // Real-play counters ("which parts of the game do players actually reach?"): how many times each action, event and screen happened,
  // per player per game day. No names of people beyond the player's game name, nothing typed, no positions. Saved to the page's "rum" collection
  // at the end of each day and when the page is hidden; qa/coverage.ts rum lists what real players have never reached.
  const rum = { actions: {}, events: {}, modes: {}, key: null };
  const rumHit = (bag, k) => { bag[k] = (bag[k] || 0) + 1; };
  function rumFlush() { const p = st.pid && E.me(st); if (!db || !p || !rum.key || !Object.keys(rum.actions).length) return; const doc = { player: p.name, day: +rum.key.split("-d").pop(), version: window.CW_VERSION || "", city: p.city, year: p.year || null, chapter: p.story ? (p.story.arc || 0) + ":" + p.story.ch : null, actions: rum.actions, events: rum.events, modes: rum.modes, at: new Date().toISOString() }; try { db.collection("rum").doc(rum.key).set(doc).catch(() => {}); } catch (_) {} }
  function rumNote(a, ev) { const p = st.pid && E.me(st); if (!p || a.type === "TICK" || a.type === "VIEW" || a.type === "REMOTE_PLAYER") { if (p) for (const e of ev) if (e.type !== "player-changed") rumHit(rum.events, e.type); return; } const key = `${st.pid}-d${p.day}`; if (rum.key !== key) { rumFlush(); rum.actions = {}; rum.events = {}; rum.modes = {}; rum.key = key; } rumHit(rum.actions, a.type); rumHit(rum.modes, st.mode); for (const e of ev) if (e.type !== "player-changed") rumHit(rum.events, e.type); if (ev.some((e) => e.type === "night")) rumFlush(); }
  addEventListener("visibilitychange", () => { if (document.hidden) rumFlush(); });
  function persist() { LS.set("coinwalk3", { players: st.players, current: st.pid }); clearTimeout(saveTimer); saveTimer = setTimeout(flush, 300); }
  async function flush() { if (!db) { dirty.clear(); return; } for (const id of [...dirty]) { dirty.delete(id); try { await db.collection("players").doc(id).set(JSON.parse(JSON.stringify(st.players[id]))); } catch (_) {} } }
  let version = 0, shown = "";
  // walking in and out of a shop: the kid walks up the path to the door (or back down) before the panel opens
  const DOOR_MS = 1300, SHOPS = ["shop", "store", "airport"]; let doorAnim = null;
  // the vending machine: the camera zooms right into it, then the machine fills the screen (and zooms back out when you leave)
  const ZOOM_MS = 480; let zoomAnim = null;
  // for the UX runner (?cwdebug): every state change the game makes, in order, so a test can take a picture of each screen
  const uxLog = [], UX = /[?&]cwux\b/.test(location.search); let uxHoldUntil = 0; const FAST = Math.max(1, Math.min(8, +((location.search.match(/[?&]cwfast=(\d+)/) || [])[1] || 1)));
  function act(a) {
    const before = st.mode, lotI = st.world ? Math.floor((st.world.camX * E.PARALLAX + E.kidX(st)) / E.LOT) : 0;
    if (a.type === "NOOP_KEEP") { vendWarn = null; version++; sync(); return []; }
    if (a.type === "ENTER") { vendWarn = null; vendBack = []; }
    const ev = E.dispatch(st, a); try { rumNote(a, ev); } catch (_) {}
    if (a.type === "ENTER" && st.mode === "vending") { const d = doorSpot("vending"); zoomAnim = { dir: "in", t0: performance.now(), x: d ? d.x : kidX(), y: d ? d.y + 10 : sideY() - 40 }; }
    if (a.type === "LEAVE" && before === "vending") { const d = doorSpot("vending"); zoomAnim = { dir: "out", t0: performance.now(), x: d ? d.x : kidX(), y: d ? d.y + 10 : sideY() - 40 }; }
    if (a.type === "ENTER" && (SHOPS.includes(st.mode) || st.mode === "vending")) Sound.fx({ type: "door" });
    if (a.type === "ENTER" && SHOPS.includes(st.mode)) doorAnim = { dir: "in", i: lotI, t0: performance.now() };
    if (a.type === "LEAVE" && SHOPS.includes(before) && st.mode === "walk") doorAnim = { dir: "out", i: doorAnim ? doorAnim.i : lotI, t0: performance.now() };
    for (const e of ev) handle(e);
    if (UX && st.mode !== before) uxHoldUntil = performance.now() + 900;   /* the UX runner gets a moment to photograph each new screen */ if (a.type !== "TICK" || ev.length) { uxLog.push({ at: performance.now(), action: a.type, from: before, mode: st.mode, events: ev.map((e) => e.type) }); if (uxLog.length > 5000) uxLog.splice(0, 1000); }
    if (before !== "night" && st.mode === "night") askNight();
    if (a.type !== "TICK" || ev.length) { version++; sync(); }
    return ev;
  }
  // ================= music and sounds: made in the browser, nothing to download =================
  // Each city has its own little song (scale, tempo, instrument). Seasons, weather, night and the past change how it sounds.
  const Sound = (() => {
    // the tunes themselves (one hand-written melody per place, in A, B and C sections) live in tunes.js, where the analysis tool can read them too
    const THEMES = CoinTunes.THEMES;
    let ac = null, out = null, filt = null, on = LS.get("cw-sound", true), timer = null, next = 0, step = 0, key = "", song = null;
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    function note(m, at, dur, wave, vol, dest = out) { const o = ac.createOscillator(), v = ac.createGain(); o.type = wave; o.frequency.value = hz(m); v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(vol, at + .012); v.gain.exponentialRampToValueAtTime(.0008, at + dur); o.connect(v).connect(dest); o.start(at); o.stop(at + dur + .05); }
    function noise(at, dur, vol, hp = 6000) { const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); f.type = "highpass"; f.frequency.value = hp; s.buffer = b; v.gain.setValueAtTime(vol, at); v.gain.exponentialRampToValueAtTime(.0008, at + dur); s.connect(f).connect(v).connect(out); s.start(at); }
    // three songs per place, taking turns: the tune (A A' B A'), a bouncy one that visits the C section, and a dreamy one that starts in the middle
    const SONGS = CoinTunes.SONGS, PLAYS = 2;   // each song plays its whole form this many times before the next one; the second time a quiet harmony joins in
    const compose = (k, th, v) => CoinTunes.song(k.split(":")[0], v);
    let plays = 0, variant = 0;
    function mood() {
      if (!st.world || !st.pid) return null; const p = E.me(st), C = E.city(st);
      return { city: C.id, season: st.world.season, weather: st.world.weather, year: E.yearOf(p), night: st.mode === "night" };
    }
    function tick() {
      if (!ac || !on) return; const m = mood(); if (!m) return;
      const th = THEMES[m.city] || THEMES.home, k = m.city + ":" + m.season + ":" + (m.year < D.NOW ? m.year : "");
      if (k !== key) { key = k; variant = 0; plays = 0; song = compose(k, th, 0); step = 0; }
      if (step >= song.mel.length * PLAYS) { variant = (variant + 1) % SONGS; song = compose(k, th, variant); step = 0; }   // next song
      const slow = (m.weather === "rain" || m.weather === "snow" ? .88 : 1) * (m.night ? .7 : 1) * song.tempo, spb = 60 / (th.bpm * slow) / 2;   // eighth notes
      filt.frequency.setTargetAtTime(m.weather === "rain" ? 900 : m.night ? 1200 : 5000, ac.currentTime, .5);
      const past = m.year < 1940, lead = past ? (m.year < 1910 ? "sine" : "triangle") : th.lead, vol = (th.vol || .6) * (m.night ? .6 : 1);
      while (next < ac.currentTime + .25) {
        const i = step % song.mel.length, bar = Math.floor(i / song.beats), inBar = i % song.beats, chord = song.prog[bar];
        const sw = th.swing && inBar % 2 ? spb * th.swing : 0, at = next + sw, sc = th.scale, pick = (d) => th.root + sc[d % sc.length] + 12 * Math.floor(d / sc.length);
        if (song.variant === 1 && !th.waltz) { if (inBar % 2 === 0) note(pick(chord + [0, 4, 2, 4][inBar / 2]) - 24, at, spb * 1.6, "triangle", .08); }   // bouncy: a walking bass
        else if (inBar === 0 || (!th.waltz && inBar === 4)) note(pick(chord) - 24, at, spb * 3.5, "triangle", .09);
        if (song.variant === 2) note(pick(chord + [0, 2, 4, 7][inBar % 4]) - 12, at, spb * 2, "sine", .025);   // dreamy: rippling chord notes
        if (th.waltz && (inBar === 2 || inBar === 4)) for (const d of [chord + 2, chord + 4]) note(pick(d) - 12, at, spb * 1.2, "triangle", .03);
        const nt = song.mel[i]; if (nt) { const up = past && m.year < 1910 ? 12 : 0, hold = Math.max(spb * .9, spb * nt.len * (past ? .8 : .95)); note(pick(nt.d) + up, at, hold, lead, .05 * vol / .6); if (step >= song.mel.length && nt.len >= 2) note(pick(nt.d + 2) + up, at, hold, "sine", .014 * vol / .6); }   /* second time through: a soft harmony a third above the longer notes */
        if ((th.bells || m.season === "winter") && inBar === 0 && bar % 2 === 0) note(pick(chord + 7) + 12, at, 1.4, "sine", .03);
        if (m.season === "winter" && inBar % 2 === 0) noise(at, .05, .02, 7000);   // sleigh bells
        if (m.season === "summer" && !th.waltz && inBar % 4 === 2) noise(at, .03, .025, 9000);
        next += spb; step++;
      }
    }
    function start() {
      if (ac) { if (ac.state === "suspended") ac.resume(); return; }
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; }
      out = ac.createGain(); out.gain.value = on ? .9 : 0; filt = ac.createBiquadFilter(); filt.type = "lowpass"; filt.frequency.value = 5000; out.connect(filt).connect(ac.destination);
      next = ac.currentTime + .1; timer = setInterval(tick, 60);
    }
    // short sounds for things that happen on the street
    const FX = {
      found: () => { const t0 = ac.currentTime; note(84, t0, .15, "square", .05); note(91, t0 + .08, .35, "square", .05); },
      "pocket-change": () => note(88, ac.currentTime, .18, "triangle", .07),
      junk: () => { const t0 = ac.currentTime; note(60, t0, .12, "square", .04); note(55, t0 + .08, .2, "square", .04); },
      slot: (e) => { const t0 = ac.currentTime; noise(t0, .12, .15, 400); if (e.found) note(86, t0 + .15, .3, "triangle", .07); },
      snack: () => { const t0 = ac.currentTime; noise(t0, .1, .1, 300); for (let k = 0; k < 4; k++) note(72 + k * 3, t0 + .12 + k * .05, .1, "sine", .05); },
      bought: () => { const t0 = ac.currentTime; note(96, t0, .1, "square", .04); note(100, t0 + .07, .4, "triangle", .06); },
      sold: () => { const t0 = ac.currentTime; note(96, t0, .1, "square", .04); note(100, t0 + .07, .4, "triangle", .06); },
      hit: () => { const t0 = ac.currentTime; note(70, t0, .25, "square", .07); note(70, t0 + .3, .4, "square", .07); },
      pickpocket: () => { const t0 = ac.currentTime; for (let k = 0; k < 4; k++) note(76 - k * 4, t0 + k * .08, .12, "square", .04); },
      shoo: () => { const t0 = ac.currentTime; for (let k = 0; k < 3; k++) note(70 + k * 5, t0 + k * .06, .1, "triangle", .06); },
      looked: () => { const t0 = ac.currentTime; note(79, t0, .1, "sine", .05); note(79, t0 + .25, .1, "sine", .05); },
      flew: () => { const t0 = ac.currentTime; for (let k = 0; k < 6; k++) note(60 + k * 4, t0 + k * .07, .2, "triangle", .05); },
      "time-travel": () => { const t0 = ac.currentTime; for (let k = 0; k < 14; k++) note(96 - k * 3 + (k % 2) * 7, t0 + k * .05, .15, "sine", .05); },
      "too-far": () => note(52, ac.currentTime, .12, "triangle", .04),
      look: () => { const t0 = ac.currentTime; note(76, t0, .12, "sine", .04); note(79, t0 + .3, .12, "sine", .04); },
      "wait-signal": () => { const t0 = ac.currentTime; for (let k = 0; k < 3; k++) note(55, t0 + k * .25, .08, "square", .03); },
      "walk-signal": () => { const t0 = ac.currentTime; for (let k = 0; k < 4; k++) note(93, t0 + k * .09, .05, "square", .03); },
      curb: () => note(64, ac.currentTime, .1, "triangle", .04),
      hit: (e) => { const t0 = ac.currentTime; noise(t0, .25, .3, 200); note(45, t0, .3, "square", .08); note(70, t0 + .3, .12, "triangle", .06); note(66, t0 + .42, .2, "triangle", .06); },
      poo: () => { const t0 = ac.currentTime; noise(t0, .18, .12, 120); note(40, t0, .2, "sine", .06); },
      hop: () => { const t0 = ac.currentTime; const o = ac.createOscillator(), v = ac.createGain(); o.type = "sine"; o.frequency.setValueAtTime(300, t0); o.frequency.exponentialRampToValueAtTime(900, t0 + .18); v.gain.setValueAtTime(.06, t0); v.gain.exponentialRampToValueAtTime(.001, t0 + .25); o.connect(v).connect(out); o.start(t0); o.stop(t0 + .3); },
      sniff: () => { const t0 = ac.currentTime; noise(t0, .06, .08, 3000); noise(t0 + .12, .06, .08, 3000); },
      pet: (e) => { const t0 = ac.currentTime; if (e.kind === "dog") { note(57, t0, .08, "square", .05); note(57, t0 + .14, .1, "square", .05); } else for (let k = 0; k < 6; k++) note(38 + (k % 2), t0 + k * .06, .07, "sawtooth", .02); },
      trash: () => noise(ac.currentTime, .12, .06, 2500),
      junk: () => { const t0 = ac.currentTime; note(60, t0, .12, "square", .04); note(55, t0 + .08, .2, "square", .04); },
      "vend-insert": () => { const t0 = ac.currentTime; note(98, t0, .05, "triangle", .05); note(91, t0 + .06, .08, "triangle", .04); },
      key: () => note(84, ac.currentTime, .04, "square", .03),
      "vend-refund": (e) => { if (!e.amount) return; const t0 = ac.currentTime; for (let k = 0; k < 4; k++) note(95 + (k % 2) * 2, t0 + k * .06, .06, "triangle", .04); },
      "chapter-done": () => { const t0 = ac.currentTime; [72, 76, 79, 84].forEach((m, k) => note(m, t0 + k * .11, .3, "triangle", .06)); },
      talk: () => note(79, ac.currentTime, .05, "sine", .03),
      buzz: () => { const t0 = ac.currentTime; for (let k = 0; k < 2; k++) { const o = ac.createOscillator(), v = ac.createGain(); o.type = "sawtooth"; o.frequency.value = 110; v.gain.setValueAtTime(.05, t0 + k * .28); v.gain.setValueAtTime(0, t0 + k * .28 + .18); o.connect(v).connect(out); o.start(t0 + k * .28); o.stop(t0 + k * .28 + .2); } note(88, t0 + .6, .12, "sine", .04); note(93, t0 + .72, .16, "sine", .04); },
      emptied: () => { const t0 = ac.currentTime; note(84, t0, .1, "triangle", .05); note(88, t0 + .1, .2, "triangle", .05); },
      door: () => { const t0 = ac.currentTime; note(88, t0, .3, "sine", .05); note(84, t0 + .15, .4, "sine", .05); },
      bus: () => { const t0 = ac.currentTime; note(50, t0, .35, "sawtooth", .03); note(53, t0, .35, "sawtooth", .03); },
      honk: () => { const t0 = ac.currentTime; note(64, t0, .15, "square", .04); note(64, t0 + .2, .2, "square", .04); },
    };
    return {
      start, get on() { return on; },
      toggle() { on = !on; LS.set("cw-sound", on); start(); if (out) out.gain.setTargetAtTime(on ? .9 : 0, ac.currentTime, .05); if (on && ac) next = Math.max(next, ac.currentTime + .05); return on; },
      fx(e) { if (!ac || !on || ac.state !== "running") return; const f = FX[e.type]; if (f) try { f(e); } catch (_) {} },
    };
  })();
  addEventListener("pointerdown", () => Sound.start(), { capture: true });
  addEventListener("keydown", () => Sound.start(), { capture: true });

  let cardBg = null;   // the street where the coin on the open card was found (a small snapshot)
  const pops = []; let lastFlip = 0; let vendCode = "", vendMsg = "", vendDrop = "", vendDropT = null, vendWarn = null, vendBack = [], vendLever = 0;
  // a coin from your purse: its picture and its name with the year on it
  const VSTYLE = [["#d8242c", "SNACKS"], ["#2a6fd6", "COLD DRINKS"], ["#20a060", "MUNCHIES"], ["#f0a020", "QUICK BITES"], ["#7a3fc0", "YUM!"], ["#30343a", "TREATS"]];   // every machine looks different
  const BASE_PHOTO = { "1¢": "memorial", "5¢": "jefferson", "10¢": "roosevelt", "25¢": "washington" };
  const coinPhoto = (c) => { const ct = c.k && D.changeTypeById[c.k]; const ph = (ct && ct.photo) || BASE_PHOTO[c.d]; return ph && PHOTOS[ph] ? PHOTOS[ph].src : null; };
  const coinName = (c) => { const ct = c.k && D.changeTypeById[c.k]; return `${c.y} ${ct ? ct.name : c.d}`; };
  function handle(e) {
    try { postFor(e); } catch (_) {}
    if (e.type === "flew") travelAnim = { t0: performance.now(), kind: E.city(st).place ? "bus" : "plane", name: E.city(st).name };
    if (e.type === "time-travel") { const c = e.coin, src = c ? (c.src === "bag" ? (PHOTOS[c.id] || (byId[c.id] && byId[c.id].photo && PHOTOS[byId[c.id].photo]) || {}).src : coinPhoto({ k: c.k, d: c.d })) : null; let img = null; if (src) { img = new Image(); img.src = src; } travelAnim = { t0: performance.now(), kind: "time", name: e.year ? String(e.year) : "today", coin: c, img }; }
    if (typeof Sound !== "undefined") Sound.fx(e);
    if (e.type === "player-changed") { dirty.add(e.pid); persist(); }
    else if (e.type === "pocket-change") { pops.push({ s: "+" + e.d, x: e.x, lane: e.lane, t0: st.t }); const ct = D.changeTypeById[e.kind]; say(ct ? `${e.year} ${ct.name}, ${gradeName(e.grade).toLowerCase()}, ${e.face} up. ${ct.fact}` : `Pocket change +${e.d}, ${e.face} up.`); if (ct) showCoinToast(ct, e); }
    else if (e.type === "roll") { Sound.fx({ type: "vend-refund", amount: 1 }); const f = e.finds.map((x) => `a ${x.y} ${byId[x.id].name}`); say(`You opened a roll of ${e.coins + e.finds.length} ${e.d} coins. The oldest is from ${e.oldest}.${e.old ? ` ${e.old} old one${e.old === 1 ? "" : "s"} worth keeping ⭐.` : ""}${f.length ? ` And a real find: ${f.join(" and ")}! It's in your coin bag.` : ""}`); }
    else if (e.type === "flip") lastFlip = performance.now();
    else if (e.type === "tip") { Sound.fx({ type: "pocket-change" }); pops.push({ s: "+" + e.d, x: e.x, lane: .3, t0: st.t, c: "#1a7a3a" }); say(e.why === "style" ? `Someone flipped you a ${e.d} coin: they like your look! The sharper you dress, the more often it happens.` : e.why === "shoo" ? `"My hero!" Someone flipped you a ${e.d} coin for chasing off the pickpocket.` : `"Thank you!" Someone flipped you a ${e.d} coin for picking up litter.`); }
    else if (e.type === "fetched") say(`${e.name || "Your dog"} fetched a coin and dropped it at your feet. Tap it!`);
    else if (e.type === "crow") say(e.got ? "Caw! You got to the shiny coin before the crow did." : "Caw! Too slow: the crow flew off with the shiny coin.");
    else if (e.type === "returned") { Sound.fx({ type: "vend-refund", amount: 1 }); say(`Clunk, clunk! ${e.n} can${e.n === 1 ? "" : "s"} and bottles returned: ${money(e.amount)} back in coins.`); }
    else if (e.type === "daily-done") { Sound.fx({ type: "chapter-done" }); say(`⭐ Today's challenge done: ${e.text}! +${money(e.prize)}${e.streak > 1 ? ` (${e.streak} days in a row!)` : ""}`); }
    else if (e.type === "folder-filled") { Sound.fx({ type: "bought" }); say(`${e.added ? `${e.added} coin${e.added === 1 ? "" : "s"} filed in your ${D.folderById[e.id].name} folder.` : ""}${e.upgraded ? ` ${e.upgraded} upgraded to a better one.` : ""}`); }
    else if (e.type === "folder-done") { Sound.fx({ type: "chapter-done" }); say(`🏆 Folder finished: ${e.name}! You won ${money(e.prize)}.`); }
    else if (e.type === "exhibit") { Sound.fx({ type: "chapter-done" }); const rb = D.RIBBONS.find((r) => r.id === e.ribbon); say(`${rb.ic} The judges gave your ${e.name} folder a ${rb.name.toLowerCase()}! Prize: ${money(e.prize)}.`); }
    else if (e.type === "found") { try { const z = Z * dpr, cx = (e.x - camX) * z, cy = (sideY() + 10 + (e.lane || .5) * LH()) * z, sw = Math.min(cv.width, 300 * z), sh = sw * .62, o = document.createElement("canvas"); o.width = 300; o.height = 186; const og = o.getContext("2d"); og.imageSmoothingEnabled = false; og.drawImage(cv, Math.max(0, Math.min(cv.width - sw, cx - sw / 2)), Math.max(0, Math.min(cv.height - sh, cy - sh * .72)), sw, sh, 0, 0, 300, 186); cardBg = { id: e.id, url: o.toDataURL("image/jpeg", .8) }; } catch (_) { cardBg = null; }
      const c = byId[e.id]; pops.push({ s: "+" + money(e.value), x: e.x, lane: e.lane, t0: st.t, c: "#b0750a" }); say(`${e.year} ${c.name}, ${gradeName(e.grade).toLowerCase()}, ${e.face} up! Worth about ${money(e.value)}. It's in your coin bag. Tap the coin to flip it over.`); }
    else if (e.type === "door" && e.door) say(e.door === "airport" && city().quiet ? "👆 Tap for the bus station. Hold to keep walking." : DOOR_HINT[e.door]);
    else if (e.type === "pet") { pops.push({ s: "", heart: true, x: e.x, lane: 0, t0: st.t }); { const an = st.world.animals.find((a) => a.aid === e.aid), nm = an && an.name ? an.name : null; say((nm ? `It's ${nm}! ` : "") + (e.follow ? (e.kind === "cat" ? "Purrr! The cat follows you now 🐈" : "Woof! The dog wags its tail and follows you 🐕") : e.full ? `You pet the ${e.kind}. ${E.MAX_PETS} friends are already following you!` : e.kind === "cat" ? "Purrr… 🐈" : "Happy dog! 🐕")); } }
    else if (e.type === "trash") { const k = D.trashById[e.id]; pops.push({ s: "Thanks!", x: e.x, lane: e.lane, t0: st.t, c: "#2a8a4a" }); say(`You picked up a ${k.name.toLowerCase()}. Thanks for cleaning up!${k.recycle ? " Cans and bottles pay 5¢ back at home." : ""} 🎒 ${e.carry}/${e.cap}`); }
    else if (e.type === "chapter-done") { const nx = me().story && !me().story.finished && E.arcOf(me()).chapters[me().story.ch]; if (nx) setTimeout(() => sendText(nx.giver, `New goal: ${goalText(nx.goal)}. ${nx.hint}`), 2500); }
    if (e.type === "chapter-done") say(`Chapter done: ${e.title}!${e.reward.cash ? ` +${money(e.reward.cash)}` : ""}${e.reward.item ? ` You got a ${D.itemById[e.reward.item].name.toLowerCase()}!` : ""}`);
    else if (e.type === "look") say("Stop at the curb. Look left, look right…");
    else if (e.type === "wait-signal") say("A car is coming! Wait for the white walking sign…");
    else if (e.type === "walk-signal") say("All clear. Walk!");
    else if (e.type === "hit") { hitAnim = { t0: performance.now(), care: e.care, cost: e.cost, bill: e.bill }; if (e.care !== "hospital") say((e.care === "bandaids" ? `Bump! A car clipped you. Band-aids: ${money(e.cost)}.` : `Ouch, again! An ice pack: ${money(e.cost)}. One more bump today means the hospital.`) + (e.dropped ? ` You dropped ${money(e.dropped)} of change!` : "") + " Wait for the white walking sign next time."); }
    else if (e.type === "curb") say("You stopped at the curb. Watch the side street for cars, then tap across.");
    else if (e.type === "poo") say(`Eww! You stepped in dog poo. You're stinky and walk slower for ${e.secs} seconds (or go home to wash). Tap poo to hop over it!`);
    else if (e.type === "hopped") say(`Hop! Right over the ${(D.OBSTACLES[e.kind] || {}).name || "thing"}.`);
    else if (e.type === "hop") {}
    else if (e.type === "oops") { Sound.fx({ type: "curb" }); say(`${(D.OBSTACLES[e.kind] || {}).oops || "Oops!"} Tap things in your way to hop over them.`); }
    else if (e.type === "sniff") say(`${e.name || "Your dog"}${e.pun ? " (what a coin-sniffer!)" : ""} smells something! Sniff sniff… ${e.rare ? "Something special is over there!" : "A coin is over there!"}`);
    else if (e.type === "adopted") say(`${e.name} the ${e.kind} is coming home with you! Pet food costs ${money(e.food)} a night.`);
    else if (e.type === "rehomed") say(`${e.name} found a lovely new home.`);
    else if (e.type === "full") say(`Too heavy! Your pockets hold ${e.cap} g and you're carrying ${Math.round(e.carry)} g. Tap the bag meter to go ${me().city === "home" ? "home" : "to your hotel"} and empty them. A coin purse or a backpack holds more.`);
    else if (e.type === "bought-coin") { Sound.fx({ type: "cash" }); say(e.date ? `You bought a ${e.name} for ${money(e.price)}. It's in your pocket: put it in a phone booth to go to ${e.era}!` : `You bought a ${byId[e.id].name} for ${money(e.price)}. It's in your coin bag!`); }
    else if (e.type === "rode") { Sound.fx({ type: "bus" }); tripAnim = { by: "bus", t0: performance.now() }; say(`${e.by === "subway" ? "Whoosh! The subway" : "Ding ding! The bus"} dropped you at ${({ coinshop: "the Coin Shop", store: "the store", airport: city().quiet ? "the bus station" : "the airport" })[e.to]}. Fare ${money(e.price)}.`); }
    else if (e.type === "bus-stop") { Sound.fx({ type: "bus" }); }
    else if (e.type === "emptied") { if (e.by === "bus") Sound.fx({ type: "bus" }); if (e.by === "car") Sound.fx({ type: "honk" }); tripAnim = { by: e.by, t0: performance.now() }; say(`${TRIP_NAME(e.by)} ${e.hotel ? "to the hotel" : "home"} and back: pockets empty!${e.stashed ? ` ${money(e.stashed)} went into your safe.` : ""}${e.price ? ` Fare ${money(e.price)}.` : ""}`); }
    else if (e.type === "recycled") say(`Can and bottle deposits: +${money(e.amount)}.`);
    else if (e.type === "too-far") say(e.hidden ? e.hidden === "ground" ? "Beep beep! Something's buried there. Walk right up to the X, then tap to dig." : `That one's under the ${e.hidden === "snow" ? "snow" : "leaves"}! Walk right up to it, then tap to dig.` : "Too far! Walk closer, then tap it.");
    else if (e.type === "day") say(`Day ${me().day} in ${city().name}.${st.world.rest ? ` 🛏️ Well rested: +${st.world.rest}s of walking today.` : ""} ${weatherLine()} Tap the street to walk.${(() => { const ds = E.dailyState(me()); return ds && !ds.done ? ` ⭐ Today's challenge: ${ds.text}.` : ""; })()}`);
    else if (e.type === "flew") say(`Welcome to ${city().name} ${city().flag}! ${weatherLine()}`);
    else if (e.type === "time-travel") say(e.year ? `⏳ WHOOSH! It's ${e.year} in ${city().name}. No coins from after ${e.year} exist yet, and old coins are everywhere. Hotels in the past cost extra.` : "⏳ WHOOSH! Back to today.");
    else if (e.type === "remote-applied") persist();
    else if (e.type === "slot") { slotResult[st.world.machine] = e.found; const f = e.found; say(!f ? "Nothing in the slot this time. Just a gum wrapper!" : f.change ? `You found ${f.change} in the coin slot!` : `WOW! A ${byId[f.coin].name} was stuck in the coin slot!`); }
    else if (e.type === "junk") { const j = D.junkById[e.id]; pops.push({ s: "junk", x: e.x, lane: e.lane, t0: st.t, c: "#555" }); say(`${j.line} (Junk drawer)`); }
    else if (e.type === "pickpocket") say(e.amount > 0 ? `A pickpocket grabbed ${money(e.amount)}! Pickpockets always wear something striped: a shirt, a scarf, or just their socks. Tap them to shoo them!${e.guarded ? " Your purse saved some of it." : " A coin purse from the Store helps."}` : "A pickpocket tried, but your money belt kept everything safe!");
    else if (e.type === "shoo") say("You shooed the pickpocket away! 👏");
    else if (e.type === "story") say({ dog: "A dog is following you! Maybe it will dig something up…", birds: "A flock of birds flies over.", ufo: "Whoa! A flying saucer! 🛸", balloon: "A hot-air balloon drifts by.", icecream: "The ice cream truck goes by! 🎶", squirrel: "A squirrel zooms across the sidewalk!", dropper: "A little cat trots ahead… and it's dropping coins! Follow the trail.", crow: "A crow has spotted a shiny coin up ahead. Get there first!" }[e.kind] || "");
    else if (e.type === "story-drop") say(e.kind === "dropper" ? "Clink! A trail of coins!" : e.kind === "ufo" ? "The saucer dropped something shiny! Grab it!" : "The dog dug something up! Look on the sidewalk!");
    else if (e.type === "bills" && e.paid > 0) say(`Night bills paid: ${money(e.paid)}${e.upkeep ? ` (upkeep ${money(e.upkeep)})` : ""}${e.hotel ? ` (hotel ${money(e.hotel)})` : ""}. Day ${me().day} starts!`);
    else if (e.type === "vend-insert") { vendMsg = ((D.VEND_LOCALE[city().cur || "us"] || {}).credit || "CREDIT") + " " + vmoney(e.credit); vendWarn = null; }
    else if (e.type === "vend-warn") { vendWarn = e; Sound.fx({ type: "nudge" }); }
    else if (e.type === "vend-short") vendMsg = `${e.code}: PUT IN ${vmoney(e.need)} MORE`;
    else if (e.type === "vend-bad") vendMsg = `${e.code}: NO SUCH ITEM`;
    else if (e.type === "vend-sold-out") vendMsg = `${e.code}: SOLD OUT`;
    else if (e.type === "vend-broken") { vendMsg = "OUT OF ORDER"; say("This machine is broken. Pull the coin return to get your coins back."); }
    else if (e.type === "vend-drop") { vendMsg = `${e.code}: CLUNK!`; vendDrop = e.code; clearTimeout(vendDropT); vendDropT = setTimeout(() => { vendDrop = ""; version++; sync(); }, 900); say(`Clunk! Your ${D.snackById[e.id].name} fell to the bottom. Tap it to grab it!`); }
    else if (e.type === "vend-refund") { vendMsg = e.amount ? `${vmoney(e.amount)} BACK` : "NO CREDIT"; vendBack = e.coins || []; vendLever = performance.now(); if (e.amount) say(`Clink! ${money(e.amount)} came back${vendBack.length ? ": " + vendBack.map(coinName).join(", ") : ""}.`); }
    else if (e.type === "timekey") say("🗝️ A little gold key! It opens the red phone booth: the time machine.");
    else if (e.type === "booth-locked") say("🔒 The phone booth is locked. Its little gold key is somewhere on the sidewalk.");
    else if (e.type === "key-out") {}
    else if (e.type === "snack" && st.mode === "vending") { LS.set("cw-vend-ob-" + st.pid, LS.get("cw-vend-ob-" + st.pid, 0) + 1); vendMsg = "ENJOY!"; const x = D.snackById[e.id]; if (e.again) { say(`Yum, another ${x.name}! (Same power-up as before.)`); return; } say(`Clunk! ${x.name}: ${x.desc.toLowerCase()}.${e.credit ? ` ${money(e.credit)} credit left.` : ""}`); }
    else if (e.type === "snack") { const x = D.snackById[e.id]; say(`${x.ic} ${x.name}: ${x.desc.toLowerCase()}.`); }
    else if (e.type === "rejected") console.warn("engine said no:", e.reason);
  }
  const me = () => E.me(st), city = () => E.city(st);
  // money the way the place you're in writes it (¥200, £1.07, $24 pesos): used on vending machines
  const vmoney = (usd, cur) => { const M = D.MONEY[cur || city().cur || "us"] || D.MONEY.us, n = Math.round(usd * M.rate / M.step + 1e-6) * M.step; let t = n.toLocaleString("en-US", { minimumFractionDigits: M.dec, maximumFractionDigits: M.dec }); if (M.comma) t = t.replace(".", ","); return M.after ? t + " " + M.sym : M.sym + t; };
  const mascotSvg = (id, px) => { let r = ""; (D.MASCOTS[id] || []).forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== ".") r += `<rect x="${x}" y="${y}" width="1.03" height="1.03" fill="${D.MASCOT_INK[ch]}"/>`; })); return `<svg class="mascot" viewBox="0 0 12 12" width="${px}" height="${px}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`; };
  // what was happening in the world the year a coin was made: that exact year if we know something, else its decade
  const historyOf = (y) => { const H = D.HISTORY; return H.years[y] ? { when: String(y), text: H.years[y] } : H.decades[Math.floor(y / 10) * 10] ? { when: "The " + Math.floor(y / 10) * 10 + "s", text: H.decades[Math.floor(y / 10) * 10] } : null; };
  const historyHtml = (y) => { const h2 = historyOf(y), age = D.NOW - y; return h2 ? `<div class="hist">📜 <b>${h2.when}:</b> ${h2.text}${age > 1 ? ` This coin is ${age} years old.` : ""}</div>` : ""; };
  // a coin's condition in kid words, with the collectors' word beside it
  const gradeName = (g) => (E.GRADES[g == null ? 1 : g] || E.GRADES[1]).name, gradeFull = (g) => { const G = E.GRADES[g == null ? 1 : g] || E.GRADES[1]; return `${G.name} (collectors say “${G.real}”)`; };
  const bagWorth = (p, c) => E.specsOf(p, c.id).reduce((a, sp) => a + E.coinValue(c, sp), 0);
  // a small pop-up for everyday coins: the real design, its year, one fact. It fades on its own; you keep walking
  let toastTimer = null;
  function showCoinToast(ct, e) {
    const el = $("toast"); if (!el) return; const ph = ct.photo && (PHOTOS[ct.photo] || PHOTOS_OTHER[ct.photo]);
    el.innerHTML = `${ph ? `<img src="${ph.src}" alt="">` : `<i class="tcoin">${ct.d}</i>`}<div><b>${e.year} · ${ct.name}</b><span>${gradeName(e.grade)} · ${e.face === "heads" ? "heads" : "tails"} up · ${ct.fact}</span></div>`;
    el.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("on"), 3200);
  }
  let tripAnim = null, hitAnim = null, travelAnim = null;   // short pop-up pictures: a car bump, a flight, a bus ride, the time machine   // a short animation when you ride home: the car or bus pulls up, you hop in, it drives off
  const TRIP_NAME = (by) => ({ walk: "You walked", car: "A car took you", bus: "You rode the bus", subway: "You took the " + (city().subwayName || "subway").toLowerCase() })[by] || "You went";
  // the storyline's people, and what each goal means in plain words
  const STORY_WHO = Object.fromEntries(E.STORY.characters.map((c) => [c.id, c])); STORY_WHO.maker = { id: "maker", name: "Game Maker 🛠️" };
  // ===== feedback (KidKit): now and then the game asks how it's going; you can text the Game Maker any time; answers come back as texts =====
  const askOK = !/[?&]cwdebug\b/.test(location.search) || /[?&]askfb\b/.test(location.search);
  const kit = window.KidKit ? KidKit.start({ game: "coinwalk", version: window.CW_VERSION || "", player: () => (me() || {}).name }) : null;
  const fbExtra = () => { const p = me() || {}; return { day: p.day, chapter: p.story ? (p.story.finished ? "done" : p.story.ch + 1) : null, city: p.city, year: p.year }; };
  function askNight() {
    const p = me(); if (!kit || !askOK || !p || E.isRobot(p) || p.day < 2 || !kit.due("night", 20 * 3600e3)) return;
    setTimeout(() => kit.ask({ q: `How was day ${p.day}?`, faces: true, words: "Anything you'd add or change in the game?", where: "night", extra: fbExtra() }), 700);
  }
  function textMaker() { if (!kit) return; kit.ask({ q: "Text the Game Maker", words: "Ideas, bugs, anything! (They write back here.)", where: "phone", extra: fbExtra() }); }
  function goalText(g) {
    const D2 = D;
    return ({ collect_change: () => `Pick up ${g.count} coins`, litter: () => `Pick up ${g.count} bits of litter`, junk: () => `Find a ${(D2.junkById[g.id] || { name: g.id }).name.toLowerCase()}`, heads: () => `Find ${g.count} coins that land heads up`, tails: () => `Find ${g.count} coins that land tails up`,
      pet: () => `Pet a ${g.kind}`, find_any_rare: () => `Find ${g.count} rare coins`, find_coin: () => `Find a ${D2.byId[g.id].name}`, visit: () => `Fly to ${D2.cityById[g.city].name}`, hop: () => `Hop over ${g.count} dog poos`, hop_in: () => `Hop over ${g.count} dog poos in ${D2.cityById[g.city].name}`, change_in: () => `Pick up ${g.count} coins in ${D2.cityById[g.city].name}`, change_season: () => `Pick up ${g.count} coins on a ${g.season} day`, time_travel: () => `Time travel to the ${g.year}s`,
      adopt: () => `Take a ${g.kind || "pet"} home`, buy: () => `Buy a ${D2.itemById[g.item].name.toLowerCase()}`, sell: () => `Sell ${g.count} coins`, shoo: () => `Shoo ${g.count} pickpockets`, check_slot: () => `Check ${g.count} coin slots`, net_worth: () => `Reach ${money(g.amount)} net worth` }[g.type] || (() => g.type))();
  }
  // ===== the phone: characters text you about your goal now and then; tap the phone in the top bar to read them =====
  const textsKey = () => "cw-texts-" + st.pid;
  let texts = [], textsFor = null, lastNudgeT = 0, lastNudgeHave = -1;
  function loadTexts() { if (textsFor === st.pid) return; textsFor = st.pid; texts = LS.get(textsKey(), []); }
  const unreadTexts = () => { if (!st.pid) return 0; loadTexts(); return texts.filter((x) => !x.read).length; };
  function sendText(who, text) {
    loadTexts(); texts.push({ who, text, at: Date.now(), read: false }); if (texts.length > 40) texts = texts.slice(-40); LS.set(textsKey(), texts);
    Sound.fx({ type: "buzz" }); try { navigator.vibrate && navigator.vibrate([120, 80, 120]); } catch (_) {}
    const el = $("toast"); if (el) { el.innerHTML = `<i class="tphone"></i><div><b>${(STORY_WHO[who] || { name: who }).name}</b><span>${text}</span></div>`; el.classList.add("on", "text"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("on", "text"), 4200); }
  }
  // ===== what's new: the Game Maker texts once per release; the phone's News page lists recent changes and what's coming =====
  const NEWS = D.NEWS || { recent: [], coming: [] }, newsTop = NEWS.recent[0] && NEWS.recent[0].id, newsKey = () => "cw-news-" + st.pid;
  const newsUnseen = () => !!newsTop && st.pid && (LS.get(newsKey(), {}).seen !== newsTop);
  function maybeNewsText() {
    const p = me(); if (!p || !newsTop || st.mode !== "walk") return; const n = LS.get(newsKey(), null);
    if (!n) { if (p.day <= 1) { LS.set(newsKey(), { seen: newsTop, texted: newsTop }); return; } }   // brand-new players don't need "what's new"
    else if (n.texted === newsTop) return;
    LS.set(newsKey(), Object.assign({}, n, { texted: newsTop })); sendText("maker", `New in the game: ${NEWS.recent[0].title}! Open your phone and tap 📰 News.`);
  }
  function newsHtml() {
    return `<h4>What's new</h4>${NEWS.recent.map((r, i) => `<div class="msgb${i === 0 ? " new" : ""}"><b>${i === 0 ? "NEWEST · " : ""}${r.title}</b>${r.items.map((x) => `• ${x}`).join("<br>")}</div>`).join("")}
      <h4>Coming soon</h4><div class="phgoal">${NEWS.coming.map((x) => `<p class="nw">• ${x}</p>`).join("")}</div>`;
  }
  // a nudge when you haven't made progress on your goal for a while
  function maybeNudge() {
    maybeNewsText();
    const p = me(); if (!p || !p.story || p.story.finished || st.mode !== "walk") return;
    const ch = E.arcOf(p).chapters[p.story.ch], gs = E.goalState(p); if (!gs) return;
    if (gs.have !== lastNudgeHave) { lastNudgeHave = gs.have; lastNudgeT = st.t; return; }
    if (st.t - lastNudgeT < 45) return; lastNudgeT = st.t;
    const nudges = { pim: ["Any luck, detective?", "Achoo! Sorry. How is it going?"], gus: ["Psst! Whistle while you work!", "The street's counting on you!"], dot: ["Still need that button, sweet pea!", "Have you looked by the bus stops?"], juniper: ["Captain here! Ready for takeoff?", "The airport is down the street!"] }[ch.giver] || ["Don't forget!"];
    sendText(ch.giver, `${nudges[Math.floor(st.t) % nudges.length]} ${goalText(ch.goal)}${gs.need > 1 ? ` (${gs.have}/${gs.need})` : ""}. ${ch.hint}`);
  }
  // ===== Posts: the kid's own little photo feed. Big moments post themselves; the 📸 button snaps the street. Story friends like and comment =====
  const postsKey = () => "cw-posts-" + st.pid; let posts = [], postsFor = null;
  function loadPosts() { if (postsFor === st.pid) return; postsFor = st.pid; posts = LS.get(postsKey(), []); }
  const FRIEND_SAYS = { pim: ["Achoo! What a find!", "Pop would love this.", "Splendid, detective!"], gus: ["*whistles* Nice one!", "Tidy work, kid!", "Saw that from my broom!"], dot: ["Ooh, sweet pea!", "Love it!! 💕", "So stylish!"], juniper: ["Cleared for takeoff! ✈️", "Cloud joke later. Great post!", "Postcard-worthy!"], nickel: ["Mrrp.", "Purr…", "🐾"] };
  function addPost(kind, text, pic) {
    if (!st.pid) return; loadPosts();
    const friends = Object.keys(FRIEND_SAYS), r = (n) => Math.floor(Math.random() * n), who = friends[r(friends.length)];
    const likes = friends.filter(() => Math.random() < .55); if (!likes.includes(who)) likes.push(who);
    posts.unshift({ kind, text, pic: pic || null, at: Date.now(), place: city().name, flag: city().flag, year: me().year || null, likes, extra: r(40), comment: { who, text: FRIEND_SAYS[who][r(FRIEND_SAYS[who].length)] }, seen: false });
    posts = posts.slice(0, 30); while (JSON.stringify(posts).length > 600000) posts.pop(); LS.set(postsKey(), posts);
  }
  function postFor(e) {
    const p = me(); if (!p) return;
    if (e.type === "found" && (e.isNew || byId[e.id].r >= 3)) { const c = byId[e.id], ph = PHOTOS[c.id] || (c.photo && PHOTOS[c.photo]); addPost("coin", `Found a ${e.year} ${c.name}${e.isNew ? " — first one ever" : ""}! ${gradeName(e.grade)}. Worth about ${money(e.value)}.`, ph ? { img: ph.src } : { coin: c.d || "¢" }); }
    else if (e.type === "flew") addPost("place", `Just got to ${city().name} ${city().flag}!`, { place: city().id });
    else if (e.type === "time-travel") addPost("time", e.year ? `WHOOSH! It's ${e.year} in ${city().name}.` : `Back to today. Phew!`, { year: e.year || D.NOW });
    else if (e.type === "adopted") addPost("pet", `Meet ${e.name} the ${e.kind}! Coming home with me.`, { pet: e.kind });
    else if (e.type === "chapter-done") addPost("story", `Solved: "${e.title}"`, { trophy: true });
    else if (e.type === "story-finished") addPost("story", `I solved the whole story: ${e.title || E.ARCS[0].title}! 👑`, { trophy: true });
    else if (e.type === "folder-done") addPost("story", `Finished my ${e.name} folder! 📚`, { trophy: true });
    else if (e.type === "exhibit") addPost("story", `My ${e.name} folder won a ${(D.RIBBONS.find((r) => r.id === e.ribbon) || {}).name || "ribbon"} at the coin show! 🎪`, { trophy: true });
    else if (e.type === "arc-start") addPost("story", `New adventure: ${e.title}! 📬`, { trophy: true });
  }
  // a small photo of the street right now (the game canvas, shrunk), for a post
  function snapStreet() { try { const c = $("c"), y0 = Math.round(c.height * .3), ch = Math.min(Math.round(c.width * .75), Math.round(c.height * .5)), w = 280, h = Math.round(ch / c.width * w), o = document.createElement("canvas"); o.width = w; o.height = h; const x = o.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(c, 0, y0, c.width, ch, 0, 0, w, h); return o.toDataURL("image/jpeg", .7); } catch (_) { return null; } }
  function picHtml(pc) {
    if (!pc) return "";
    if (pc.snap) return `<img class="pimg" src="${pc.snap}" alt="">`;
    if (pc.img) return `<div class="ppic coin"><img src="${pc.img}" alt=""></div>`;
    if (pc.coin) return `<div class="ppic coin"><i class="tcoin">${pc.coin}</i></div>`;
    if (pc.place) { const C = D.cityById[pc.place] || {}; return `<div class="ppic" style="background:linear-gradient(${(C.sky || ["#8ec5ff", "#fff"]).join(",")})"><span>${C.flag || ""}</span></div>`; }
    if (pc.year) return `<div class="ppic sepia"><span>⏳</span><b>${pc.year}</b></div>`;
    if (pc.pet) return `<div class="ppic"><span>${pc.pet === "cat" ? "🐱" : "🐶"}</span></div>`;
    if (pc.trophy) return `<div class="ppic gold"><span>🏆</span></div>`;
    return "";
  }
  const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "now" : m < 60 ? m + "m" : m < 1440 ? Math.round(m / 60) + "h" : Math.round(m / 1440) + "d"; };
  function postsHtml() {
    loadPosts(); const p = me();
    return `<div class="apphead">📸 Posts <button class="btn cash" id="phsnap">📸 Snap the street</button></div>` + (posts.length ? posts.map((x) => `<div class="post"><div class="pwho"><i class="pav">${p.name[0]}</i><b>${p.name}</b><span>${x.flag || ""} ${x.place || ""}${x.year ? " · " + x.year : ""} · ${ago(x.at)}</span></div>${picHtml(x.pic)}<p>${x.text}</p><div class="plike">❤️ ${(x.likes || []).map((k) => (STORY_WHO[k] || { name: k }).name.split(" ")[0]).join(", ")}${x.extra ? ` and ${x.extra} others` : ""}</div>${x.comment ? `<div class="pcom"><b>${(STORY_WHO[x.comment.who] || { name: x.comment.who }).name.split(" ").slice(0, 2).join(" ")}</b> ${x.comment.text}</div>` : ""}</div>`).join("") : '<p class="note">No posts yet. Find a rare coin, fly somewhere, or tap 📸 to snap the street!</p>');
  }
  function placesHtml() {
    const p = me(), seen = D.CITIES.filter((c) => p.visited[c.id]);
    return `<div class="apphead">🗺️ Places</div><p class="note">${seen.length} of ${D.CITIES.length} places visited.</p><div class="pgrid">${D.CITIES.map((c) => `<div class="pl ${p.visited[c.id] ? "" : "no"} ${p.city === c.id ? "here" : ""}"><span>${p.visited[c.id] ? c.flag : "❔"}</span><b>${p.visited[c.id] ? c.name : "???"}</b>${p.city === c.id ? "<i>YOU ARE HERE</i>" : ""}</div>`).join("")}</div>`;
  }
  // ===== the Album: folders of coins you keep, the way collectors do. Each folder has holes; "Put my coins in" files your best fits =====
  const slotPic = (x) => { const src = x.src === "bag" ? (PHOTOS[x.id] || (byId[x.id] && byId[x.id].photo && PHOTOS[byId[x.id].photo]) || {}).src : coinPhoto({ k: x.k, d: x.d }); return src ? `<img src="${src}" alt="">` : `<i class="vdisc">${x.d || "¢"}</i>`; };
  const ribbonOf = (p, id) => D.RIBBONS.find((r) => r.id === (p.ribbons || {})[id]);
  const nextShow = (p) => (E.isShowDay(p) ? 0 : D.SHOW_EVERY - (p.day % D.SHOW_EVERY));
  function albumHtml() {
    const p = me(), done = D.FOLDERS.filter((f) => E.folderState(p, f.id).done).length, ns = nextShow(p);
    return `<div class="apphead">📚 Album</div><p class="note">Real collectors keep coins in folders: one hole for each kind. ${done} of ${D.FOLDERS.length} folders finished. ${ns ? `Coin show in ${ns} day${ns === 1 ? "" : "s"}` : "🎪 Coin show today at the Coin Shop"}: bring a folder to win a ribbon.</p>` +
      D.FOLDERS.map((f) => { const s2 = E.folderState(p, f.id), rb = ribbonOf(p, f.id); return `<button class="folder ${s2.done ? "done" : ""}" data-app="folder:${f.id}"><i>${f.ic}</i><span><b>${f.name}${rb ? " " + rb.ic : ""}</b><small>${s2.filled} of ${s2.slots}${s2.done ? " · finished!" : ""}</small><u><em style="width:${Math.round(100 * s2.filled / s2.slots)}%"></em></u></span>${s2.can ? `<em class="can">+${s2.can}</em>` : ""}</button>`; }).join("");
  }
  function folderHtml(id) {
    const p = me(), f = D.folderById[id], a = E.albumOf(p, id), s2 = E.folderState(p, id), rb = ribbonOf(p, id), j = E.judge(p, id);
    return `<div class="apphead">${f.ic} ${f.name}</div><p class="note">${f.why}</p>
      <div class="holes">${f.slots.map((sl, i) => { const x = a[i]; return x ? `<div class="hole in g${x.g}">${slotPic(x)}<b>${sl.label}</b><small>${x.y} · ${gradeName(x.g)}</small></div>` : `<div class="hole"><i class="empty"></i><b>${sl.label}</b><small>empty</small></div>`; }).join("")}</div>
      <button class="btn cash" id="phfill" data-fill="${id}" ${s2.can ? "" : "disabled"}>${s2.can ? `Put my coins in (${s2.can})` : s2.done ? "Folder finished!" : "Nothing to add yet"}</button>
      <p class="note">${s2.done ? `Finished: you won ${money(f.prize)}. ` : `Fill every hole to win ${money(f.prize)}. `}A coin in better condition replaces a worse one: collectors call that upgrading.${rb ? ` Best ribbon: ${rb.ic} ${rb.name}.` : ""}${s2.filled ? ` At a coin show today the judges would give it a ${j.ribbon.name.toLowerCase()}.` : ""}</p>`;
  }
  // ===== the phone: a home screen of apps (Messages, Posts, News, Places, Game Maker, Ride) on a wallpaper of where you are =====
  function openPhone(view = "home") {
    const p = me(); if (!p) return; loadTexts(); loadPosts(); if (st.world && st.world.walking) act({ type: "WALK", on: false });
    const el = $("phone"), ch = p.story && !p.story.finished && E.arcOf(p).chapters[p.story.ch], gs = ch && E.goalState(p), d = new Date(), C = city();
    const unread = texts.filter((x) => !x.read).length, newPosts = posts.filter((x) => !x.seen).length;
    const goalW = ch ? `<div class="phgoal" data-app="msgs"><b>GOAL · ${ch.title}</b><p>${goalText(ch.goal)}${gs && gs.need > 1 ? ` <i>${gs.have}/${gs.need}</i>` : ""}</p><span>${ch.hint}</span>${ch.eta ? `<span class="eta">⏱ Usually about ${ch.eta} min</span>` : ""}</div>` : p.story && p.story.finished ? (() => { const nf = D.FOLDERS.find((f) => !E.folderState(p, f.id).done), s3 = nf && E.folderState(p, nf.id); return `<div class="phgoal" data-app="${nf ? "folder:" + nf.id : "album"}"><b>EVERY STORY FINISHED · NOW COLLECT</b><p>${nf ? `${nf.ic} ${nf.name} <i>${s3.filled}/${s3.slots}</i>` : "Every folder finished! 🏆"}</p><span>${nf ? "Fill the folders in your 📚 Album. Bring one to the coin show for a ribbon." : "Take your folders to the coin show."}</span></div>`; })() : "";
    const app = (id, ic, name, col, badge, dis) => `<button class="app" data-app="${id}" ${dis ? "disabled" : ""}><i style="background:${col}">${ic}</i><span>${name}</span>${badge ? `<em>${badge}</em>` : ""}</button>`;
    const ride = st.world && st.world.today.carry;
    let body;
    if (view === "msgs") { body = `<div class="apphead">💬 Messages</div>${goalW}<div class="phmsgs">${texts.length ? texts.slice().reverse().map((x) => `<div class="msgb ${x.read ? "" : "new"}"><b>${(STORY_WHO[x.who] || { name: x.who }).name}</b>${x.text}</div>`).join("") : '<p class="note">No messages yet.</p>'}</div>`; texts.forEach((x) => (x.read = true)); LS.set(textsKey(), texts); }
    else if (view === "posts") { body = postsHtml(); posts.forEach((x) => (x.seen = true)); LS.set(postsKey(), posts); }
    else if (view === "news") { body = `<div class="apphead">📰 News</div>` + newsHtml(); LS.set(newsKey(), Object.assign({}, LS.get(newsKey(), {}), { seen: newsTop })); }
    else if (view === "places") body = placesHtml();
    else if (view === "album") body = albumHtml();
    else if (view.startsWith("folder:")) body = folderHtml(view.slice(7));
    else body = `<div class="wall" style="--s1:${C.sky[0]};--s2:${C.sky[1]}"><div class="wtime">${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}</div><div class="wplace">${C.flag} ${C.name}${p.year ? " · " + p.year : ""}</div></div>${goalW}
      <div class="apps">${app("msgs", "💬", "Messages", "#3aa84a", unread)}${app("album", "📚", "Album", "#8a5a2a", D.FOLDERS.reduce((n, f) => n + E.folderState(p, f.id).can, 0))}${app("posts", "📸", "Posts", "#d0407a", newPosts)}${app("news", "📰", "News", "#2a6fd6", newsUnseen() ? "NEW" : 0)}${app("places", "🗺️", "Places", "#e08a20", 0)}${app("maker", "🛠️", "Game Maker", "#6a5acd", 0)}${app("ride", "🚕", "Ride home", "#c8a010", 0, !ride)}${app("look", "🎨", LS.get("cw-look", "pixel") === "smooth" ? "Look: smooth" : "Look: pixels", "#30a0a0", 0)}</div>${(() => { const ds = E.dailyState(p); return ds ? `<div class="daily ${ds.done ? "done" : ""}"><b>⭐ TODAY</b> ${ds.text} <i>${ds.done ? "done!" : ds.have + "/" + ds.need}</i><small>${ds.done ? "Come back tomorrow for a new one." : "Prize " + money(ds.prize) + (ds.streak ? ` · ${ds.streak} day${ds.streak === 1 ? "" : "s"} in a row` : "")}</small></div>` : ""; })()}`;
    el.innerHTML = `<div class="ph"><div class="phbar"><span>${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}</span><span>${p.name}'s phone</span><span>▮▮▮</span></div>
      <div class="phbody ${view}">${body}</div>
      <div class="phbtns">${view === "home" ? "" : `<button class="btn" id="phhome">${view.startsWith("folder:") ? "◀ Album" : "◀ Home"}</button>`}<button class="btn main" id="phclose">Close</button></div></div>`;
    el.classList.add("on");
    const close = () => el.classList.remove("on");
    $("phclose").onclick = close; if ($("phhome")) $("phhome").onclick = () => openPhone(view.startsWith("folder:") ? "album" : "home");
    if ($("phfill")) $("phfill").onclick = () => { act({ type: "FILL_FOLDER", id: $("phfill").dataset.fill }); openPhone(view); };
    el.querySelectorAll("[data-app]").forEach((b) => (b.onclick = () => { const a = b.dataset.app; if (a === "look") { LS.set("cw-look", LS.get("cw-look", "pixel") === "smooth" ? "pixel" : "smooth"); try { persist(); } catch (_) {} setTimeout(() => location.reload(), 150); } else if (a === "maker") { close(); textMaker(); } else if (a === "ride") { close(); act({ type: "OPEN_TRIP" }); } else openPhone(a); }));
    if ($("phsnap")) $("phsnap").onclick = () => { const snap = snapStreet(); if (snap) { addPost("snap", ["Out on the street!", "Coin hunting today 🪙", `Hello from ${C.name}!`][Math.floor(Math.random() * 3)], { snap }); posts.forEach((x) => (x.seen = true)); LS.set(postsKey(), posts); Sound.fx({ type: "flip" }); openPhone("posts"); } };
    el.onclick = (ev) => { if (ev.target === el) close(); };
  }
  const DOOR_HINT = { booth: "An old red phone booth… it hums like a happy fridge. Tap it!", busstop: "A bus stop. Tap it to ride the bus home and empty your pockets.", subway: "A subway entrance. Tap it to ride home and empty your pockets.", coinshop: "👆 Tap to go in the Coin Shop. Hold to keep walking.", store: "👆 Tap to go in the Store. Hold to keep walking.", airport: "👆 Tap for the airport and buses. Hold to keep walking.", vending: "👆 Tap the vending machine. Hold to keep walking." };
  function weatherLine() { const w = st.world, se = D.SEASONS.find((x) => x.id === w.season), wx = D.WEATHER[w.weather]; return `${se.ic} ${se.name}, ${wx.name.toLowerCase()} ${wx.ic}.${wx.desc ? " " + wx.desc : w.season === "fall" ? " Some coins are hiding under leaf piles." : ""}`; }
  // plain words on the message line: emoji are stripped (flags stay)
  const say = (t) => { $("msg").textContent = String(t).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, "").replace(/\s+([.,!?:])/g, "$1").replace(/\s{2,}/g, " ").trim(); };

  // ================= coin pictures =================
  const METAL = { copper: ["#e7a06a", "#b8683a", "#7a3f1e"], steel: ["#e6e9ec", "#a9b0b6", "#6c737a"], nickel: ["#dcdcd6", "#a5a69f", "#6d6e68"], silver: ["#f4f6f8", "#bfc6cd", "#7d858d"], "silver-clad": ["#e9ecef", "#b2b9bf", "#737a81"], gold: ["#f6d77a", "#d1a531", "#8a6510"] };
  // a drawing when there's no photo: heads shows a face in profile, tails shows the value
  function drawCoin(cv, c, size, face) {
    const dpr = Math.min(3, window.devicePixelRatio || 1); cv.width = size * dpr; cv.height = size * dpr; cv.style.width = cv.style.height = size + "px";
    const g = cv.getContext("2d"); g.scale(dpr, dpr);
    const m = METAL[c.metal], r = size / 2 - 2, cx = size / 2, cy = size / 2;
    const gr = g.createRadialGradient(cx - r * .35, cy - r * .4, r * .1, cx, cy, r); gr.addColorStop(0, m[0]); gr.addColorStop(.7, m[1]); gr.addColorStop(1, m[2]);
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.strokeStyle = m[2]; g.lineWidth = Math.max(1.5, r * .07); g.beginPath(); g.arc(cx, cy, r * .86, 0, 7); g.stroke();
    g.fillStyle = m[2]; g.textAlign = "center"; g.textBaseline = "middle";
    if (face === "heads") { g.globalAlpha = .75; g.beginPath(); g.ellipse(cx + r * .05, cy - r * .12, r * .3, r * .36, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx + r * .3, cy - r * .1); g.lineTo(cx + r * .44, cy + r * .02); g.lineTo(cx + r * .28, cy + r * .06); g.fill(); g.fillRect(cx - r * .14, cy + r * .18, r * .3, r * .22); g.globalAlpha = 1; g.font = `800 ${Math.round(r * .16)}px system-ui, sans-serif`; g.fillText(String(c.years || "").slice(0, 4), cx, cy + r * .6); }
    else g.font = `800 ${Math.round(r * .52)}px system-ui, sans-serif`, g.fillText(c.d, cx, cy);
    return cv;
  }
  // the photo of a side: heads is the front (obverse), tails the back (reverse). null when we only have the other side
  function photoFor(c, face) {
    const a = PHOTOS[c.id], b = PHOTOS_OTHER[c.id]; if (!face) return a || b || null;
    const want = face === "tails" ? "back" : "front"; return a && a.side === want ? a : b && b.side === want ? b : null;
  }
  function coinPic(c, size, face) {
    const ph = photoFor(c, face);
    if (ph) { const im = new Image(); im.src = ph.src; im.alt = `${c.name}, ${face || ph.side === "back" ? "tails" : "heads"} side`; im.width = size; im.height = size; return im; }
    return drawCoin(document.createElement("canvas"), c, size, face);
  }



  // ================= header, guide, my stuff =================
  let filter = "all", infoKey = "";
  function renderInfo() {
    const P = me(); if (!P) return;
    const k = `${st.pid}:${P.rev}:${filter}:${P.city}:${st.mode}:${Sound.on}:${P.story ? P.story.ch : -1}:${P.stats ? JSON.stringify(P.stats) : ""}`; if (k === infoKey) return; infoKey = k;   // only redraw when the player changed
    const w = E.netWorth(P);
    $("who").textContent = `${P.name} · ${city().flag} ${city().name}${P.year ? " · " + P.year : ""}`; $("snd").textContent = Sound.on ? "🔊" : "🔇"; $("rank").textContent = E.rankOf(w);
    $("cash").textContent = money(E.funds(P)); $("worth").textContent = `Bills ${money(E.billsOf(P))} · Coins ${money(E.purseTotal(P))}${P.items.safe ? ` · Safe ${money(P.safe)}` : ""}`;
    const grid = $("grid"); grid.innerHTML = "";
    let list = COINS.slice();
    if (filter === "mine") list = list.filter((c) => P.coins[c.id]);
    if (filter === "have") list = list.filter((c) => P.have[c.id]);
    if (filter === "top") list.sort((a, b) => b.value - a.value);
    if (filter === "world") list = list.filter((c) => c.country !== "USA");
    for (const c of list) {
      const b = document.createElement("button"); b.className = "coin"; b.type = "button";
      b.innerHTML = `${P.coins[c.id] ? `<span class="cnt">×${P.coins[c.id]}</span>` : ""}${P.have[c.id] ? '<span class="have">✓ real</span>' : ""}<i class="pic"></i><span class="nm">${FLAG[c.country] || ""} ${c.name}</span><span class="val">${c.range.split(" (")[0]}</span><span><span class="chip r${c.r}">${RAR[c.r]}</span></span>`;
      b.querySelector(".pic").replaceWith(coinPic(c, 76)); b.onclick = () => act({ type: "OPEN_COIN", id: c.id }); grid.appendChild(b);
    }
    if (!list.length) grid.innerHTML = `<p class="note">${filter === "mine" ? "Go for a walk and find some!" : "Nothing here yet."}</p>`;
    const bag = COINS.filter((c) => P.coins[c.id]), home = E.owned(P, "home").pop();
    $("life").innerHTML = `<div class="backbar"><button class="btn main" data-back>Back to the street</button><button class="btn" data-go="guide">Rare coin guide</button></div><div class="stat"><div>Net worth</div><b style="color:var(--cash)">${money(w)}</b><div class="note" style="margin:4px 0 0">Cash ${money(P.cash)} (${money(P.change || 0)} of it from pocket change) + coins ${money(E.coinWorth(P))} + your stuff</div></div>
      <div class="stat"><div>Home</div><b>${home ? home.ic + " " + home.name : "🏠 Mom and Dad's basement (for now!)"}</b><div class="note" style="margin:4px 0 0">Day ${P.day}${P.best ? ` · Best find ever: ${byId[P.best].name}` : ""} · Visited ${Object.keys(P.visited).length} of ${CITIES.length} places</div></div>
      ${P.story ? `<h3>Story ${(P.story.arc || 0) + 1} of ${E.ARCS.length}: ${E.arcOf(P).title}</h3><div class="story">${E.arcOf(P).chapters.map((c, i) => { const done = P.story.finished || i < P.story.ch, cur = !P.story.finished && i === P.story.ch, gs = cur && E.goalState(P); return i > P.story.ch + 0 && !P.story.finished ? "" : `<div class="sch ${done ? "done" : "cur"}"><b>${done ? "✓" : "→"} ${i + 1}. ${c.title}</b>${cur ? `<span>${goalText(c.goal)}${gs && gs.need > 1 ? ` (${gs.have}/${gs.need})` : ""}. ${c.hint}</span>` : ""}</div>`; }).join("")}${P.story.finished ? `<p class="note">${E.arcOf(P).ending.join(" ")}</p>` : `<p class="note">${E.arcOf(P).chapters.length - P.story.ch - 1} more chapters after this one.</p>`}</div>` : ""}
      <h3>My stuff</h3><div>${ITEMS.filter((i) => P.items[i.id]).map((i) => `<span style="font-size:30px" title="${i.name}">${i.ic}</span>`).join(" ") || '<p class="note">Nothing yet. Sell coins at the Coin Shop, then shop at the Store.</p>'}</div>
      <h3>My coin bag (${bag.reduce((a, c) => a + P.coins[c.id], 0)})</h3><div class="grid" id="baggrid"></div><p class="note">Pocket change (pennies, nickels, dimes, quarters) goes straight into your wallet as cash. Rare coins go in your bag.</p>
      <h3>Coins in your pocket</h3><p class="note">Stores give change in coins. Shops never spend your ⭐ old or silver ones.</p><div class="everyday">${P.purse.slice().sort((a2, b2) => a2.y - b2.y).slice(0, 40).map((c) => `<span>${coinPhoto(c) ? `<img src="${coinPhoto(c)}" alt="" style="width:20px;height:20px;border-radius:50%;vertical-align:middle">` : ""} <b>${coinName(c)}</b>${E.collectible(c) ? " ⭐" : ""}</span>`).join("") || '<p class="note">No coins yet. Pick them up off the sidewalk, or buy something and get change.</p>'}</div>
      <h3>Everyday coins</h3><div class="everyday">${D.CHANGE_TYPES.filter((ct) => (P.changeKinds || {})[ct.id]).map((ct) => `<span><b>${ct.name}</b> ×${P.changeKinds[ct.id].n} · oldest ${P.changeKinds[ct.id].oldest}</span>`).join("") || '<p class="note">Every penny, nickel, dime and quarter you pick up has a year and a design. They show up here.</p>'}</div>
      <p class="note">Heads ${P.flips ? P.flips.heads : 0} · tails ${P.flips ? P.flips.tails : 0} so far.</p>
      <h3>Junk drawer</h3><div>${Object.keys(P.junk || {}).length ? Object.entries(P.junk).map(([id, n]) => `<span class="junk" title="${D.junkById[id].name}">${D.junkById[id].ic}<b>×${n}</b></span>`).join("") : '<p class="note">Bottle caps, buttons and other shiny not-coins end up here.</p>'}</div>
      <h3>Lost to pickpockets, bills and the hospital</h3><p class="note" style="margin-top:0">${money(P.lost || 0)} so far. Look both ways, shoo pickpockets, and buy a coin purse!</p>
      <h3>Players</h3><div class="row"><button class="btn" id="closetbtn">Closet</button><button class="btn" id="switch">Switch player</button></div>`;
    const bg = $("baggrid");
    for (const c of bag) { const b = document.createElement("button"); b.className = "coin"; b.type = "button"; b.innerHTML = `<span class="cnt">×${P.coins[c.id]}</span><i class="pic"></i><span class="nm">${c.name}</span><span class="val">${money(bagWorth(P, c))}</span>`; b.querySelector(".pic").replaceWith(coinPic(c, 76)); b.onclick = () => act({ type: "OPEN_COIN", id: c.id }); bg.appendChild(b); }
    if (!bag.length) bg.innerHTML = '<p class="note">No rare coins yet. Go for a walk!</p>';
    $("switch").onclick = () => { showTab("walk"); act({ type: "SWITCH_PLAYER" }); };
    $("closetbtn").onclick = () => { showTab("walk"); act({ type: "OPEN_CLOSET" }); };
  }
  document.querySelector(".filters").addEventListener("click", (e) => { const b = e.target.closest("[data-f]"); if (!b) return; filter = b.dataset.f; document.querySelectorAll(".filters button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); renderInfo(); });
  $("me").onclick = () => { showTab("walk"); act({ type: "SWITCH_PLAYER" }); };

  // ================= the panels: one per engine mode =================
  const sheet = $("sheet"), box = $("box");
  function sync() {
    renderInfo();
    const m = st.mode, key = m + ":" + version;
    if (m === "walk") { sheet.classList.remove("on"); shown = key; return; }
    sheet.classList.toggle("vendmode", m === "vending");
    if (zoomAnim && zoomAnim.dir === "in" && m === "vending") { const left = ZOOM_MS - (performance.now() - zoomAnim.t0); if (left > 0) { setTimeout(() => { version++; sync(); }, left + 20); return; } }
    if (doorAnim && doorAnim.dir === "in" && SHOPS.includes(m)) { const left = DOOR_MS - (performance.now() - doorAnim.t0); if (left > 0) { setTimeout(() => { version++; sync(); }, left + 20); return; } doorAnim = null; }
    if (shown === key) return; shown = key;
    const P = me(), B = (label, a, cls = "") => `<button class="btn ${cls}" data-a='${JSON.stringify(a)}'>${label}</button>`;
    let h = "";
    if (m === "pick") {
      h = `<h2>Who's playing?</h2><div class="players">${Object.entries(st.players).map(([id, p]) => B(`<b>${p.name}</b> · ${E.rankOf(E.netWorth(p))} · ${money(E.netWorth(p))}`, { type: "SELECT_PLAYER", pid: id })).join("")}</div>
        <div class="row"><input type="text" id="newname" placeholder="New player's name" maxlength="20" autocomplete="off" style="flex:1;min-width:160px"><button class="btn main" id="add">Add</button></div>`;
    } else if (m === "card") {
      const c = byId[st.card.id], face = st.card.face || "heads", ph = photoFor(c, face), found = st.card.found, no = COINS.indexOf(c) + 1, fc = (P.faces || {})[c.id] || { heads: 0, tails: 0 };
      const pips = [2, 3, 4, 5].map((r) => (r <= c.r ? "◆" : "◇")).join("");
      const mine = P.coins[c.id] ? E.specsOf(P, c.id).slice().sort((a, b) => b.g - a.g || a.y - b.y) : [], sp = st.card.y ? { y: st.card.y, g: st.card.g } : mine[0] || null;
      h = `<article class="tcard" data-r="${c.r}">
        ${found ? `<span class="tag">${found === "new" ? "NEW" : "FOUND"}</span>` : ""}
        <header><h2>${sp ? sp.y + " " : ""}${c.name}</h2><span class="val">${money(sp ? E.coinValue(c, sp) : c.value)}</span></header>
        <div class="type">${RAR[c.r]} · ${metalName(c)} · ${c.years}</div>
        <button class="window ${performance.now() - lastFlip < 300 ? "flipin" : ""} ${found && cardBg && cardBg.id === c.id ? "onstreet" : ""}" ${found && cardBg && cardBg.id === c.id ? `style="background-image:url(${cardBg.url})"` : ""} data-a='${JSON.stringify({ type: "FLIP" })}' aria-label="Flip the coin over"><i class="pic"></i><span class="side">${face === "heads" ? "HEADS" : "TAILS"} · tap to flip</span></button>
        <div class="meta">${c.country} · face value ${c.d} · No. ${no}/${COINS.length}</div>
        ${sp ? `<div class="cond g${sp.g}"><b>Minted ${sp.y}</b> · Condition: <b>${gradeFull(sp.g)}</b><span class="gbar">${E.GRADES.map((G, i) => `<i class="${i <= sp.g ? "on" : ""}" title="${G.name}"></i>`).join("")}</span><small>Worn ½ · Nice 1× · Sharp 1.6× · Like new 3× the usual ${money(c.value)}</small></div>` : `<div class="cond"><small>Usual price for a nice one: ${money(c.value)}. Worn ones are worth half, like-new ones 3×.</small></div>`}
        ${sp ? historyHtml(sp.y) : ""}
        ${mine.length > 1 ? `<div class="mine"><h4>Yours (${mine.length})</h4>${mine.slice(0, 8).map((x) => `<span>${x.y} · ${gradeName(x.g)} · ${money(E.coinValue(c, x))}</span>`).join("")}${mine.length > 8 ? `<span>+${mine.length - 8} more</span>` : ""}</div>` : ""}
        <div class="ability"><h4>How to spot it</h4><p>${c.look}</p></div>
        <p class="flavor">${c.fact}</p>
        <div class="ht">${found ? `Landed <b>${st.card.landed || face}</b> up. ` : ""}You've found it <b>${fc.heads}</b>× heads, <b>${fc.tails}</b>× tails.</div>
        <footer><span class="pips">${pips}</span><span>In bag ${P.coins[c.id] || 0}${P.have[c.id] ? " · Have one for real" : ""}</span></footer>
      </article>
      <p class="cred">Real-life value: ${c.range}. ${ph ? `${ph.note ? ph.note + " " : ""}Photo: ${ph.side === "back" ? "tails (back)" : "heads (front)"} of the coin, ${ph.credit}, <a href="${ph.url}" target="_blank" rel="noopener">Wikimedia Commons</a>.` : `Picture: a drawing of the ${face} side (no free photo of it yet).`}${found ? " Keep it, or sell it at the Coin Shop." : ""}</p>
      <div class="row">${B(P.have[c.id] ? "✓ I have this one for real" : "I have this one for real", { type: "TOGGLE_HAVE", id: c.id }, P.have[c.id] ? "yes" : "")}${B(found ? "Keep walking" : "Close", { type: "CLOSE" }, "main")}</div>`;
    } else if (m === "shop") {
      const bag = COINS.filter((c) => P.coins[c.id]);
      h = `<canvas id="interior" class="interior"></canvas><h2>${E.isShowDay(P) ? "🎪 Coin Show today!" : "Coin Shop"}</h2>${E.isShowDay(P) ? `<div class="showbox"><b>Dealers from all over have set up tables, and the judges are here.</b><p>Show a folder from your 📚 Album. The fuller it is and the better its coins, the better the ribbon.</p>${D.FOLDERS.filter((f) => E.folderState(P, f.id).filled).map((f) => { const judged = (st.world.exhibited || {})[f.id], rb = ribbonOf(P, f.id); return `<div class="item"><i style="font-size:26px;font-style:normal">${f.ic}</i><div class="tx"><b>${f.name}</b><span>${E.folderState(P, f.id).filled} of ${f.slots.length} holes filled${rb ? ` · best: ${rb.ic}` : ""}</span></div><button class="btn cash" data-a='${JSON.stringify({ type: "EXHIBIT", id: f.id })}' ${judged ? "disabled" : ""}>${judged ? "Judged" : "Show it"}</button></div>`; }).join("") || '<p class="cred">Your folders are empty. Open your phone → 📚 Album and put some coins in first.</p>'}</div>` : `<p class="cred">🎪 Next coin show: in ${nextShow(P)} day${nextShow(P) === 1 ? "" : "s"}. More coins for sale, and judges for your folders.</p>`}<p class="cred">The shop pays <b>80%</b> of what a coin is worth: it keeps 20% for itself, like a real coin dealer. That's why collectors keep their best coins!</p>
        ${bag.map((c) => `<div class="item"><i class="pic" data-id="${c.id}"></i><div class="tx"><b>${c.name} ×${P.coins[c.id]}</b><span>${(() => { const a = E.specsOf(P, c.id).slice().sort((x, y) => x.g - y.g), w = a[0]; return `Your most worn: ${w.y}, ${gradeName(w.g).toLowerCase()}, worth ${money(E.coinValue(c, w))} · shop pays ${money(E.coinValue(c, w) * E.SHOP_PAYS)}`; })()}</span></div>${B("Sell 1", { type: "SELL", id: c.id }, "cash")}</div>`).join("") || `<p>No rare coins in your bag yet.</p>`}
        <h3 style="margin:14px 0 4px">Rolls from the bank</h3><p class="cred">Collectors buy rolls of coins for exactly what they're worth and search them for old ones. ${Math.max(0, D.ROLLS_A_DAY - (st.world.rolls || 0))} left today.</p>
        <div class="rolls">${D.POCKET[city().cur || "us"].filter((x) => x.v <= .26).map((x) => { const cost = x.v * D.ROLL_SIZE; return `<button class="btn" data-a='${JSON.stringify({ type: "BUY_ROLL", d: x.d })}' ${E.afford(P, cost) && (st.world.rolls || 0) < D.ROLLS_A_DAY ? "" : "disabled"}>${D.ROLL_SIZE} × ${x.d}<small>${vmoney(cost)}</small></button>`; }).join("")}</div>
        <h3 style="margin:14px 0 4px">For sale today</h3><p class="cred">Mr. Pim sells a few coins too, for a bit more than they're worth (that's how a dealer gets paid).</p>
        ${E.shopStock(st).map((it) => { if (it.date) return `<div class="item datecoin">${coinPhoto(it) ? `<img src="${coinPhoto(it)}" alt="" style="width:44px;height:44px">` : `<i class="vdisc">1¢</i>`}<div class="tx"><b>${it.name}</b><span>☎️ A coin from the ${it.era}s: the time machine needs one to go to ${it.era} · price ${money(it.price)}</span></div><button class="btn cash" data-a='${JSON.stringify({ type: "BUY_COIN", id: it.id })}' ${E.afford(P, it.price) ? "" : "disabled"}>Buy</button></div>`; const c = byId[it.id]; return `<div class="item"><i class="pic" data-id="${c.id}"></i><div class="tx"><b>${it.y} ${c.name}</b><span>${gradeName(it.g)} · worth ${money(it.value)} · price ${money(it.price)}</span></div><button class="btn cash" data-a='${JSON.stringify({ type: "BUY_COIN", id: c.id })}' ${E.afford(P, it.price) ? "" : "disabled"}>Buy</button></div>`; }).join("") || '<p class="cred">Sold out today. New coins tomorrow!</p>'}
        <p class="cred">Your pocket change (${money(P.change || 0)}) is already cash in your wallet: <b>${money(P.cash)}</b>.</p>
        <div class="row" style="margin-top:12px">${bag.length ? B("Sell all except my best", { type: "SELL_ALL_BUT_BEST" }) : ""}${B("Leave shop", { type: "LEAVE" }, "main")}</div>`;
    } else if (m === "store") {
      const list = ITEMS.filter((i) => i.kind === st.storeTab || (st.storeTab === "home" && i.kind === "safe"));
      const NAME = { style: "Clothes shop", purse: "Bag shop", ride: "Bikes & cars", home: "Homes for sale" }, ELSE = { style: "bags, rides and homes", purse: "clothes, rides and homes", ride: "clothes, bags and homes", home: "clothes, bags and rides" };
      h = `<canvas id="interior" class="interior"></canvas><h2>${NAME[st.storeTab]}</h2><p class="cred">Money: <b style="color:var(--cash)">${money(E.funds(P))}</b>${P.safe ? ` (${money(P.cash)} in your wallet, ${money(P.safe)} in your safe)` : ""}. Other stores down the street sell ${ELSE[st.storeTab]}.</p>
        <div class="shelves">${list.map((i) => `<div class="shelfitem">${art(i.id, 76)}<div class="tag">${money(i.price)}</div><b>${i.name}</b><span>${i.speed ? `${i.speed}× faster. ` : ""}${i.desc || ""}${i.kind === "ride" || i.kind === "home" ? ` Upkeep ${money(i.price * E.UPKEEP)}/night.` : ""}</span>${P.items[i.id] ? '<span class="chip r2">Yours ✓</span>' : `<button class="btn cash" data-a='${JSON.stringify({ type: "BUY", id: i.id })}' ${E.afford(P, i.price) ? "" : "disabled"}>Buy</button>`}</div>`).join("")}</div>
        ${(() => { const T = st.world.today, n = T.returnables || 0; return `<div class="bottlem ${n ? "" : "idle"}"><i>♻️</i><div><b>Bottle machine</b><span>${n ? `${n} can${n === 1 ? "" : "s"} and bottles in your pockets: ${money(T.recycle || 0)} back in coins.` : "Pick up cans and bottles on the street. This machine pays coins for them."}</span></div><button class="btn cash" data-a='${JSON.stringify({ type: "RETURN_BOTTLES" })}' ${n ? "" : "disabled"}>Return</button></div>`; })()}
        ${st.storeTab === "ride" || st.storeTab === "home" ? `<p class="cred">Homes and rides cost ${E.UPKEEP * 100}% of their price every night to keep up.</p>` : ""}
        <div class="row" style="margin-top:12px">${B("Leave store", { type: "LEAVE" }, "main")}</div>`;
    } else if (m === "airport") {
      const CODE = { home: "HOM", nyc: "JFK", toronto: "YYZ", mexico: "MEX", london: "LHR", paris: "CDG", tokyo: "HND", sydney: "SYD", beach: "BCH", park: "PRK", fair: "FAI" }, from = CODE[P.city];
      const ticket = (c, kind) => { const n = 100 + (c.id.charCodeAt(0) * 7 + c.id.length * 13) % 800, a = { type: "FLY", city: c.id }, ok = E.afford(P, c.ticket);
        return `<div class="ticket ${kind}"><div class="tmain"><div class="thead">${kind === "bus" ? "BUS TICKET" : "BOARDING PASS"} <span>${kind === "bus" ? "Route " + (n % 40) : "Flight CW " + n}</span></div>
          <div class="route"><div><small>FROM</small><b>${from}</b></div><div class="arrow">→</div><div><small>TO</small><b>${CODE[c.id]}</b></div></div>
          <div class="tinfo">${c.name}${c.place ? "" : " " + c.flag} · ${kind === "bus" && c.junk ? c.junk.map((j) => D.junkById[j].name).slice(0, 2).join(", ") : c.coins.length ? c.coins.map((id) => byId[id].name).slice(0, 2).join(", ") : c.id === "home" ? "your home" : "US coins"}</div></div>
          <div class="tstub"><div class="barcode"></div><button class="btn cash" data-a='${JSON.stringify(a)}' ${ok ? "" : "disabled"}>${c.ticket ? money(c.ticket) : "Free"}</button></div></div>`; };
      const station = !!city().quiet, hub = D.cityById[E.HUB];   // the home town only has a bus station: fly from the big city
      h = `<canvas id="interior" class="interior"></canvas><h2>${station ? "Bus station" : "Airport and bus station"}</h2><p class="cred">Money: <b style="color:var(--cash)">${money(E.funds(P))}</b>. Every city has its own rare coins to find.${station ? ` No airport in ${city().name}, but the bus goes anywhere on this land.` : ""}</p>
        <h3 style="margin:10px 0 4px">Bus: anywhere on this land (${city().land})</h3>${CITIES.filter((c) => c.id !== P.city && E.byBus(P, c)).map((c) => ticket(c, "bus")).join("")}
        ${station ? `<p class="cred">🌊 Places across the ocean need a plane. Take the bus to ${hub.name} and fly from there.</p>` : `<h3 style="margin:14px 0 4px">Fly: across the ocean</h3>${CITIES.filter((c) => c.id !== P.city && !E.byBus(P, c)).map((c) => ticket(c, "fly")).join("")}`}
        ${P.year ? `<p class="cred">You are in <b>${P.year}</b>. To get back to today, find a red phone booth on the street.</p>` : ""}
        <div class="row" style="margin-top:12px">${B("Stay here", { type: "LEAVE" }, "main")}</div>`;
    } else if (m === "booth") {
      h = `<div class="booth"><div class="bsign">TIME MACHINE</div><div class="bphone">☎️</div></div><h2>The time machine</h2><p class="cred">Money: <b style="color:var(--cash)">${money(E.funds(P))}</b>. Your gold key opens the booth any time.</p>
        <h3 style="margin:4px 0 2px">Pick a coin, go to its year</h3><p class="cred"><b>The booth runs on coins.</b> It takes you to the exact year stamped on the coin you put in: a 1957 penny takes you to 1957. The booth keeps the coin (coming home is free and takes none). Old coins are everywhere in the past, but coins from after that year don't exist yet. Each night in the past costs 10% of the ticket. Coming back is free.${P.year ? ` <b>You are in ${P.year}.</b>` : ""}</p>
        ${P.year ? `<div class="ticket time"><div class="tmain"><div class="thead">TIME TICKET <span>Return</span></div><div class="route"><div><small>FROM</small><b>${P.year}</b></div><div class="arrow">→</div><div><small>TO</small><b>${D.NOW}</b></div></div><div class="tinfo">Back to today</div></div><div class="tstub"><div class="barcode"></div>${B("Free", { type: "TIME_TRAVEL", year: null }, "cash")}</div></div>` : ""}
        ${(() => { const ys = E.travelYears(P), decs = [...new Set(ys.map((t) => Math.floor(t.y / 10) * 10))], ch = P.story && !P.story.finished ? E.arcOf(P).chapters[P.story.ch] : null, want = ch && ch.goal.type === "time_travel" && !E.sameDecade(P.year, ch.goal.year) ? ch.goal.year : null;
          const pic = (x) => { const src = x.src === "bag" ? (PHOTOS[x.id] || (byId[x.id] && byId[x.id].photo && PHOTOS[byId[x.id].photo]) || {}).src : coinPhoto({ k: x.k, d: x.d }); return src ? `<img src="${src}" alt="">` : `<i class="vdisc">${x.d || "¢"}</i>`; };
          return (want && !decs.includes(want) ? `<div class="showbox"><b>Your story needs the ${want}s.</b><p>You have no coin from the ${want}s. Look in coin rolls and old change, or buy one at the Coin Shop.</p></div>` : "") +
            (ys.length ? decs.map((d) => `<h3 class="dech">The ${d}s${want === d ? " ⭐ your story" : ""}</h3><div class="years">${ys.filter((t) => Math.floor(t.y / 10) * 10 === d).slice(0, 6).map((t) => `<button class="yearbtn" data-a='${JSON.stringify({ type: "TIME_TRAVEL", year: t.y })}' ${E.afford(P, t.price) ? "" : "disabled"} aria-label="Go to ${t.y} with your ${t.coin.name}">${pic(t.coin)}<b>${t.y}</b><small>${t.coin.name}</small><em>${money(t.price)}</em></button>`).join("")}</div>`).join("") : `<p class="cred"><b>You have no old coins on you.</b> Every coin with an older year is a ticket to that year.</p>`); })()}
        <div class="row" style="margin-top:12px">${B("Step out", { type: "LEAVE" }, "main")}</div>`;
    } else if (m === "talk") {
      const t2 = st.talk, who = STORY_WHO[t2.who] || { name: t2.who }, n = (E.ARCS.find((A) => A.chapters.some((c) => c.title === t2.title)) || E.arcOf(me())).chapters.findIndex((c) => c.title === t2.title), cN = n >= 0 && (E.ARCS.find((A) => A.chapters.some((c) => c.title === t2.title)) || E.arcOf(me())).chapters[n];
      h = `<div class="talk big"><canvas id="portrait" class="portrait"></canvas><div class="tbody"><div class="tname">${who.name}</div><div class="tchap">${t2.kind === "ending" ? "The end" : `Chapter ${n + 1}: ${t2.title}`}</div>
        <p class="tline">${t2.lines[t2.i]}</p><div class="tdots">${t2.lines.map((_, i) => `<i class="${i <= t2.i ? "on" : ""}"></i>`).join("")}</div></div></div>
        ${t2.kind === "intro" && t2.i === t2.lines.length - 1 ? `<p class="cred"><b>Your goal:</b> ${cN ? goalText(cN.goal) + ". " + cN.hint : ""}</p>` : ""}
        <div class="row talkrow">${B(t2.i < t2.lines.length - 1 ? "Next ▸" : t2.kind === "intro" ? "Let's go!" : "OK", { type: "NEXT" }, "main")}<span class="tap">or tap anywhere</span></div>`;
    } else if (m === "trip") {
      const opts = E.tripOptions(st), T = st.world.today;
      const label = (o) => o.by === "walk" ? (P.city === "home" ? "Walk home and back" : "Walk to your hotel and back") : o.by === "car" ? (o.own ? `Drive your ${E.bestRide(P).name.toLowerCase()}` : o.past ? "Call a horse carriage" : "Call a car") : o.by === "bus" ? "Ride the bus" : `Take the ${(o.name || "subway")}`;
      const rides = E.rideOptions(st), stopK = rides.length ? E.tripOptions(st).find((o) => o.by === "bus" || o.by === "subway") : null, RNAME = { coinshop: "the Coin Shop", store: "the store", airport: city().quiet ? "the bus station" : "the airport" };
      const ridesHtml = rides.length ? `<h3 style="margin:4px 0">Ride along the street</h3><p class="cred">Hop on and get off right at the door. Faster than walking, and no streets to cross.</p>${rides.map((r) => `<div class="item"><div class="tx"><b>To ${RNAME[r.to]}</b><span>${r.blocks} ${r.blocks === 1 ? "block" : "blocks"} ahead · ${r.secs} seconds · ${money(r.price)}</span></div><button class="btn cash" data-a='${JSON.stringify({ type: "RIDE", to: r.to })}' ${E.afford(P, r.price) ? "" : "disabled"}>Ride</button></div>`).join("")}<h3 style="margin:12px 0 4px">Or go home and empty your pockets</h3>` : "";
      h = `<canvas id="placecv" class="interior"></canvas><h2>${rides.length ? (stopK && stopK.by === "subway" ? "Subway" : "Bus stop") : "Empty your pockets"}</h2>${ridesHtml}<p class="cred">You're carrying <b>${Math.round(T.carry)} g</b> of ${E.capacity(P)} g${T.trash ? `, including ${T.trash} pieces of litter` : ""}. Go ${P.city === "home" ? "home" : "to your hotel"} to empty out${T.recycle ? ` (cans and bottles pay ${money(T.recycle)})` : ""}${P.items.safe && P.cash > 0 ? `, and put your ${money(P.cash)} cash in your safe` : ""}, then come right back.</p>
        ${opts.map((o) => `<div class="item"><div class="tx"><b>${label(o)}</b><span>${o.secs} seconds of daylight · ${o.price ? money(o.price) : "free"}</span></div><button class="btn ${o.price ? "cash" : "main"}" data-a='${JSON.stringify({ type: "GO_HOME", by: o.by })}' ${E.afford(P, o.price) ? "" : "disabled"}>Go</button></div>`).join("")}
        ${opts.some((o) => o.by === "bus" || o.by === "subway") ? "" : '<p class="cred">Buses and subways leave from stops along the street.</p>'}
        <div class="row" style="margin-top:12px">${B("Not now", { type: "LEAVE" })}</div>`;
    } else if (m === "vending") {
      // a vending machine that belongs where it stands: local words and money, the city's own brand and mascot, all on one screen.
      // Three steps, numbered on the machine: ① put coins in ② pick (tap the snack; most countries also have a keypad) ③ grab it from the flap.
      // Japan's machines have a lamp under every drink that lights when you've put in enough, cold drinks on blue and hot on red.
      const mid = st.world.machine, mach = st.world.machines.find((x) => x.mid === mid), res = slotResult[mid], credit = mach.credit || 0;
      E.stockMachine(st, mach); const cur = city().cur || "us", LOC = D.VEND_LOCALE[cur] || D.VEND_LOCALE.us, direct = !!LOC.direct;
      const BR = D.VEND_BRANDS.find((b) => b.id === LOC.brands[mach.style % LOC.brands.length]) || D.VEND_BRANDS[0], title = LOC.titles[mach.mid % LOC.titles.length];
      const purse = P.purse.map((c, idx) => ({ c, idx })).filter((x) => E.vendTakes(x.c)).sort((a2, b2) => (E.collectible(a2.c) - E.collectible(b2.c)) || (b2.c.v - a2.c.v) || (b2.c.y - a2.c.y));
      const seen = new Set(), shown = purse.filter((x) => { const key = x.c.k + x.c.y + x.c.v; if (seen.has(key)) return false; seen.add(key); return true; }).slice(0, 12);
      const coinBtn = (x) => `<button class="vcoin ${E.collectible(x.c) ? "old" : ""}" data-a='${JSON.stringify({ type: "VEND_INSERT", idx: x.idx })}' aria-label="Put in a ${coinName(x.c)}">${coinPhoto(x.c) ? `<img src="${coinPhoto(x.c)}" alt="">` : `<i class="vdisc">${x.c.d}</i>`}<span>${x.c.d} <small>${x.c.y}</small>${E.collectible(x.c) ? " ⭐" : ""}</span></button>`;
      const tray = mach.tray || [], letters = "ABC".slice(0, mach.rows), nums = [1, 2, 3, 4].slice(0, mach.cols), keys = [...letters, ...nums];
      const nm = (x) => LOC.names[x.id] || [x.name], price = (x) => E.snackPrice(st, x), enough = (x) => E.vendUnits(st, credit) >= E.vendUnits(st, price(x));
      const temp = (x) => ((LOC.hotIds || []).includes(x.id) ? "hot" : (LOC.coldIds || []).includes(x.id) ? "cold" : "");
      const stock = direct ? mach.stock.slice().sort((a2, b2) => ["cold", "", "hot"].indexOf(temp(D.snackById[a2.id])) - ["cold", "", "hot"].indexOf(temp(D.snackById[b2.id]))) : mach.stock;   // Japan groups cold drinks, then snacks, then hot drinks
      const step = tray.length ? 3 : credit ? 2 : 1;
      const slotHtml = (z) => { const x = D.snackById[z.id], [n1, n2] = nm(x), tp = temp(x), can = z.n && enough(x) && !mach.broken;
        return `<div class="vslot ${z.n ? "" : "out"} ${can ? "can" : ""} ${vendDrop === z.code ? "drop" : ""} ${direct ? tp || "plain" : ""}" role="button" tabindex="0" data-a='${JSON.stringify({ type: "VEND_CODE", code: z.code })}' aria-label="${n1}: ${x.short}. ${vmoney(price(x))}">
          <div class="vrow">${direct || z.n ? art(x.id, 26) : `<span class="vempty">${LOC.sold}</span>`}<i class="vbadge">${mascotSvg(BR.mascot, 12)}</i></div><b>${n1}</b><small class="vdoes">${x.short}</small>${n2 ? `<small class="vloc">${n2}</small>` : ""}${direct
          ? `${tp ? `<i class="vtemp">${tp === "hot" ? LOC.hot : LOC.cold}</i>` : ""}<span class="vptag">${vmoney(price(x))}</span><span class="vbuy ${!z.n ? "sold" : can ? "lit" : ""}">${z.n ? (can ? "●" : "○") : LOC.sold}</span>`
          : `<span class="vtag"><i class="vcode">${z.code}</i><span class="vprice">${vmoney(price(x))}</span></span><i class="spiral"></i>`}</div>`; };
      const lever = performance.now() - vendLever < 700;
      // first two snacks ever: a coach line says what to do right now, and the thing to tap gets a bright frame
      const coach = LS.get("cw-vend-ob-" + st.pid, 0) < 2 && !E.isRobot(P), anyCan = stock.some((z) => z.n && enough(D.snackById[z.id]));
      const coachText = mach.broken ? "This machine is broken. Try the next one down the street!" : !purse.length && !credit && !tray.length ? `You need ${cur === "us" ? "coins" : "coins from this country"}. Buy something at a store: your change comes back in coins.` : step === 3 ? "<b>Step 3.</b> Your snack fell down! Tap it to grab it. 👇" : anyCan ? `<b>Step 2.</b> ${direct ? "A lamp lit up!" : "A snack turned green!"} Tap it. 👆` : credit ? "Keep going: tap more coins until a snack turns green. 👇" : "<b>Step 1.</b> Tap a coin at the bottom to put it in the machine. 👇";
      h = `${coach ? `<div class="vcoach">${coachText}</div>` : ""}<div class="vmachine ${direct ? "vdirect" : ""} ${coach ? "coach" : ""} ${anyCan ? "ready" : ""} step${step}" style="--body:${BR.body};--trim:${BR.trim}">
        <div class="vtop"><span class="vbrand">${mascotSvg(BR.mascot, 24)}<b>${direct && BR.jp ? BR.jp + " " : ""}${BR.name}</b></span><span class="vkind">${title}</span></div>
        <div class="vglasswrap"><i class="vstep s2">2</i><div class="vglass" style="grid-template-columns:repeat(${mach.cols},1fr)">${stock.map(slotHtml).join("")}${mach.broken ? '<div class="vbroke">OUT OF<br>ORDER</div>' : ""}</div></div>
        <div class="vpanel">
          <div class="vled"><div>${mach.broken && !vendMsg ? "OUT OF ORDER" : vendMsg || (credit ? LOC.credit + " " + vmoney(credit) : LOC.coins)}</div><div class="vtyped">${direct ? (credit ? "tap a lit drink" : LOC.coinsEn || "") : vendCode ? vendCode + "_" : credit ? "tap a snack, or press A1" : LOC.coinsEn || "put coins in first"}</div></div>
          <button class="vreturn ${lever ? "pulled" : ""}" data-a='${JSON.stringify({ type: "VEND_REFUND" })}' ${credit ? "" : "disabled"} aria-label="Pull the coin return lever"><i class="lever"></i><span>${LOC.ret}${LOC.retEn ? `<small>${LOC.retEn}</small>` : ""}</span></button>
          ${direct ? "" : `<div class="vkeys" style="grid-template-columns:repeat(${keys.length + 1},1fr)">${keys.map((k2) => `<button class="vkey" data-key="${k2}">${k2}</button>`).join("")}<button class="vkey clr" data-key="CLR">CLR</button></div>`}
        </div>
        ${vendBack.length ? `<div class="vback">${vendBack.slice(0, 8).map((c) => `<span>${coinPhoto(c) ? `<img src="${coinPhoto(c)}" alt="">` : ""}${c.y}</span>`).join("")}</div>` : ""}
        <div class="vbottom2">
          <div class="vposter">${mascotSvg(BR.mascot, 36)}<span>${BR.says}</span></div>
          <div class="vflapwrap"><i class="vstep s3">3</i>${tray.length ? `<button class="vflap full" data-a='${JSON.stringify({ type: "GRAB_SNACK" })}' aria-label="Grab your ${nm(D.snackById[tray[0]])[0]}">${art(tray[0], 36)}<span>Tap to grab your ${nm(D.snackById[tray[0]])[0]}!</span></button>` : `<div class="vflap"><span>${LOC.push}${LOC.pushEn ? `<small>${LOC.pushEn}</small>` : ""}</span></div>`}</div>
          <div class="vcup ${mach.checked ? "checked" : ""}"><b>Forgotten change?</b>${mach.checked ? `<p>${!res ? "Just a gum wrapper." : res.change ? `You found <b>${res.change}</b>!` : `<b>A ${byId[res.coin].name}!</b>`}</p>` : `<button class="btn" data-a='${JSON.stringify({ type: "CHECK_SLOT" })}'>Look inside</button>`}</div>
        </div>
        ${vendWarn ? `<div class="vwarn"><b>⭐ Wait! That's a ${coinName(vendWarn.coin)}.</b><p>Old and silver coins are worth more than ${vendWarn.coin.d} to collectors. Spend it anyway?</p><div class="row">${B("Keep it", { type: "NOOP_KEEP" }, "main")}<button class="btn" data-a='${JSON.stringify({ type: "VEND_INSERT", idx: vendWarn.idx, ok: true })}'>Use it</button></div></div>` : ""}
      </div>
      <div class="vhand step${step} ${coach && step < 3 && !anyCan ? "coachhere" : ""}"><div class="vhandtop"><i class="vstep s1">1</i><b>Your coins</b><span>tap a coin to put it in</span>${B("Back", { type: "LEAVE" }, "main")}</div>${purse.length ? `<div class="vcoins">${shown.map(coinBtn).join("")}</div>` : `<p class="vnote">No ${cur === "us" ? "" : "local "}coins in your pocket. Buy something at a store and the change comes back in coins.</p>`}</div>`;
    } else if (m === "night") {
      const home = E.owned(P, "home").pop(), today = st.world.today, bills = E.nightBills(P), followers = (st.world.animals || []).filter((a) => a.follow && !a.adopted);
      h = `<h2>Time to go home</h2><canvas id="homecv" style="width:100%;height:170px;border-radius:14px"></canvas>
        <p>${P.city === "home" ? `You go home to ${home ? `your <b>${home.name.toLowerCase()}</b>` : "<b>Mom and Dad's basement</b>"}. ${home ? `Tomorrow you wake up rested: <b>+${home.rest} seconds</b> of walking.` : "Save up for a place of your own (home stores are in the big city) to wake up rested and walk longer each day."}` : `You sleep in a hotel in <b>${city().name}</b> ${city().flag}. Hotels don't give the rested bonus your own home does. Fly home from the airport any time (free).`}${P.items.safe ? " Your cash goes in your safe overnight." : ""}</p>
        ${followers.length ? `<h3>Friends who followed you today</h3>${followers.map((a) => `<div class="item"><div class="tx"><b>A ${a.kind}</b><span>Take it home: food costs ${money(D.PET_FOOD[a.kind])} a night. It will walk with you every day.</span></div><button class="btn cash" data-a='${JSON.stringify({ type: "ADOPT", aid: a.aid })}' ${P.pets.length >= E.MAX_ADOPT ? "disabled" : ""}>Take home</button></div>`).join("")}` : ""}
        ${P.pets.length ? `<h3>Your pets</h3>${P.pets.map((q, i) => `<div class="item"><div class="tx"><b>${q.name} the ${q.kind}</b><span>Food ${money(D.PET_FOOD[q.kind])} a night</span></div><button class="btn" data-a='${JSON.stringify({ type: "REHOME", i })}'>Find a new home</button></div>`).join("")}` : ""}
        <dl><dt>Today</dt><dd>${today.coins} ${today.coins === 1 ? "find" : "finds"} · ${money(today.cash)} cash earned</dd>${bills.total ? `<dt>Tonight's bills</dt><dd>${[bills.upkeep ? `Upkeep ${money(bills.upkeep)}` : "", bills.hotel ? `Hotel ${money(bills.hotel)}` : "", bills.food ? `Pet food ${money(bills.food)}` : ""].filter(Boolean).join(" · ")}</dd>` : ""}<dt>Net worth</dt><dd><span class="big">${money(E.netWorth(P))}</span> · ${E.rankOf(E.netWorth(P))}</dd></dl>
        <div class="row">${B(`Sleep. Start day ${P.day + 1}`, { type: "SLEEP" }, "main")}${B("Closet", { type: "OPEN_CLOSET" })}</div>`;
    } else if (m === "hospital") {
      h = `<h2>Ouch!</h2><p>A car was coming down the side street and bumped you. You're OK, but you had to go to the hospital.</p>
        <dl><dt>Hospital bill</dt><dd><span class="big" style="color:var(--bad)">${money(st.world.bill ? st.world.bill.amount : 0)}</span></dd></dl>
        <p class="cred">Next time: watch the side street. When a car is coming or the light is red, stop and wait at the curb. Money in your safe is never touched.</p>
        <div class="row">${B("Go home and rest", { type: "OK" }, "main")}</div>`;
    } else if (m === "closet") {
      const w = P.wear, has = (id) => P.items[id], sw = (slot, cols) => cols.map((c, i) => `<button class="swatch" style="background:${c}" aria-pressed="${w[slot] === i}" data-a='${JSON.stringify({ type: "WEAR", slot, value: i })}' aria-label="${slot} colour ${i + 1}"></button>`).join("");
      const hats = ["auto", "none", "cap", "tophat", "crown"].filter((h2) => h2 === "auto" || h2 === "none" || has(h2));
      h = `<h2>Closet</h2><canvas id="closetcv" style="width:100%;height:150px;border-radius:14px"></canvas>
        <h3>Shirt</h3><div class="row">${sw("shirt", D.WARDROBE.shirt)}</div>
        <h3>Pants</h3><div class="row">${sw("pants", D.WARDROBE.pants)}</div>
        <h3>Hat</h3><div class="row">${hats.map((h2) => `<button class="btn ${w.hat === h2 ? "yes" : ""}" data-a='${JSON.stringify({ type: "WEAR", slot: "hat", value: h2 })}'>${{ auto: "Best one", none: "No hat", cap: "Cap", tophat: "Top hat", crown: "Crown" }[h2]}</button>`).join("")}</div>
        ${["shades", "chain", "suit"].filter(has).length ? `<h3>Extras</h3><div class="row">${["shades", "chain", "suit"].filter(has).map((x) => `<button class="btn ${w[x] !== false ? "yes" : ""}" data-a='${JSON.stringify({ type: "WEAR", slot: x, value: w[x] === false })}'>${{ shades: "Sunglasses", chain: "Gold chain", suit: "Suit" }[x]}: ${w[x] !== false ? "on" : "off"}</button>`).join("")}</div>` : '<p class="cred">Buy sunglasses, a chain or a suit at the Store to wear them here.</p>'}
        <div class="row" style="margin-top:14px">${B("Done", { type: "LEAVE" }, "main")}</div>`;
    }
    box.innerHTML = h; box.scrollTop = 0; sheet.classList.add("on"); requestAnimationFrame(() => { box.scrollTop = 0; });
    box.querySelectorAll("[data-a]").forEach((b) => { b.id = b.id || (JSON.parse(b.dataset.a).type === "CLOSE" || JSON.parse(b.dataset.a).type === "LEAVE" ? "ok" : ""); b.onclick = () => act(JSON.parse(b.dataset.a)); });
    // tap anywhere on the talk panel for the next line, but not with the same tap that opened it (that used to skip a line)
    if (m === "talk") { const shownAt = performance.now(); box.onclick = (ev2) => { if (performance.now() - shownAt < 350 || ev2.target.closest("[data-a]")) return; act({ type: "NEXT" }); }; } else box.onclick = null;
    sheet.classList.toggle("talkmode", m === "talk");
    // a tall machine (3 shelves) shrinks a little so the whole thing — glass, buttons, flap, your coins — is on screen at once
    box.style.zoom = ""; if (m === "vending") { const room = sheet.clientHeight - 8, tall = box.scrollHeight; if (tall > room && room > 200) box.style.zoom = String(Math.max(.78, room / tall)); }
    box.querySelectorAll("[data-key]").forEach((b) => { b.onclick = () => { Sound.fx({ type: "key" }); const k2 = b.dataset.key; if (k2 === "CLR") { vendCode = ""; vendMsg = ""; } else if (/[ABC]/.test(k2)) { vendCode = k2; vendMsg = ""; } else if (vendCode) { const code = vendCode + k2; vendCode = ""; act({ type: "VEND_CODE", code }); return; } else vendMsg = "PICK A LETTER FIRST"; version++; sync(); }; });
    box.querySelectorAll(".pic[data-id]").forEach((el) => el.replaceWith(coinPic(byId[el.dataset.id], 44)));
    ART.paint(box); if (m === "talk") drawPortrait(st.talk.who); if (m === "trip") drawPlace("placecv", false); if (SHOPS.includes(m)) drawInterior(m === "shop" ? "coinshop" : m);
    if (m === "card") box.querySelector(".pic").replaceWith(coinPic(byId[st.card.id], 140, st.card.face || "heads"));
    if (m === "pick") $("add").onclick = () => act({ type: "ADD_PLAYER", name: $("newname").value });
    if (m === "night") drawNight();
    if (m === "closet") drawCloset();
  }

  // ================= the street (drawing only) =================
  const cv = $("c"), stage = $("stage"); let g = cv.getContext("2d");
  // ===== the 16-bit look: the street is drawn onto a small canvas (1 game pixel = PIX screen points) and blown up with hard pixel edges.
  // Text is the exception: it's collected while drawing and written afterwards at full sharpness in a pixel font, so labels stay readable.
  const SMOOTH = /[?&]smooth\b/.test(location.search) || LS.get("cw-look", "pixel") === "smooth";   // the "Smooth" look (phone → Look): no big pixels, no fixed palette
  const PIX = SMOOTH ? 1 : 2, FONT = "Nunito, ui-rounded, system-ui";   // words on the street are written sharp, in the same clear font as the rest of the game
  // The handheld-console look: after a picture is drawn small, every pixel snaps to the nearest colour of one fixed palette.
  // That removes the soft in-between colours a browser paints along every edge (they read as fuzz, not as pixel art) and turns
  // gradients into flat bands. The palette is DawnBringer's 32 colours plus 20 more for skies, grass, pavements, houses and skin (53 in all).
  const PALETTE = "000000 222034 45283c 663931 8f563b df7126 d9a066 eec39a fbf236 99e550 6abe30 37946e 4b692f 524b24 323c39 3f3f74 306082 5b6ee1 639bff 5fcde4 cbdbfc ffffff 9badb7 847e87 696a6a 595652 76428a ac3232 d95763 d77bba 8f974a 8a6f30 f4b4c8 fff1a8 b6e3a0 c8b48a d8d8d8 24523b ff9a6a e8eef2 8ec5ff a8d0f4 d8efff b9a4e0 7a8a7a 6fbf5a 5a9a4a ffd08a ff8a5a c4c4c6 b9b2a6 c99272 d8b0d8".split(" ").map((h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]);
  const RETRO = !SMOOTH, LUT = new Uint8Array(32768);
  if (RETRO) for (let r = 0; r < 32; r++) for (let gg = 0; gg < 32; gg++) for (let b = 0; b < 32; b++) { const R = r * 8 + 4, G = gg * 8 + 4, B2 = b * 8 + 4; let best = 0, bd = 1e9; for (let k = 0; k < PALETTE.length; k++) { const q = PALETTE[k], dr = R - q[0], dg = G - q[1], db = B2 - q[2], d = dr * dr * 3 + dg * dg * 4 + db * db * 2; if (d < bd) { bd = d; best = k; } } LUT[(r << 10) | (gg << 5) | b] = best; }
  function quantize(ctx, w, h) {
    if (!RETRO || !w || !h) return; let im; try { im = ctx.getImageData(0, 0, w, h); } catch (_) { return; } const d = im.data;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) { d[i + 3] = 0; continue; } const q = PALETTE[LUT[((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3)]]; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255; }
    ctx.putImageData(im, 0, 0);
  }
  const main = cv.getContext("2d"), lo = document.createElement("canvas"), lg = lo.getContext("2d", { willReadFrequently: true }); let glyphs = [];
  // Crisp pixels: the street is drawn at full size on a hidden canvas (hi), then ONE pixel is picked from each PIX×PIX block (no blending)
  // to make the small picture, which is snapped to the palette and blown up. Picking instead of blending is what keeps edges hard:
  // blending gave every edge a fringe of in-between colours that read as fuzz.
  const hi = document.createElement("canvas"), hg = hi.getContext("2d");
  for (const op of ["fillText", "strokeText"]) hg[op] = function (txt, x, y, mw) { glyphs.push({ op, txt: String(txt), x, y, mw, m: this.getTransform(), font: this.font.replace(/system-ui|ui-monospace, monospace/, FONT), fill: this.fillStyle, stroke: this.strokeStyle, lw: this.lineWidth, align: this.textAlign, base: this.textBaseline, alpha: this.globalAlpha }); };
  function drawPixelFrame() {
    const hw = Math.ceil(W), hh = Math.ceil(H), lw = Math.ceil(hw / PIX), lh = Math.ceil(hh / PIX); if (hi.width !== hw || hi.height !== hh) { hi.width = hw; hi.height = hh; } if (lo.width !== lw || lo.height !== lh) { lo.width = lw; lo.height = lh; }
    glyphs = []; g = hg; g.setTransform(1, 0, 0, 1, 0, 0); draw(); g = main;
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.imageSmoothingEnabled = false; lg.drawImage(hi, 0, 0, lw * PIX, lh * PIX, 0, 0, lw, lh); quantize(lg, lw, lh);
    const k = Z * dpr; main.setTransform(1, 0, 0, 1, 0, 0); main.imageSmoothingEnabled = false; main.drawImage(lo, 0, 0, lw, lh, 0, 0, lw * PIX * k, lh * PIX * k);
    for (const q of glyphs) { const m = q.m; main.setTransform(m.a * k, m.b * k, m.c * k, m.d * k, m.e * k, m.f * k); main.font = q.font; main.textAlign = q.align; main.textBaseline = q.base; main.globalAlpha = q.alpha; if (q.op === "fillText") { main.fillStyle = q.fill; main.fillText(q.txt, q.x, q.y, q.mw); } else { main.strokeStyle = q.stroke; main.lineWidth = q.lw; main.strokeText(q.txt, q.x, q.y, q.mw); } }
    main.globalAlpha = 1;
  }
  // the same look for the other pictures (shop insides, portraits, home at night, the closet): draw on a small canvas now, blow it up right after
  function pixCtx(target, w, h, dpr2) {
    const c = document.createElement("canvas"), x = c.getContext("2d"), q = []; c.width = Math.ceil(w); c.height = Math.ceil(h);
    for (const op of ["fillText", "strokeText"]) x[op] = function (txt, tx, ty, mw) { q.push({ op, txt: String(txt), x: tx, y: ty, mw, m: this.getTransform(), font: this.font, fill: this.fillStyle, stroke: this.strokeStyle, lw: this.lineWidth, align: this.textAlign, base: this.textBaseline, alpha: this.globalAlpha }); };
    const realScale = x.scale.bind(x); x.scale = (a, b) => { if (a === dpr2 && b === dpr2 && !x._scaled) { x._scaled = true; return; } realScale(a, b); };   // the old code's "scale by device pixels" is done by the blow-up instead
    queueMicrotask(() => { const lw = Math.ceil(c.width / PIX), lh = Math.ceil(c.height / PIX), sm = document.createElement("canvas"); sm.width = lw; sm.height = lh; const sg = sm.getContext("2d", { willReadFrequently: true }); sg.imageSmoothingEnabled = false; sg.drawImage(c, 0, 0, lw * PIX, lh * PIX, 0, 0, lw, lh); quantize(sg, lw, lh);
      const t = target.getContext("2d"), k = dpr2; t.setTransform(1, 0, 0, 1, 0, 0); t.imageSmoothingEnabled = false; t.clearRect(0, 0, target.width, target.height); t.drawImage(sm, 0, 0, lw, lh, 0, 0, lw * PIX * k, lh * PIX * k);
      for (const g2 of q) { const m = g2.m; t.setTransform(m.a * k, m.b * k, m.c * k, m.d * k, m.e * k, m.f * k); t.font = g2.font; t.textAlign = g2.align; t.textBaseline = g2.base; t.globalAlpha = g2.alpha; if (g2.op === "fillText") { t.fillStyle = g2.fill; t.fillText(g2.txt, g2.x, g2.y, g2.mw); } else { t.strokeStyle = g2.stroke; t.lineWidth = g2.lw; t.strokeText(g2.txt, g2.x, g2.y, g2.mw); } } t.globalAlpha = 1; });
    return x;
  }
  let W = 0, H = 0, dpr = 1, camX = 0, t = 0, P = null, Z = 1;   // Z: on a phone everything on the street is drawn bigger (fewer, larger things)
  function resize() { const r = stage.getBoundingClientRect(); if (!r.width) return; dpr = Math.min(2.5, window.devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr; Z = r.width < 560 ? 1.3 : 1; W = r.width / Z; H = r.height / Z; act({ type: "VIEW", w: W }); }
  addEventListener("resize", resize);
  // layout from top: sky and houses, grass, sidewalk, then a road tall enough for big cars in two lanes
  const sideY = () => H * .66, SW = () => H * (city().quiet ? .11 : .17), LH = () => SW() * .59, roadTop = () => sideY() + SW() + 6, laneY = (near) => roadTop() + (H - roadTop()) * (near ? .93 : .47), kidX = () => E.kidX(st), LOT = E.LOT;
  const bestRide = () => E.bestRide(P), homeLevel = () => E.homeLevel(P);
  const coinY = (o) => sideY() + 10 + o.lane * LH();
  const kidY = () => sideY() + 10 + (st.world && st.world.kidLane != null ? st.world.kidLane : .5) * LH();   // the kid's feet, on the same depth scale as the coins
  const laneAt = (y) => { const l = (y - sideY() - 10) / LH(); return l > -.6 && l < 1.6 ? l : null; };   // a tap on the sidewalk → how far across it
  const coinR = (o) => (o.coin ? ["$1", "$20", "50¢", "€2", "1000¥", "1oz", "50$", "£2", "$5"].includes(o.coin.d) : o.change.d === "25¢") ? 10 : 7;
  const SHIRTS = ["#e05a5a", "#5a8ae0", "#e0b05a", "#6ac08a", "#b07ae0", "#e07ab0"], HAIRS = ["#2a1a10", "#e0c060", "#8a4a20", "#111"];
  // ================= real city skylines: each city's own landmarks, drawn flat and far away =================
  const SK = {
    box: (x, b, w, h) => g.fillRect(x, b - h, w, h),
    tri: (x1, y1, x2, y2, x3, y3) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.fill(); },
    // Empire State Building: stepped setbacks and a mast
    empire: (x, b) => { SK.box(x - 22, b, 44, 150); SK.box(x - 16, b - 150, 32, 40); SK.box(x - 10, b - 190, 20, 30); SK.box(x - 5, b - 220, 10, 30); SK.box(x - 1.5, b - 262, 3, 42); },
    // Chrysler Building: tower, stacked arches, needle
    chrysler: (x, b) => { SK.box(x - 14, b, 28, 170); for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x, b - 170 - k * 12, 14 - k * 3, Math.PI, 0); g.fill(); } SK.tri(x - 3, b - 210, x, b - 250, x + 3, b - 210); },
    // One World Trade Center: tapering prism and spire
    owtc: (x, b) => { g.beginPath(); g.moveTo(x - 24, b); g.lineTo(x - 18, b - 250); g.lineTo(x + 18, b - 250); g.lineTo(x + 24, b); g.fill(); SK.box(x - 1.5, b - 300, 3, 50); },
    // Big Ben (Elizabeth Tower)
    bigben: (x, b) => { SK.box(x - 13, b, 26, 160); SK.box(x - 16, b - 175, 32, 18); SK.tri(x - 16, b - 175, x, b - 222, x + 16, b - 175); g.save(); g.fillStyle = "rgba(255,255,240,.8)"; g.beginPath(); g.arc(x, b - 166, 9, 0, 7); g.fill(); g.restore(); },
    // London Eye
    eye: (x, b) => { g.save(); g.strokeStyle = g.fillStyle; g.lineWidth = 3; g.beginPath(); g.arc(x, b - 85, 78, 0, 7); g.stroke(); g.lineWidth = 1; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + t * .05; g.beginPath(); g.moveTo(x, b - 85); g.lineTo(x + Math.cos(a) * 78, b - 85 + Math.sin(a) * 78); g.stroke(); g.fillRect(x + Math.cos(a) * 78 - 3, b - 85 + Math.sin(a) * 78 - 3, 6, 6); } g.lineWidth = 4; g.beginPath(); g.moveTo(x - 30, b); g.lineTo(x, b - 85); g.lineTo(x + 30, b); g.stroke(); g.restore(); },
    // The Shard and the Gherkin
    shard: (x, b) => SK.tri(x - 26, b, x + 2, b - 250, x + 24, b),
    gherkin: (x, b) => { g.beginPath(); g.ellipse(x, b - 75, 24, 78, 0, Math.PI, 0); g.lineTo(x + 24, b); g.lineTo(x - 24, b); g.fill(); },
    stpauls: (x, b) => { SK.box(x - 40, b, 80, 50); SK.box(x - 20, b - 50, 40, 20); g.beginPath(); g.arc(x, b - 70, 22, Math.PI, 0); g.fill(); SK.box(x - 3, b - 108, 6, 18); },
    // Eiffel Tower, Tour Montparnasse, Sacré-Cœur, Arc de Triomphe
    eiffel: (x, b) => { g.beginPath(); g.moveTo(x - 52, b); g.quadraticCurveTo(x - 20, b - 90, x - 6, b - 230); g.lineTo(x + 6, b - 230); g.quadraticCurveTo(x + 20, b - 90, x + 52, b); g.lineTo(x + 32, b); g.quadraticCurveTo(x, b - 55, x - 32, b); g.fill(); SK.box(x - 34, b - 86, 68, 6); SK.box(x - 18, b - 155, 36, 5); SK.box(x - 2, b - 262, 4, 32); },
    montparnasse: (x, b) => SK.box(x - 20, b, 40, 165),
    sacrecoeur: (x, b) => { SK.box(x - 40, b, 80, 40); for (const [dx, r] of [[-26, 12], [0, 20], [26, 12]]) { g.beginPath(); g.ellipse(x + dx, b - 40, r, r * 1.3, 0, Math.PI, 0); g.fill(); } SK.box(x - 2, b - 86, 4, 16); },
    arc: (x, b) => { g.beginPath(); g.moveTo(x - 32, b); g.lineTo(x - 32, b - 70); g.lineTo(x + 32, b - 70); g.lineTo(x + 32, b); g.lineTo(x + 12, b); g.lineTo(x + 12, b - 30); g.arc(x, b - 30, 12, 0, Math.PI, true); g.lineTo(x - 12, b); g.fill(); },
    // Tokyo Tower, Tokyo Skytree, Mount Fuji
    tokyotower: (x, b) => { g.save(); g.fillStyle = "rgba(220,70,50,.75)"; SK.tri(x - 34, b, x, b - 200, x + 34, b); g.fillStyle = "rgba(255,255,255,.6)"; SK.box(x - 16, b - 92, 32, 6); SK.box(x - 8, b - 150, 16, 5); g.fillStyle = "rgba(220,70,50,.75)"; SK.box(x - 2, b - 240, 4, 44); g.restore(); },
    skytree: (x, b) => { g.beginPath(); g.moveTo(x - 20, b); g.lineTo(x - 7, b - 300); g.lineTo(x + 7, b - 300); g.lineTo(x + 20, b); g.fill(); g.beginPath(); g.ellipse(x, b - 210, 14, 7, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, b - 268, 10, 5, 0, 0, 7); g.fill(); SK.box(x - 1.5, b - 345, 3, 45); },
    fuji: (x, b) => { g.save(); g.globalAlpha *= .8; SK.tri(x - 260, b, x, b - 200, x + 260, b); g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.moveTo(x - 62, b - 152); g.lineTo(x, b - 200); g.lineTo(x + 62, b - 152); g.lineTo(x + 30, b - 140); g.lineTo(x, b - 155); g.lineTo(x - 30, b - 140); g.fill(); g.restore(); },
    // Sydney: Opera House sails, Harbour Bridge, Sydney Tower
    opera: (x, b) => { SK.box(x - 90, b, 180, 18); g.save(); g.fillStyle = "rgba(255,255,255,.95)"; for (const [dx, h, w] of [[-62, 52, 34], [-30, 78, 40], [6, 92, 44], [44, 64, 36], [70, 40, 26]]) { g.beginPath(); g.moveTo(x + dx - w / 2, b - 18); g.quadraticCurveTo(x + dx - w * .2, b - 18 - h, x + dx + w / 2, b - 18 - h * .95); g.lineTo(x + dx + w * .2, b - 18); g.fill(); } g.restore(); },
    harbour: (x, b) => { g.save(); g.strokeStyle = g.fillStyle; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 140, b - 30); g.quadraticCurveTo(x, b - 170, x + 140, b - 30); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(x - 140, b - 40); g.lineTo(x + 140, b - 40); g.stroke(); for (let k = -120; k <= 120; k += 20) { g.beginPath(); g.moveTo(x + k, b - 40); g.lineTo(x + k, b - 40 - (170 - 30) * (1 - (k / 140) ** 2) * .9 + 10); g.stroke(); } g.restore(); SK.box(x - 150, b, 22, 70); SK.box(x + 128, b, 22, 70); },
    sydneytower: (x, b) => { SK.box(x - 3, b, 6, 230); g.beginPath(); g.ellipse(x, b - 205, 14, 16, 0, 0, 7); g.fill(); SK.box(x - 1, b - 265, 2, 40); },
    // Toronto: CN Tower, Rogers Centre
    cntower: (x, b) => { g.beginPath(); g.moveTo(x - 14, b); g.lineTo(x - 5, b - 270); g.lineTo(x + 5, b - 270); g.lineTo(x + 14, b); g.fill(); g.beginPath(); g.ellipse(x, b - 205, 22, 12, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, b - 250, 7, 5, 0, 0, 7); g.fill(); SK.box(x - 2, b - 345, 4, 80); },
    rogers: (x, b) => { g.beginPath(); g.ellipse(x, b, 60, 34, 0, Math.PI, 0); g.fill(); },
    // Mexico City: Torre Latinoamericana, Angel of Independence, Popocatépetl
    latino: (x, b) => { SK.box(x - 16, b, 32, 150); SK.box(x - 11, b - 150, 22, 25); SK.box(x - 6, b - 175, 12, 12); SK.box(x - 1.5, b - 215, 3, 40); },
    angel: (x, b) => { SK.box(x - 16, b, 32, 30); SK.box(x - 5, b - 30, 10, 140); g.save(); g.fillStyle = "rgba(230,180,50,.9)"; SK.tri(x - 16, b - 175, x, b - 190, x + 16, b - 175); SK.box(x - 4, b - 182, 8, 14); g.restore(); },
    popo: (x, b) => { g.save(); g.globalAlpha *= .7; SK.tri(x - 220, b, x - 20, b - 150, x + 220, b); g.fillStyle = "rgba(255,255,255,.9)"; SK.tri(x - 55, b - 115, x - 20, b - 150, x + 15, b - 120); g.restore(); },
    // generic buildings to fill in between
    blocks: (x, b, seed, n, tall) => { for (let k = 0; k < n; k++) { const h = Math.imul(seed + k * 31, 2654435761) >>> 0, w = 22 + h % 28, hh = (tall ? 70 : 40) + (h >>> 8) % (tall ? 120 : 60); SK.box(x + k * 34 - n * 17, b, w, hh); if ((h >>> 20) % 3 === 0) SK.box(x + k * 34 - n * 17 + w / 2 - 1, b - hh - 18, 2, 18); } },
    // home town: a water tower and a church spire
    watertower: (x, b) => { SK.box(x - 22, b, 3, 70); SK.box(x + 19, b, 3, 70); g.beginPath(); g.ellipse(x, b - 92, 30, 22, 0, 0, 7); g.fill(); SK.tri(x - 32, b - 108, x, b - 130, x + 32, b - 108); },
    church: (x, b) => { SK.box(x - 24, b, 48, 40); SK.box(x - 9, b - 40, 18, 40); SK.tri(x - 11, b - 80, x, b - 128, x + 11, b - 80); },
  };
  const SKYLINES = {
    home: [["blocks", -170, 3, 5, false], ["watertower", -40], ["church", 90], ["blocks", 210, 7, 4, false]],
    nyc: [["blocks", -230, 1, 7, true], ["empire", -90], ["chrysler", 10], ["owtc", 120], ["blocks", 230, 2, 6, true], ["liberty", 330]],
    london: [["blocks", -250, 4, 4, false], ["bigben", -170], ["eye", -60], ["stpauls", 70], ["gherkin", 150], ["shard", 220], ["blocks", 300, 5, 4, false]],
    paris: [["blocks", -240, 6, 5, false], ["arc", -170], ["eiffel", -50], ["montparnasse", 80], ["sacrecoeur", 190], ["blocks", 290, 8, 4, false]],
    tokyo: [["fuji", 60], ["blocks", -230, 9, 6, true], ["tokyotower", -120], ["blocks", 0, 10, 4, true], ["skytree", 150], ["blocks", 250, 11, 5, true]],
    sydney: [["harbour", -150], ["opera", 70], ["blocks", 230, 12, 5, true], ["sydneytower", 260]],
    toronto: [["blocks", -220, 13, 6, true], ["rogers", -90], ["cntower", -10], ["blocks", 120, 14, 7, true]],
    mexico: [["popo", 120], ["blocks", -230, 15, 5, false], ["latino", -110], ["angel", 20], ["blocks", 150, 16, 6, false]],
  };
  // the Statue of Liberty for New York's skyline
  SK.liberty = (x, b) => { SK.box(x - 18, b, 36, 40); SK.box(x - 7, b - 40, 14, 60); g.beginPath(); g.arc(x, b - 106, 9, 0, 7); g.fill(); SK.box(x + 5, b - 140, 4, 36); g.save(); g.fillStyle = "rgba(240,200,60,.9)"; g.beginPath(); g.arc(x + 7, b - 145, 6, 0, 7); g.fill(); g.restore(); };
  // the year each landmark was finished: time travel to before that and it isn't there yet
  const BUILT = { empire: 1931, chrysler: 1930, owtc: 2014, liberty: 1886, bigben: 1859, eye: 2000, shard: 2012, gherkin: 2004, stpauls: 1710, eiffel: 1889, montparnasse: 1973, sacrecoeur: 1914, arc: 1836, tokyotower: 1958, skytree: 2012, opera: 1973, harbour: 1932, sydneytower: 1981, cntower: 1976, rogers: 1989, latino: 1956, angel: 1910, watertower: 1900, church: 0, fuji: 0, popo: 0 };
  const builtBy = (name, tall, year) => year >= (name === "blocks" ? (tall ? 1920 : 0) : BUILT[name] || 0);
  function drawSkyline(id, cx, base, L, sc = 1, year = 9999) {
    const parts = SKYLINES[id]; if (!parts) return false;
    g.save(); g.translate(cx, base); g.scale(sc, sc); g.fillStyle = L > .5 ? "rgba(84,104,132,.7)" : "rgba(60,50,90,.7)";
    for (const [name, dx, a, b2, c] of parts) { if (!builtBy(name, c, year)) continue; g.save(); SK[name](dx, 0, a, b2, c); g.restore(); }
    g.restore(); return true;
  }
  // ================= object renders for the panels: store shelves, the vending machine (no emoji) =================
  // Each thing is drawn in a 100×100 box. paintArt() finds <canvas data-art="id"> in a panel and draws into it.
  const ART = (() => {
    let c = null;
    const R = (x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
    const E2 = (x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
    const P = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill(); };
    const L = (pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
    const shine = (x, y, w, h) => { c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(x, y, w, h); };
    const wheel = (x, y, r) => { E2(x, y, r, r, "#1a1a1a"); E2(x, y, r * .45, r * .45, "#c8c8cc"); };
    const house = (w, h, wall, roof, floors) => { const x = 50 - w / 2, y = 92 - h; R(x, y, w, h, 2, wall); P([[x - 6, y + 2], [50, y - 26], [x + w + 6, y + 2]], roof); for (let f = 0; f < floors; f++) for (let k = 0; k < 3; k++) R(x + 6 + k * (w - 12) / 3, y + 8 + f * 18, (w - 12) / 3 - 6, 11, 1, "#cfe8ff"); R(46, 76, 9, 16, 1, "#5a3a22"); };
    const D = {
      cap: () => { E2(50, 58, 30, 24, "#d03030"); c.fillStyle = "#e8e4dc"; c.fillRect(18, 58, 64, 30); R(44, 54, 56, 10, 5, "#b02020"); E2(50, 36, 4, 3, "#ffffff"); },
      shades: () => { L([[14, 44], [86, 44]], "#222", 4); E2(32, 52, 17, 11, "#1a1a2a"); E2(68, 52, 17, 11, "#1a1a2a"); L([[49, 48], [51, 48]], "#222", 3); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(22, 46, 8, 3); c.fillRect(58, 46, 8, 3); },
      kicks: () => { P([[12, 70], [20, 46], [42, 44], [58, 58], [86, 62], [90, 74], [12, 76]], "#f4f4f4"); R(10, 74, 82, 8, 3, "#d03030"); L([[28, 50], [38, 56]], "#2a6fd6", 3); L([[34, 48], [44, 54]], "#2a6fd6", 3); P([[54, 58], [70, 60], [66, 66]], "#2a6fd6"); },
      chain: () => { for (let k = 0; k < 14; k++) { const a = Math.PI * .1 + k * Math.PI * .8 / 13; c.strokeStyle = "#e0b030"; c.lineWidth = 3; c.beginPath(); c.ellipse(50 + Math.cos(a) * 34, 30 + Math.sin(a) * 40, 4, 3, a, 0, 7); c.stroke(); } E2(50, 76, 9, 9, "#f0c040"); E2(48, 74, 3, 3, "#fff5c0"); },
      suit: () => { P([[22, 20], [40, 14], [50, 30], [60, 14], [78, 20], [84, 92], [16, 92]], "#2a2f45"); P([[40, 14], [50, 50], [60, 14], [50, 30]], "#f4f4f4"); P([[47, 30], [53, 30], [55, 60], [50, 66], [45, 60]], "#c02030"); E2(50, 70, 2, 2, "#ccc"); E2(50, 80, 2, 2, "#ccc"); },
      tophat: () => { R(30, 16, 40, 58, 4, "#1a1a1a"); R(14, 70, 72, 10, 5, "#111"); R(30, 56, 40, 8, 0, "#8a1a2a"); shine(34, 20, 4, 34); },
      crown: () => { P([[16, 74], [16, 34], [32, 54], [50, 24], [68, 54], [84, 34], [84, 74]], "#f0c040"); R(14, 72, 72, 12, 3, "#d8a020"); E2(50, 78, 5, 4, "#d02040"); E2(30, 78, 4, 3, "#2a6fd6"); E2(70, 78, 4, 3, "#30a050"); for (const x of [16, 50, 84]) E2(x, x === 50 ? 24 : 34, 5, 5, "#fff2a0"); },
      detector: () => { L([[30, 18], [62, 72]], "#6a6a72", 6); R(20, 8, 20, 12, 4, "#e04060"); E2(66, 80, 22, 9, "#2a2a30"); E2(66, 80, 13, 5, "#8ac0e8"); L([[40, 34], [52, 28]], "#333", 4); },
      umbrella: () => { c.fillStyle = "#e04060"; c.beginPath(); c.arc(50, 50, 38, Math.PI, 0); c.fill(); for (const x of [25, 50, 75]) { c.fillStyle = "#c03050"; c.beginPath(); c.arc(x, 50, 12.5, Math.PI, 0); c.fill(); } L([[50, 14], [50, 84], [58, 88], [62, 82]], "#333", 4); },
      bike: () => { c.strokeStyle = "#1a1a1a"; c.lineWidth = 5; for (const x of [24, 76]) { c.beginPath(); c.arc(x, 66, 17, 0, 7); c.stroke(); } L([[24, 66], [44, 66], [64, 40], [38, 40], [24, 66]], "#2a8ad0", 5); L([[44, 66], [36, 34]], "#2a8ad0", 5); L([[64, 40], [76, 66]], "#2a8ad0", 5); L([[30, 32], [42, 32]], "#222", 5); L([[62, 40], [60, 28], [70, 26]], "#222", 4); },
      scooter: () => { R(18, 70, 58, 8, 4, "#30a050"); L([[72, 74], [64, 22]], "#888", 5); L([[56, 22], [72, 22]], "#222", 5); wheel(22, 80, 10); wheel(76, 80, 10); },
      car: () => { P([[8, 74], [10, 58], [26, 54], [36, 38], [64, 38], [76, 54], [92, 58], [94, 74]], "#d03030"); P([[38, 42], [48, 42], [48, 54], [30, 54]], "#bfe0f5"); P([[52, 42], [62, 42], [70, 54], [52, 54]], "#bfe0f5"); wheel(28, 76, 10); wheel(74, 76, 10); E2(91, 64, 3, 2, "#fff3b0"); },
      sportscar: () => { P([[4, 76], [6, 66], [30, 58], [44, 46], [66, 46], [80, 58], [96, 64], [96, 76]], "#f0b020"); P([[46, 50], [64, 50], [74, 58], [40, 58]], "#3a3a4a"); R(2, 58, 10, 4, 1, "#222"); wheel(24, 78, 9); wheel(78, 78, 9); },
      purse: () => { R(18, 38, 64, 46, 14, "#c0508a"); c.strokeStyle = "#e0c060"; c.lineWidth = 4; c.beginPath(); c.arc(50, 40, 18, Math.PI, 0); c.stroke(); E2(42, 36, 5, 5, "#e0c060"); E2(58, 36, 5, 5, "#e0c060"); shine(24, 46, 50, 3); },
      zipwallet: () => { R(14, 30, 72, 48, 6, "#5a3a2a"); L([[16, 38], [84, 38]], "#c8c8cc", 3); R(78, 34, 8, 8, 2, "#c8c8cc"); L([[20, 70], [80, 70]], "#4a2a1a", 1.5); },
      moneybelt: () => { R(6, 44, 88, 14, 4, "#3a4a3a"); R(36, 36, 30, 30, 5, "#4a5a4a"); L([[40, 44], [62, 44]], "#c8c8cc", 2); R(84, 44, 10, 14, 2, "#c8c8cc"); },
      backpack: () => { R(26, 22, 48, 66, 14, "#2a6fd6"); R(32, 52, 36, 26, 6, "#1f58b0"); c.strokeStyle = "#1f58b0"; c.lineWidth = 5; c.beginPath(); c.arc(50, 24, 12, Math.PI, 0); c.stroke(); L([[34, 52], [66, 52]], "#ffd040", 2); },
      wagon: () => { R(14, 42, 66, 26, 3, "#d03030"); shine(16, 44, 62, 3); L([[80, 54], [96, 34]], "#555", 4); wheel(26, 74, 9); wheel(68, 74, 9); },
      safe: () => { R(18, 18, 64, 70, 6, "#4a5058"); R(24, 24, 52, 58, 4, "#5e6670"); E2(50, 50, 13, 13, "#c8ccd0"); E2(50, 50, 9, 9, "#8a9098"); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; L([[50 + Math.cos(a) * 9, 50 + Math.sin(a) * 9], [50 + Math.cos(a) * 12, 50 + Math.sin(a) * 12]], "#fff", 1.5); } R(64, 44, 6, 14, 2, "#c8ccd0"); R(24, 86, 10, 5, 1, "#333"); R(66, 86, 10, 5, 1, "#333"); },
      apartment: () => { R(26, 12, 48, 80, 2, "#b8a890"); for (let f = 0; f < 5; f++) for (let k = 0; k < 3; k++) R(31 + k * 14, 18 + f * 13, 9, 8, 1, "#cfe8ff"); R(44, 80, 12, 12, 1, "#5a3a22"); },
      house: () => house(52, 40, "#e0b070", "#a04a30", 1),
      bighouse: () => { house(72, 50, "#d8d0c0", "#5a6a8a", 2); R(80, 40, 10, 18, 1, "#7a5a4a"); },
      mansion: () => { R(8, 46, 84, 46, 2, "#f0ebe0"); P([[30, 46], [50, 20], [70, 46]], "#5a5a6a"); for (const x of [14, 78]) { R(x, 30, 8, 62, 1, "#e0d8c8"); P([[x - 3, 30], [x + 4, 16], [x + 11, 30]], "#5a5a6a"); } for (let k = 0; k < 5; k++) R(16 + k * 15, 58, 8, 12, 1, "#cfe8ff"); R(45, 74, 10, 18, 1, "#5a3a22"); },
      soda: () => { R(32, 16, 36, 70, 8, "#e03030"); R(32, 40, 36, 14, 0, "#ffffff"); E2(50, 18, 18, 4, "#c8ccd0"); shine(38, 22, 4, 56); },
      coffee: () => { P([[30, 26], [70, 26], [64, 88], [36, 88]], "rgba(225,240,250,.7)"); P([[32, 40], [68, 40], [64, 86], [36, 86]], "#9a6a44"); R(26, 18, 48, 10, 4, "#f4f4f4"); L([[56, 6], [52, 50]], "#2a8a40", 4); },
      juice: () => { R(30, 26, 40, 62, 3, "#f09020"); P([[30, 26], [50, 14], [70, 26]], "#f0b040"); E2(50, 58, 11, 11, "#ffd040"); L([[60, 22], [64, 4]], "#ffffff", 3); },
      gum: () => { R(14, 34, 72, 32, 6, "#30a050"); R(14, 44, 72, 12, 0, "#f4f4f4"); for (const x of [24, 40, 56, 72]) E2(x, 50, 4, 4, "#30a050"); },
      magnet: () => { c.strokeStyle = "#d03030"; c.lineWidth = 16; c.beginPath(); c.arc(50, 44, 24, 0, Math.PI); c.stroke(); R(18, 20, 16, 24, 0, "#d03030"); R(66, 20, 16, 24, 0, "#d03030"); R(18, 14, 16, 10, 0, "#d8d8dc"); R(66, 14, 16, 10, 0, "#d8d8dc"); },
    };
    function draw(ctx, id, w, h) { c = ctx; ctx.save(); ctx.scale(w / 100, h / 100); (D[id] || (() => { E2(50, 50, 30, 30, "#ccc"); }))(); ctx.restore(); }
    function paint(root) {
      for (const cv of root.querySelectorAll("canvas[data-art]")) {
        const d = Math.min(2.5, devicePixelRatio || 1), w = +cv.dataset.w || 64, h = +cv.dataset.h || 64;
        cv.width = w * d; cv.height = h * d; cv.style.width = w + "px"; cv.style.height = h + "px";
        const x = cv.getContext("2d"); x.scale(d, d); draw(x, cv.dataset.art, w, h);
      }
    }
    return { draw, paint, has: (id) => !!D[id] };
  })();
  const art = (id, w = 64, h = w) => `<canvas class="art" data-art="${id}" data-w="${w}" data-h="${h}" aria-hidden="true"></canvas>`;
  let phoneHit = null, dailyHit = null;
  let homeHit = [];   // screen areas that mean "go home and empty your pockets"
  // ================= drawing (reads engine state, changes nothing) =================
  const hex = (c) => { c = c.replace("#", ""); if (c.length === 3) c = [...c].map((x) => x + x).join(""); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)); };
  const shade = (c, k) => { if (!c || c[0] !== "#") return c; const [r, gg, b] = hex(c), f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return `rgb(${f(r)},${f(gg)},${f(b)})`; };
  const rr = (x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const hash = (i) => Math.imul(i + 11, 2654435761) >>> 0;
  function lotDetails(i) {
    const kind = E.lotAt(i); if (kind !== "house") return { kind };
    const h = hash(i), C = city(), tall = C.tall && (h >>> 4) % 3 !== 0;
    if (C.quiet && (i % 8 === 4 || (Math.floor(i / 8) % 2 === 1 && i % 8 === 1))) return { kind: "playground", w: 160, v: h };   // the home town has playgrounds
    if (C.place) return { kind: C.id === "beach" ? "hut" : C.id === "park" ? "grove" : "tent", w: 110 + h % 40, col: C.houses[(h >>> 16) % C.houses.length], v: h };
    return { kind, tall, w: 104 + h % 46, h: tall ? 160 + (h >>> 8) % 120 : 74 + (h >>> 8) % 56, col: C.houses[(h >>> 16) % C.houses.length], roof: ["#7a4a3a", "#5a5f73", "#8a3a2a", "#4a6a5a"][(h >>> 22) % 4], tree: !tall && (h >>> 20) % 3 === 0, chimney: (h >>> 12) % 2 === 0, fence: (h >>> 26) % 2 === 0 };
  }
  function windowAt(x, y, w, h, lit) {
    rr(x - 2, y - 2, w + 4, h + 4, 2, "#ffffff"); g.fillStyle = lit ? "#ffe9a8" : "#bcdcf4"; g.fillRect(x, y, w, h);
    g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(x + 2, y + 2, w * .35, h * .4);
    g.fillStyle = "#ffffff"; g.fillRect(x + w / 2 - 1, y, 2, h); g.fillRect(x - 3, y + h + 1, w + 6, 3);
  }
  function drawBuilding(i, x, base) {
    const L = lotDetails(i), night = light() < .6;
    g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(x + 14, base - 4, (L.w || 150) + 6, 6);   // ground shadow
    if (L.kind === "house" && E.sideShop(i)) { drawSideShop(E.sideShop(i), x, base); return; }
    if (L.kind === "hut") {   // beach: a snack hut and a striped umbrella
      rr(x + 14, base - 58, 70, 58, 4, "#e8c890"); g.fillStyle = L.col; g.beginPath(); g.moveTo(x + 6, base - 56); g.lineTo(x + 49, base - 84); g.lineTo(x + 92, base - 56); g.fill(); rr(x + 30, base - 44, 38, 20, 3, "#7ac0e8");
      g.fillStyle = "#8a6a4a"; g.fillRect(x + 118, base - 60, 3, 60); for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? "#ffffff" : L.col; g.beginPath(); g.moveTo(x + 119, base - 64); g.arc(x + 119, base - 64, 30, Math.PI + k * Math.PI / 6, Math.PI + (k + 1) * Math.PI / 6); g.fill(); }
      return;
    }
    if (L.kind === "playground") { drawPlayground(x, base, L.v); return; }
    if (L.kind === "grove") {   // park: trees, a bench and a lamp
      for (const [dx, r, c] of [[20, 26, "#3f9a4a"], [70, 34, "#2f8a3a"], [118, 24, "#4fa84f"]]) { rr(x + dx - 4, base - r * 1.6, 8, r * 1.6, 2, "#6b4a2a"); g.fillStyle = c; g.beginPath(); g.arc(x + dx, base - r * 1.9, r, 0, 7); g.fill(); g.fillStyle = shade(c, .15); g.beginPath(); g.arc(x + dx - r * .3, base - r * 2.1, r * .45, 0, 7); g.fill(); }
      rr(x + 40, base - 14, 40, 5, 2, "#a86c3c"); g.fillStyle = "#5c3c1c"; g.fillRect(x + 42, base - 9, 3, 9); g.fillRect(x + 75, base - 9, 3, 9); g.fillStyle = "#333"; g.fillRect(x + 100, base - 60, 3, 60); g.fillStyle = "#ffe8a0"; g.beginPath(); g.arc(x + 101, base - 62, 6, 0, 7); g.fill();
      return;
    }
    if (L.kind === "tent") {   // fair: striped tents and bunting
      const w = 100; for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? "#ffffff" : L.col; g.fillRect(x + 14 + k * w / 6, base - 52, w / 6, 52); } g.fillStyle = L.col; g.beginPath(); g.moveTo(x + 8, base - 52); g.lineTo(x + 14 + w / 2, base - 92); g.lineTo(x + 20 + w, base - 52); g.fill(); g.fillStyle = "#ffd040"; g.beginPath(); g.arc(x + 14 + w / 2, base - 94, 4, 0, 7); g.fill();
      rr(x + 50, base - 30, 28, 30, 3, "#3a2a1a"); for (let k = 0; k < 8; k++) { g.fillStyle = ["#ff5050", "#ffd040", "#40a0ff", "#60d060"][k % 4]; g.beginPath(); g.moveTo(x + 120 + k * 9, base - 70 + (k % 2) * 3); g.lineTo(x + 125 + k * 9, base - 60); g.lineTo(x + 129 + k * 9, base - 70 + (k % 2) * 3); g.fill(); }
      return;
    }
    if (L.kind === "house" && L.tall) {
      const yr = E.yearOf(P); if (yr < 1930) L.h = Math.min(L.h, yr < 1900 ? 110 : 160);   // no skyscrapers yet in the old days
      const grd = g.createLinearGradient(x, 0, x + L.w, 0); grd.addColorStop(0, shade(L.col, .12)); grd.addColorStop(1, shade(L.col, -.18));
      g.fillStyle = grd; g.fillRect(x + 10, base - L.h, L.w, L.h); g.fillStyle = shade(L.col, -.3); g.fillRect(x + 6, base - L.h - 6, L.w + 8, 8);
      for (let r = 0; r < Math.floor((L.h - 40) / 24); r++) for (let c = 0; c < Math.floor((L.w - 14) / 22); c++) windowAt(x + 20 + c * 22, base - L.h + 14 + r * 24, 11, 13, night && hash(i * 31 + r * 7 + c) % 3 === 0);
      rr(x + 10 + L.w / 2 - 12, base - 32, 24, 32, 3, "#3a2a1a"); g.fillStyle = "#e8d080"; g.fillRect(x + 10 + L.w / 2 - 12, base - 36, 24, 4);
    } else if (L.kind === "airport" && E.city(st).quiet) {   // the home town's bus station: low brick building, a bus parked out front
      const w = 160, h = 70;
      rr(x + 10, base - h, w, h, 4, "#c8805a"); g.fillStyle = "#2a5aa0"; g.fillRect(x + 10, base - h, w, 16);
      g.fillStyle = "#fff"; g.font = "900 11px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("BUS STATION", x + 10 + w / 2, base - h + 12);
      for (let k = 0; k < 3; k++) windowAt(x + 22 + k * 22, base - 48, 14, 16, night);
      rr(x + 90, base - 36, 26, 36, 2, "#4a3a2a");
      rr(x + 122, base - 34, 54, 28, 6, "#f0b020"); g.fillStyle = "#9cd0f0"; for (let k = 0; k < 3; k++) g.fillRect(x + 128 + k * 15, base - 30, 11, 9);
      g.fillStyle = "#222"; g.beginPath(); g.arc(x + 134, base - 5, 5, 0, 7); g.arc(x + 164, base - 5, 5, 0, 7); g.fill();
    } else if (L.kind === "airport") {
      const w = 170, h = 92;
      rr(x + 10, base - h, w, h, 6, "#eef3f8"); g.fillStyle = "#3d72b8"; g.fillRect(x + 10, base - h, w, 16);
      g.fillStyle = "#fff"; g.font = "900 12px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("AIRPORT", x + 10 + w / 2 + 8, base - h + 12); g.save(); g.translate(x + 10 + w / 2 - 36, base - h + 8); g.rotate(-.3); g.fillRect(-7, -1.5, 14, 3); g.fillRect(-2, -6, 3, 12); g.fillRect(-7, -3, 2, 6); g.restore();
      const glass = g.createLinearGradient(0, base - 70, 0, base - 34); glass.addColorStop(0, "#a8d4f8"); glass.addColorStop(1, "#5d9ad8"); g.fillStyle = glass; g.fillRect(x + 20, base - 70, w - 20, 34);
      g.fillStyle = "rgba(255,255,255,.5)"; for (let k = 0; k < w - 20; k += 22) g.fillRect(x + 20 + k, base - 70, 2, 34);
      rr(x + 80, base - 34, 30, 34, 2, "#4a5a6a");
      rr(x + w - 4, base - h - 56, 12, 56, 2, "#c8d0d8"); rr(x + w - 16, base - h - 70, 36, 16, 6, "#8ab8e0"); g.fillStyle = "#e04040"; g.fillRect(x + w + 1, base - h - 76, 3, 6);
    } else if (L.kind === "house") {
      const top = base - L.h;
      if (L.chimney) { g.fillStyle = shade(L.roof, -.15); g.fillRect(x + L.w - 16, top - 30, 12, 24); }
      g.fillStyle = L.col; g.fillRect(x + 10, top, L.w, L.h); g.fillStyle = shade(L.col, -.12); g.fillRect(x + 10, top, 6, L.h);
      g.fillStyle = L.roof; g.beginPath(); g.moveTo(x, top + 2); g.lineTo(x + 10 + L.w / 2, top - 34); g.lineTo(x + 20 + L.w, top + 2); g.fill();
      g.fillStyle = shade(L.roof, -.25); g.fillRect(x, top, L.w + 20, 4);
      windowAt(x + 24, top + 16, 18, 16, night); windowAt(x + L.w - 22, top + 16, 18, 16, night && i % 2 === 0);
      rr(x + 10 + L.w / 2 - 10, base - 32, 20, 32, 3, shade(L.col, -.45)); g.fillStyle = "#f0c040"; g.beginPath(); g.arc(x + 10 + L.w / 2 + 5, base - 16, 2, 0, 7); g.fill();
      g.fillStyle = "#3f8f3f"; for (const bx of [x + 18, x + L.w - 6]) { g.beginPath(); g.arc(bx, base - 6, 9, Math.PI, 0); g.fill(); }
      if (L.tree) { rr(x + L.w + 22, base - 44, 8, 44, 2, "#6b4a2a"); for (const [dx, dy, r] of [[0, -58, 22], [-14, -46, 15], [14, -46, 15], [0, -74, 14]]) { g.fillStyle = dy < -60 ? "#5ab05a" : "#3f9a4a"; g.beginPath(); g.arc(x + L.w + 26 + dx, base + dy, r, 0, 7); g.fill(); } }
      if (L.fence) { g.fillStyle = "#ffffffd0"; for (let k = 0; k < L.w + 10; k += 9) g.fillRect(x + 8 + k, base - 14, 5, 14); g.fillRect(x + 8, base - 10, L.w + 12, 3); }
    } else if (L.kind === "coinshop" || L.kind === "store") {
      const shop = L.kind === "coinshop", sk = shop ? null : E.storeKind(i), SK = STORE_LOOK[sk] || {}, w = 156, h = 112, c1 = shop ? "#2f8a52" : SK.c1, c2 = shop ? "#1f6a3a" : SK.c2;
      rr(x + 10, base - h, w, h, 4, c1); g.fillStyle = shade(c1, -.15); g.fillRect(x + 10, base - h, 8, h);
      rr(x + 18, base - h - 10, w - 16, 28, 6, "#fffdf6"); g.strokeStyle = c2; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 18, base - h - 10, w - 16, 28, 6); g.stroke();
      g.fillStyle = c2; g.font = "900 15px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.font = `900 ${shop || SK.name.length < 10 ? 15 : 12}px Nunito, ui-rounded, system-ui`; g.fillText(shop ? "COIN SHOP" : SK.name, x + 10 + w / 2, base - h + 9);
      for (let k = 0; k < w; k += 16) { g.fillStyle = (k / 16) % 2 ? "#ffffff" : shade(c1, .25); g.beginPath(); g.moveTo(x + 10 + k, base - h + 22); g.lineTo(x + 26 + k, base - h + 22); g.lineTo(x + 26 + k, base - h + 32); g.arc(x + 18 + k, base - h + 32, 8, 0, Math.PI); g.fill(); }
      g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(x + 10, base - h + 40, w, 6);
      for (const wx of [x + 22, x + 108]) { const gl = g.createLinearGradient(0, base - 66, 0, base - 28); gl.addColorStop(0, "#dff0ff"); gl.addColorStop(1, "#9cc8ec"); rr(wx, base - 66, 46, 38, 3, gl); }
      if (shop) { for (const [cx, col] of [[36, "#f0c040"], [52, "#c8ccd0"], [44, "#d88a50"]]) { g.fillStyle = col; g.beginPath(); g.arc(x + cx, base - 44, 7, 0, 7); g.fill(); } rr(x + 114, base - 50, 34, 16, 2, "#4ab060"); g.fillStyle = "#e8ffe8"; g.font = "900 11px Nunito, ui-rounded, system-ui"; g.fillText("$", x + 131, base - 38); }
      else for (const [k, wx] of [[0, x + 25], [1, x + 111]]) { g.save(); g.translate(wx, base - 64); ART.draw(g, SK.win[k], 40, 34); g.restore(); }   // the window display shows what this shop sells
      rr(x + 74, base - 54, 28, 54, 3, "#3a2416"); g.fillStyle = "#cfe8ff"; g.fillRect(x + 79, base - 48, 18, 20);
    } else if (L.kind === "home") {
      if (city().id === "home") drawHome(x + 10, base, .8);
      else { rr(x + 10, base - 134, 124, 134, 4, "#d8c8a8"); rr(x + 4, base - 146, 136, 18, 4, "#8a2a2a"); g.fillStyle = "#fff"; g.font = "900 12px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("HOTEL ★★★", x + 72, base - 133); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) windowAt(x + 22 + c * 27, base - 118 + r * 24, 14, 13, night && (r + c) % 3 === 0); rr(x + 58, base - 26, 28, 26, 3, "#5a2a1a"); }
    }
  }
  // a playground: a fence, swings with kids swinging, a slide, and a kid going down it
  function drawPlayground(x, base, v) {
    g.fillStyle = "#c8a878"; g.fillRect(x + 8, base - 6, 164, 6);   // wood chips
    g.strokeStyle = "#b07a3a"; g.lineWidth = 2; for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(x + 8 + k * 20.5, base); g.lineTo(x + 8 + k * 20.5, base - 16); g.stroke(); } g.beginPath(); g.moveTo(x + 8, base - 12); g.lineTo(x + 172, base - 12); g.stroke();
    // swings
    g.strokeStyle = "#d04040"; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 20, base); g.lineTo(x + 34, base - 70); g.lineTo(x + 86, base - 70); g.lineTo(x + 100, base); g.stroke();
    for (let k = 0; k < 2; k++) { const a = Math.sin(t * 2.2 + k * 1.7 + v) * .5, px = x + 48 + k * 26, py = base - 70, sx = px + Math.sin(a) * 46, sy = py + Math.cos(a) * 46;
      g.strokeStyle = "#555"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px, py); g.lineTo(sx, sy); g.stroke(); rr(sx - 6, sy - 2, 12, 4, 1, "#333");
      if ((v >>> k) % 3 !== 0) drawKidFig(sx, sy - 2, .5, (v >>> (k + 3)) & 7, 0); }
    // slide
    g.fillStyle = "#3a80d0"; g.fillRect(x + 128, base - 50, 4, 50); g.fillRect(x + 146, base - 50, 4, 50); rr(x + 124, base - 54, 30, 6, 2, "#3a80d0");
    g.fillStyle = "#f0c020"; g.beginPath(); g.moveTo(x + 150, base - 52); g.lineTo(x + 176, base - 4); g.lineTo(x + 168, base - 2); g.lineTo(x + 146, base - 46); g.fill();
    const u = (t * .35 + (v % 7) / 7) % 1; if (u < .5) { const q = u / .5; drawKidFig(x + 150 + q * 22, base - 52 + q * 46, .5, v & 7, 0); } else drawKidFig(x + 138, base - 54, .5, v & 7, 0);
  }
  // a small person used for kids at the playground
  function drawKidFig(x, y, s, look, leg) {
    g.save(); g.translate(x, y); g.scale(s, s);
    rr(-6 + leg, -19, 5, 19, 2, "#334"); rr(1 - leg, -19, 5, 19, 2, "#334");
    rr(-9, -43, 18, 27, 5, SHIRTS[look % 6]); g.fillStyle = ["#e8b890", "#c08a60", "#8a5a3a", "#f0c8a0"][look % 4]; g.beginPath(); g.arc(0, -52, 10, 0, 7); g.fill(); rr(-10, -63, 20, 8, 4, HAIRS[(look >> 1) % 4]);
    g.restore();
  }
  function drawHome(x, base, sc) {
    const lv = P ? homeLevel() : 0;
    g.save(); g.translate(x, base); g.scale(sc, sc);
    if (lv === 0) {   // Mom and Dad's house: you live in the basement (the little window at the bottom, with your light on)
      g.fillStyle = "#c8d8b0"; g.fillRect(0, -96, 120, 96); g.fillStyle = "#7a4a3a"; g.beginPath(); g.moveTo(-10, -94); g.lineTo(60, -140); g.lineTo(130, -94); g.fill();
      for (const wx of [14, 80]) { g.fillStyle = "#fff"; g.fillRect(wx - 2, -80, 30, 26); g.fillStyle = "#bcdcf4"; g.fillRect(wx, -78, 26, 22); }
      rr(48, -46, 24, 46, 3, "#5a3a2a"); g.fillStyle = "#e8c860"; g.beginPath(); g.arc(66, -22, 2, 0, 7); g.fill();
      g.fillStyle = "#6a6a6a"; g.fillRect(-4, -4, 128, 6);   // foundation
      for (const bx of [8, 90]) { rr(bx, -14, 26, 12, 2, "#555"); g.fillStyle = "#ffe08a"; g.fillRect(bx + 2, -12, 22, 8); g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(bx + 3, -11, 6, 3); }   // basement windows: that's your room
      g.fillStyle = "#fff"; g.font = "900 11px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("HOME", 60, -104);
    }
    else if (lv === 1) { rr(0, -150, 112, 150, 4, "#9aa4b4"); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { g.fillStyle = "#ffffff"; g.fillRect(10 + c * 34, -140 + r * 34, 24, 24); g.fillStyle = "#cfe0f8"; g.fillRect(12 + c * 34, -138 + r * 34, 20, 20); } rr(44, -30, 24, 30, 3, "#4a3a2a"); }
    else if (lv === 2) { g.fillStyle = "#e8cc80"; g.fillRect(0, -82, 132, 82); g.fillStyle = "#8a3a2a"; g.beginPath(); g.moveTo(-12, -80); g.lineTo(66, -128); g.lineTo(144, -80); g.fill(); g.fillStyle = "#fff"; g.fillRect(14, -64, 30, 26); g.fillRect(88, -64, 30, 26); g.fillStyle = "#bcdcf4"; g.fillRect(17, -61, 24, 20); g.fillRect(91, -61, 24, 20); rr(54, -40, 24, 40, 3, "#5c3a2a"); g.fillStyle = "#3f8f3f"; g.beginPath(); g.arc(-6, -6, 12, Math.PI, 0); g.arc(140, -6, 12, Math.PI, 0); g.fill(); }
    else if (lv === 3) { g.fillStyle = "#f4f4f0"; g.fillRect(0, -112, 204, 112); g.fillStyle = "#3a5a8a"; g.beginPath(); g.moveTo(-12, -110); g.lineTo(102, -162); g.lineTo(216, -110); g.fill(); for (let c = 0; c < 5; c++) { g.fillStyle = "#bcdcf4"; g.fillRect(14 + c * 38, -94, 22, 26); g.fillRect(14 + c * 38, -56, 22, 26); } rr(88, -42, 28, 42, 3, "#3a2a1a"); }
    else { g.fillStyle = "#f6eedc"; g.fillRect(0, -142, 284, 142); g.fillRect(110, -194, 64, 60); g.fillStyle = "#d0a840"; g.beginPath(); g.moveTo(100, -192); g.lineTo(142, -236); g.lineTo(184, -192); g.fill(); for (let c = 0; c < 7; c++) { g.fillStyle = "#ffffff"; g.fillRect(14 + c * 39, -142, 10, 142); g.fillStyle = "#bcdcf4"; g.fillRect(28 + c * 39, -122, 18, 32); } rr(124, -52, 36, 52, 4, "#3a2a1a"); g.fillStyle = "#f0c040"; g.fillRect(0, -148, 284, 8); }
    g.restore();
  }
  // the time machine: a red phone booth with a glowing sign. A padlock until you have the key
  function drawBooth(m, x, y) {
    const near = st.world.machine === m.mid, has = P && P.items.timekey;
    g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(x, y + 2, 26, 5, 0, 0, 7); g.fill();
    if (near || has) { g.fillStyle = `rgba(140,200,255,${.2 + .12 * Math.sin(t * 3)})`; g.beginPath(); g.ellipse(x, y - 52, 40, 64, 0, 0, 7); g.fill(); }
    rr(x - 22, y - 104, 44, 104, 4, "#c81e1e"); rr(x - 18, y - 112, 36, 10, 4, "#a01414");
    rr(x - 16, y - 100, 32, 10, 2, "#fff8e0"); g.fillStyle = "#222"; g.font = "900 7px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("TIME", x, y - 92);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) rr(x - 14 + c * 15, y - 86 + r * 14, 13, 12, 1, `rgba(190,225,255,${.75 + .2 * Math.sin(t * 2 + r)})`);
    g.fillStyle = "#c81e1e"; g.fillRect(x - 1, y - 86, 2, 70);
    if (!has) { rr(x + 8, y - 52, 10, 9, 2, "#e0b020"); g.strokeStyle = "#e0b020"; g.lineWidth = 2; g.beginPath(); g.arc(x + 13, y - 52, 3.5, Math.PI, 0); g.stroke(); }
    if (near && st.mode === "walk") { rr(x - 34, y - 138, 68, 22, 8, "#ffffff"); g.fillStyle = has ? "#1060c0" : "#a03030"; g.font = "900 12px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText(has ? "TAP!" : "LOCKED", x, y - 123); }
  }
  // the gold key on the sidewalk
  function drawKey(o, x, y) {
    g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(x + 1, y + 2, 9, 3, 0, 0, 7); g.fill();
    g.strokeStyle = "#e8b818"; g.lineWidth = 3; g.beginPath(); g.arc(x - 5, y - 2, 4, 0, 7); g.stroke();
    g.fillStyle = "#e8b818"; g.fillRect(x - 1, y - 3, 11, 2.5); g.fillRect(x + 6, y - 1, 2, 3); g.fillRect(x + 9, y - 1, 2, 4);
  }
  // a vending machine standing at the back of the sidewalk
  function drawMachine(m) {
    const x = m.x - camX, y = sideY() + 4; if (x < -60 || x > W + 60) return;
    if (m.booth) return drawBooth(m, x, y);
    const body = ["#d8242c", "#2a6fd6", "#20a060", "#f0a020", "#7a3fc0", "#30343a"][(m.style != null ? m.style : m.look) % 6], near = st.world.machine === m.mid;
    g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(x, y + 2, 26, 5, 0, 0, 7); g.fill();
    if (near) { g.fillStyle = "rgba(255,230,120,.35)"; g.beginPath(); g.ellipse(x, y - 40, 40, 52, 0, 0, 7); g.fill(); }
    rr(x - 22, y - 86, 44, 86, 6, body); g.fillStyle = shade(body, -.25); g.fillRect(x - 22, y - 86, 6, 86);
    rr(x - 16, y - 80, 26, 50, 3, "#e8f6ff");
    const items = ["#ff5050", "#40c0ff", "#ffd040", "#60d060", "#ff90d0", "#a070ff"];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { g.fillStyle = items[(r * 3 + c + m.look) % 6]; g.fillRect(x - 13 + c * 8, y - 76 + r * 12, 5, 8); }
    g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(x - 15, y - 79, 4, 48);
    rr(x + 13, y - 78, 6, 20, 2, "#222"); g.fillStyle = m.checked ? "#666" : (Math.floor(t * 3) % 2 ? "#ffe040" : "#ff9040"); g.fillRect(x + 14, y - 62, 4, 4);
    rr(x - 16, y - 24, 32, 10, 3, "#1a1a1a");
    if (m.broken) { g.save(); g.translate(x - 3, y - 56); g.rotate(-.12); rr(-14, -8, 28, 16, 2, "#fffbe0"); g.fillStyle = "#c02020"; g.font = "900 6px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("OUT OF", 0, -1); g.fillText("ORDER", 0, 6); g.restore(); }
    if (near && st.mode === "walk" && !E.onboarded(P)) { rr(x - 30, y - 118, 60, 22, 8, "#ffffff"); g.fillStyle = "#b0750a"; g.font = "900 12px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText(m.checked ? "SNACKS" : "CHECK!", x, y - 103); }
  }
  // the kid: gets fancier with every thing you buy
  const stride = { ph: 0, t: 0 };
  // ===== the kid as a 16-bit sprite: 16×32 pixels, feet at (0,0), facing right. legs (−6…6, a sine of the stride) picks one of four walk frames:
  // 1 passing, 0 front foot out, 1 passing, 3 passing, 2 back foot out, 3 passing. Arms swing against the legs.
  const SP = 2;   // one sprite pixel = 2 points = one game pixel
  function drawKidSprite(legs, o) {
    const fr = legs === 0 ? -1 : legs > 2 ? 0 : legs > 0 ? 1 : legs < -2 ? 2 : 3;
    const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect((x - 8) * SP, (y - 32) * SP, w * SP, h * SP); };
    const dk = (c) => shade(c, -.28), skin = "#f1c09a", skinD = "#d89a72", hair = o.hair || "#5a3a1a", line = "#2a1e1e";
    const shirt = o.suit ? "#1e1e30" : o.shirt, pants = o.suit ? "#1e1e30" : o.pants, shoe = o.kicks ? "#f4f4f4" : "#5a3a2a";
    // legs and shoes: [back leg x, front leg x, back lift, front lift] per frame
    const L = { "-1": [6, 9, 0, 0], 0: [5, 10, 0, 0], 1: [7, 8, 0, 1], 2: [9, 6, 0, 0], 3: [8, 7, 1, 0] }[fr];
    px(L[0], 22, 3, 8 - L[2], dk(pants)); px(L[0], 30 - L[2], 4, 2, dk(shoe));   // back leg (darker: it's further away)
    // back arm
    const sw = fr === 0 ? 1 : fr === 2 ? -1 : 0;
    px(5 - sw, 12, 2, 7, dk(shirt)); px(5 - sw, 19, 2, 2, skinD);
    // body
    px(5, 11, 7, 11, shirt); px(5, 11, 1, 11, dk(shirt)); px(5, 20, 7, 3, pants);
    if (o.suit) { px(8, 11, 2, 6, "#ffffff"); px(8, 12, 1, 5, "#c02020"); } else { px(9, 14, 2, 2, "#ffd040"); }   // tie, or the ¢ badge
    if (o.chain) { px(6, 12, 1, 1, "#f0c040"); px(7, 13, 3, 1, "#f0c040"); px(10, 12, 1, 1, "#f0c040"); }
    // front leg and shoe
    px(L[1], 22, 3, 8 - L[3], pants); px(L[1], 30 - L[3], 4, 2, shoe); px(L[1], 31 - L[3], 4, 1, dk(shoe));
    // head
    px(6, 2, 7, 8, skin); px(6, 9, 7, 1, skinD); px(8, 10, 3, 1, skinD);   // face, chin shadow, neck
    px(11, 5, 1, 2, line);   // eye
    if (o.shades) { px(9, 4, 4, 2, "#111"); px(10, 4, 1, 1, "#555"); }
    px(10, 8, 2, 1, "#a0502a");   // smile
    // hair / hats
    if (o.hat === "crown") { px(5, 0, 8, 2, "#f0c040"); px(5, -2, 1, 2, "#f0c040"); px(8, -3, 2, 3, "#f0c040"); px(12, -2, 1, 2, "#f0c040"); px(8, 0, 2, 1, "#e03040"); }
    else if (o.hat === "tophat") { px(4, 1, 11, 1, "#111"); px(6, -6, 7, 7, "#111"); px(6, -1, 7, 1, "#c02020"); }
    else if (o.hat === "cap") { px(5, 0, 8, 3, "#d63a2a"); px(12, 2, 4, 1, "#b02a1a"); }
    else { px(5, 1, 8, 2, hair); px(5, 3, 2, 4, hair); px(6, 0, 6, 1, hair);   // short hair, then the style on top
      if (o.style === "spiky") { px(6, -1, 1, 1, hair); px(8, -2, 1, 2, hair); px(10, -1, 1, 1, hair); px(12, -1, 1, 2, hair); }
      else if (o.style === "bob") { px(4, 2, 2, 8, hair); px(5, 0, 8, 2, hair); px(12, 1, 1, 2, hair); }
      else if (o.style === "curly") { px(4, 1, 1, 3, hair); px(5, -1, 2, 2, hair); px(8, -1, 2, 1, hair); px(11, -1, 2, 2, hair); px(13, 1, 1, 2, hair); } }
    if (o.hat !== "none") px(5, 3, 1, 3, hair);   // a bit of hair under the hat
    // front arm and hand (in front of the body)
    px(9 + sw, 12, 2, 7, dk(shirt)); px(9 + sw, 12, 1, 7, shirt); px(9 + sw, 19, 2, 2, skin);
  }
  function drawKid(x, y, legs, scale = 1) {
    const has = (id) => P && P.items[id], ride = P && bestRide();
    g.save(); g.translate(x, y); g.scale(scale, scale);
    g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(0, 1, ride ? 30 : 15, 4, 0, 0, 7); g.fill();
    if (ride && (ride.id === "car" || ride.id === "sportscar")) {
      const sport = ride.id === "sportscar", col = sport ? "#e02020" : "#2a6fd6";
      rr(-36, -30, 78, 24, 9, col); rr(-18, -48, 42, 22, 9, col); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(-30, -27, 66, 4);
      g.fillStyle = "#cfe8ff"; g.fillRect(-12, -44, 30, 14);
      g.fillStyle = "#f1c09a"; g.beginPath(); g.arc(3, -37, 7, 0, 7); g.fill();
      if (has("crown")) { g.fillStyle = "#f0c040"; g.fillRect(-4, -48, 14, 5); } else if (has("tophat")) { g.fillStyle = "#111"; g.fillRect(-3, -54, 12, 12); }
      if (has("shades")) { g.fillStyle = "#111"; g.fillRect(0, -39, 11, 3); }
      for (const wx of [-20, 26]) { g.fillStyle = "#151515"; g.beginPath(); g.arc(wx, -5, 9, 0, 7); g.fill(); g.fillStyle = "#c8c8c8"; g.beginPath(); g.arc(wx, -5, 4, 0, 7); g.fill(); }
      g.restore(); return;
    }
    if (ride) { g.strokeStyle = "#2a2a2a"; g.lineWidth = 3; g.beginPath(); g.arc(-14, -6, 7, 0, 7); g.stroke(); g.beginPath(); g.arc(14, -6, 7, 0, 7); g.stroke(); g.strokeStyle = ride.id === "bike" ? "#d03030" : "#30a0d0"; g.lineWidth = 3; g.beginPath(); g.moveTo(-14, -6); g.lineTo(0, -16); g.lineTo(14, -6); g.moveTo(10, -6); g.lineTo(8, -34); g.stroke(); }
    const W8 = (P && P.wear) || {}, shirt = D.WARDROBE.shirt[W8.shirt || 0], pants = D.WARDROBE.pants[W8.pants || 0];
    const hat = !P ? "none" : W8.hat && W8.hat !== "auto" ? W8.hat : has("crown") ? "crown" : has("tophat") ? "tophat" : has("cap") ? "cap" : "none";
    const lift = ride ? -12 : 0, suit = has("suit") && W8.suit !== false;
    if (!ride) { drawKidSprite(legs, { hair: E.lookOf(P.name).hair, style: E.lookOf(P.name).style, shirt, pants, hat, suit, kicks: has("kicks"), shades: has("shades") && W8.shades !== false, chain: has("chain") && W8.chain !== false }); g.restore(); return; }
    g.lineJoin = "round"; g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 1.5;
    rr(-7 + legs, -19 + lift, 6, 19, 2, suit ? "#1a1a2a" : pants); rr(1 - legs, -19 + lift, 6, 19, 2, suit ? "#1a1a2a" : pants);
    rr(-9 + legs, -4 + lift, 10, 5, 2, has("kicks") ? "#ffffff" : "#5a3a2a"); rr(0 - legs, -4 + lift, 10, 5, 2, has("kicks") ? "#ffffff" : "#5a3a2a");
    rr(-11, -45 + lift, 22, 28, 6, suit ? "#1a1a2a" : shirt);
    g.fillStyle = suit ? "#1a1a2a" : shirt; g.save(); g.translate(-11, -41 + lift); g.rotate(-legs * .06); g.fillRect(-4, 0, 5, 18); g.restore(); g.save(); g.translate(11, -41 + lift); g.rotate(legs * .06); g.fillRect(-1, 0, 5, 18); g.restore();
    if (suit) { g.fillStyle = "#fff"; g.fillRect(-3, -45 + lift, 6, 14); g.fillStyle = "#c02020"; g.fillRect(-1, -43 + lift, 2, 10); }
    else { g.fillStyle = "#ffd040"; g.font = "900 9px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("¢", 0, -28 + lift); }
    if (has("chain") && W8.chain !== false) { g.strokeStyle = "#f0c040"; g.lineWidth = 2; g.beginPath(); g.arc(0, -43 + lift, 7, .3, Math.PI - .3); g.stroke(); }
    g.fillStyle = "#f1c09a"; g.beginPath(); g.arc(0, -55 + lift, 11, 0, 7); g.fill();
    g.fillStyle = "#5a3a1a"; g.fillRect(-11, -62 + lift, 4, 6);
    if (hat === "crown") { g.fillStyle = "#f0c040"; g.beginPath(); g.moveTo(-10, -63 + lift); g.lineTo(-10, -75 + lift); g.lineTo(-5, -68 + lift); g.lineTo(0, -77 + lift); g.lineTo(5, -68 + lift); g.lineTo(10, -75 + lift); g.lineTo(10, -63 + lift); g.fill(); }
    else if (hat === "tophat") { g.fillStyle = "#111"; g.fillRect(-12, -65 + lift, 24, 3); g.fillRect(-8, -83 + lift, 16, 19); g.fillStyle = "#c02020"; g.fillRect(-8, -69 + lift, 16, 3); }
    else if (hat === "cap") { rr(-12, -68 + lift, 22, 8, 3, "#d63a2a"); g.fillStyle = "#d63a2a"; g.fillRect(4, -62 + lift, 12, 3); }
    else { rr(-11, -67 + lift, 22, 8, 4, "#5a3a1a"); }
    if (has("shades") && W8.shades !== false) { rr(-1, -59 + lift, 13, 5, 2, "#111"); } else { g.fillStyle = "#222"; g.beginPath(); g.arc(5, -56 + lift, 1.8, 0, 7); g.fill(); }
    g.strokeStyle = "#a0502a"; g.lineWidth = 1.5; g.beginPath(); g.arc(4, -51 + lift, 3, .2, Math.PI - .6); g.stroke();
    g.restore();
  }
  // the city's landmark, far away behind the buildings
  function drawLandmark(kind, x, base) {
    g.save(); g.globalAlpha = .5; g.fillStyle = "#6a7a92";
    if (kind === "eiffel") { g.beginPath(); g.moveTo(x - 50, base); g.lineTo(x - 6, base - 230); g.lineTo(x + 6, base - 230); g.lineTo(x + 50, base); g.lineTo(x + 30, base); g.quadraticCurveTo(x, base - 50, x - 30, base); g.fill(); g.fillRect(x - 32, base - 90, 64, 6); g.fillRect(x - 20, base - 160, 40, 5); g.fillRect(x - 2, base - 260, 4, 30); }
    else if (kind === "bigben") { g.fillRect(x - 18, base - 220, 36, 220); g.beginPath(); g.moveTo(x - 20, base - 220); g.lineTo(x, base - 270); g.lineTo(x + 20, base - 220); g.fill(); g.fillStyle = "#f0f0e0"; g.beginPath(); g.arc(x, base - 185, 12, 0, 7); g.fill(); }
    else if (kind === "liberty") { g.fillRect(x - 24, base - 60, 48, 60); g.fillRect(x - 12, base - 150, 24, 90); g.beginPath(); g.arc(x, base - 160, 12, 0, 7); g.fill(); g.fillRect(x + 8, base - 200, 6, 45); g.fillStyle = "#f0c040"; g.beginPath(); g.arc(x + 11, base - 206, 7, 0, 7); g.fill(); }
    else if (kind === "cntower") { g.fillRect(x - 6, base - 260, 12, 260); g.fillRect(x - 3, base - 330, 6, 70); g.beginPath(); g.ellipse(x, base - 200, 22, 12, 0, 0, 7); g.fill(); }
    else if (kind === "fuji") { g.beginPath(); g.moveTo(x - 220, base); g.lineTo(x - 40, base - 170); g.lineTo(x + 40, base - 170); g.lineTo(x + 220, base); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(x - 62, base - 148); g.lineTo(x - 40, base - 170); g.lineTo(x + 40, base - 170); g.lineTo(x + 62, base - 148); g.lineTo(x + 30, base - 135); g.lineTo(x, base - 150); g.lineTo(x - 30, base - 135); g.fill(); }
    else if (kind === "opera") { g.fillRect(x - 110, base - 20, 220, 20); g.fillStyle = "#f4f4f0"; for (const [dx, hh] of [[-80, 60], [-40, 90], [0, 110], [40, 80], [80, 55]]) { g.beginPath(); g.moveTo(x + dx - 30, base - 20); g.quadraticCurveTo(x + dx - 10, base - 20 - hh, x + dx + 20, base - 20 - hh); g.lineTo(x + dx + 10, base - 20); g.fill(); } }
    else if (kind === "lighthouse") { g.globalAlpha = .8; g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(x - 18, base); g.lineTo(x - 10, base - 160); g.lineTo(x + 10, base - 160); g.lineTo(x + 18, base); g.fill(); g.fillStyle = "#e04040"; for (const y0 of [40, 100]) g.fillRect(x - 16 + y0 * .05, base - y0 - 20, 32 - y0 * .1, 20); g.fillStyle = "#333"; g.fillRect(x - 12, base - 176, 24, 16); g.fillStyle = "#ffe060"; g.fillRect(x - 8, base - 172, 16, 8); }
    else if (kind === "pond") { g.globalAlpha = .7; g.fillStyle = "#6ab0e0"; g.beginPath(); g.ellipse(x, base - 6, 110, 14, 0, 0, 7); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x + 30, base - 12, 7, 4, 0, 0, 7); g.fill(); g.fillStyle = "#f0a020"; g.fillRect(x + 36, base - 14, 4, 2); }
    else if (kind === "ferris") { g.globalAlpha = .75; g.strokeStyle = "#7a8aa0"; g.lineWidth = 3; const cy = base - 110, r = 90, a0 = t * .2; g.beginPath(); g.arc(x, cy, r, 0, 7); g.stroke(); for (let k = 0; k < 8; k++) { const a = a0 + k * Math.PI / 4; g.beginPath(); g.moveTo(x, cy); g.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke(); g.fillStyle = ["#ff5050", "#ffd040", "#40a0ff", "#60d060"][k % 4]; g.fillRect(x + Math.cos(a) * r - 7, cy + Math.sin(a) * r, 14, 12); } g.beginPath(); g.moveTo(x - 40, base); g.lineTo(x, cy); g.lineTo(x + 40, base); g.stroke(); }
    else if (kind === "angel") { g.fillRect(x - 20, base - 40, 40, 40); g.fillRect(x - 6, base - 190, 12, 150); g.fillStyle = "#e0b030"; g.beginPath(); g.moveTo(x - 18, base - 200); g.lineTo(x, base - 220); g.lineTo(x + 18, base - 200); g.lineTo(x, base - 190); g.fill(); }
    g.restore();
  }
  // in the past the road looks different: horse carriages before 1910, black Model T-style cars before 1940
  function drawCarriage(v, x, y) {
    g.save(); g.translate(x, y); g.scale(v.dir, 1); const trot = Math.sin(t * 12 + v.x) * 3;
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(0, 1, 44, 4, 0, 0, 7); g.fill();
    rr(-40, -40, 40, 26, 5, "#5a3a22"); rr(-44, -46, 48, 7, 3, "#2a1a10"); g.fillStyle = "#e8d8a0"; g.fillRect(-34, -36, 12, 10); g.fillRect(-18, -36, 12, 10);
    g.strokeStyle = "#2a1a10"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -20); g.lineTo(16, -26); g.stroke();
    rr(12, -34, 30, 14, 6, "#8a5a30"); rr(36, -46, 9, 18, 4, "#8a5a30"); rr(38, -50, 12, 8, 3, "#8a5a30"); g.fillStyle = "#3a2010"; g.fillRect(33, -46, 4, 12);
    g.fillStyle = "#6a4020"; g.fillRect(15 + trot, -22, 3, 20); g.fillRect(22 - trot, -22, 3, 20); g.fillRect(33 + trot, -22, 3, 20); g.fillRect(38 - trot, -22, 3, 20);
    for (const wx of [-32, -8]) { g.strokeStyle = "#2a1a10"; g.lineWidth = 2.5; g.beginPath(); g.arc(wx, -9, 9, 0, 7); g.stroke(); g.beginPath(); g.moveTo(wx - 9, -9); g.lineTo(wx + 9, -9); g.moveTo(wx, -18); g.lineTo(wx, 0); g.stroke(); }
    g.restore();
  }
  // traffic on the road: cars, taxis, buses
  function drawVehicle(v) {
    const near = v.dir > 0, y = v.fixedY || laneY(near), x = v.x - camX, yr = E.yearOf(P), sz = Math.max(1, Math.min(1.9, (H - roadTop()) * .5 / 42)) * (near ? 1 : .82), S = v.bus ? sz * .8 : sz;   // big: these are right in front of you
    if (yr < 1910) { g.save(); g.translate(x, y); g.scale(S, S); drawCarriage(v, 0, 0); g.restore(); return; }
    if (yr < 1940) v = Object.assign({}, v, { col: "#1c1c1c", bus: false, taxi: false });
    const fifties = yr >= 1940 && yr < 1970, boxy = yr >= 1970 && yr < 2000, ck = [...String(v.col || "")].reduce((a, c) => a + c.charCodeAt(0), 0) % 5;
    if (fifties && !v.bus && !v.taxi) v = Object.assign({}, v, { col: ["#7fd0c8", "#f4a0b0", "#f6e08a", "#a8d8f0", "#e86a5a"][ck] });   // pastel two-tone cars with fins
    if (boxy && !v.bus && !v.taxi) v = Object.assign({}, v, { col: ["#8a5a3a", "#c8b48a", "#3a7a7a", "#a03030", "#d0d0d0"][ck] });   // square cars in browns and teals
    g.save(); g.translate(x, y); g.scale(v.dir * S, S);
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(0, 1, v.bus ? 54 : 34, 4, 0, 0, 7); g.fill();
    if (v.bus) { rr(-52, -88, 104, 84, 8, v.col); g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(-48, -84, 96, 4); g.fillStyle = "#cfe8ff"; for (let i = -44; i < 44; i += 18) { g.fillRect(i, -40, 12, 12); g.fillRect(i, -80, 12, 12); } g.fillStyle = "#f8f0a0"; g.fillRect(46, -16, 5, 6); }
    else {   // a car from the side: hood, sloped windshield, roof, two windows, doors, bumpers and lights
      const dark = shade(v.col, -.28), lite = shade(v.col, .3), old = yr < 1940;
      g.fillStyle = v.col; g.beginPath(); g.moveTo(-37, -9); g.lineTo(-37, -21); g.quadraticCurveTo(-36, -27, -28, -28);
      if (old) { g.lineTo(-22, -28); g.lineTo(-22, -46); g.lineTo(10, -46); g.lineTo(12, -30); } else if (boxy) { g.lineTo(-21, -29); g.lineTo(-16, -45); g.lineTo(13, -45); g.lineTo(21, -29); } else { g.lineTo(-20, -29); g.quadraticCurveTo(-13, -44, -1, -45); g.lineTo(10, -45); g.quadraticCurveTo(17, -44, 23, -30); }
      g.lineTo(33, -27); g.quadraticCurveTo(39, -26, 39, -18); g.lineTo(39, -9); g.closePath(); g.fill();
      g.fillStyle = "#b8dcf2"; g.beginPath(); if (old) { g.rect(-19, -43, 12, 11); g.rect(-4, -43, 12, 11); } else if (boxy) { g.moveTo(-17, -31); g.lineTo(-13, -42); g.lineTo(4, -42); g.lineTo(4, -31); g.closePath(); g.moveTo(7, -42); g.lineTo(11, -42); g.lineTo(17, -31); g.lineTo(7, -31); g.closePath(); } else { g.moveTo(-15, -31); g.quadraticCurveTo(-10, -41, -1, -42); g.lineTo(4, -42); g.lineTo(4, -31); g.closePath(); g.moveTo(7, -42); g.lineTo(10, -42); g.quadraticCurveTo(15, -41, 20, -31); g.lineTo(7, -31); g.closePath(); } g.fill();
      g.fillStyle = lite; g.fillRect(-34, -25, 70, 1.5); g.strokeStyle = dark; g.lineWidth = 1; g.beginPath(); g.moveTo(5.5, -30); g.lineTo(5.5, -11); g.moveTo(-17, -29); g.lineTo(-17, -11); g.stroke();
      g.fillStyle = dark; g.fillRect(-1, -24, 5, 1.5); g.fillRect(-23, -24, 5, 1.5);
      rr(-39, -14, 6, 5, 2, "#8a8a90"); rr(35, -14, 6, 5, 2, "#8a8a90"); g.fillStyle = "#fff3b0"; g.fillRect(35, -22, 4, 4); g.fillStyle = "#e03030"; g.fillRect(-37, -23, 3, 5);
      g.fillStyle = "#1a1a1a"; for (const wx of [-22, 24]) { g.beginPath(); g.arc(wx, -8, 10, Math.PI, 0); g.fill(); }
      if (fifties) { g.fillStyle = v.col; g.beginPath(); g.moveTo(-37, -27); g.lineTo(-44, -37); g.lineTo(-30, -28); g.closePath(); g.fill(); g.fillStyle = "#f4f4f4"; g.fillRect(-36, -19, 74, 3); g.fillStyle = "#e9e9ee"; g.fillRect(-40, -13, 82, 3); }   // tail fin, a white stripe and long chrome bumpers
      if (boxy) { g.fillStyle = "#222"; g.fillRect(-40, -13, 82, 4); g.fillRect(-36, -19, 74, 1.5); }   // black rubber bumpers and trim
      if (v.taxi) { rr(-6, -51, 16, 6, 2, "#222"); g.fillStyle = "#ffe060"; g.fillRect(-4, -49.5, 12, 3); }
    }
    for (const wx of v.bus ? [-32, 32] : [-22, 24]) { g.fillStyle = "#151515"; g.beginPath(); g.arc(wx, -5, 8, 0, 7); g.fill(); g.fillStyle = fifties ? "#ffffff" : "#c8c8cc"; g.beginPath(); g.arc(wx, -5, fifties ? 5.5 : 4, 0, 7); g.fill(); g.fillStyle = "#77777c"; g.beginPath(); g.arc(wx, -5, 1.5, 0, 7); g.fill(); }
    g.restore();
  }
  function drawPerson(p) {
    const kid = p.age === "kid", old = p.age === "elder";
    const x = p.x - camX, y = sideY() + H * .03, s = p.h * (kid ? .62 : 1), leg = p.wait ? 0 : Math.sin(t * (kid ? 12 : old ? 5 : 8) + p.x * .1) * (old ? 2 : 4);   // standing still while waiting to cross
    g.save(); g.translate(x, y); g.scale(p.dir * s, s);
    g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(0, 1, 12, 3, 0, 0, 7); g.fill();
    rr(-6 + leg, -19, 5, 19, 2, "#334"); rr(1 - leg, -19, 5, 19, 2, "#334");
    rr(-9, -43, 18, 27, 5, SHIRTS[p.look % 6]); g.fillStyle = SHIRTS[p.look % 6]; g.fillRect(-12, -40, 4, 15); g.fillRect(8, -40, 4, 15);
    g.fillStyle = ["#e8b890", "#c08a60", "#8a5a3a", "#f0c8a0"][(p.look >> 5) % 4]; g.beginPath(); g.arc(0, -52, 9, 0, 7); g.fill();
    rr(-9, -62, 18, 7, 3, old ? ["#e8e8e8", "#c8c8c8", "#f4f4f4"][(p.look >> 3) % 3] : HAIRS[(p.look >> 3) % 4]); g.fillStyle = "#222"; g.beginPath(); g.arc(4, -53, 1.5, 0, 7); g.fill();
    if (old) { g.strokeStyle = "#6a4a2a"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(13, -30); g.lineTo(16, 0); g.stroke(); g.beginPath(); g.arc(10, -30, 3, Math.PI, 0); g.stroke(); if ((p.look >> 6) % 2) { g.strokeStyle = "#333"; g.lineWidth = 1.2; g.strokeRect(-1, -55, 6, 4); } }   // a cane, and sometimes glasses
    if (kid && (p.look >> 6) % 3 === 0) { const by = -Math.abs(Math.sin(t * 6 + p.x)) * 18; g.fillStyle = "#e04030"; g.beginPath(); g.arc(14, by - 4, 5, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillRect(10, by - 5, 8, 1.5); }   // bouncing a ball
    if (p.dog) { g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(24, 1, 10, 2, 0, 0, 7); g.fill(); rr(16, -11, 17, 8, 3, "#a0703a"); rr(28, -17, 8, 8, 3, "#a0703a"); g.fillRect(17, -3, 3, 4); g.fillRect(29, -3, 3, 4); g.fillStyle = "#222"; g.fillRect(34, -14, 2, 2); g.strokeStyle = "#444"; g.lineWidth = 1; g.beginPath(); g.moveTo(8, -30); g.lineTo(30, -14); g.stroke(); }
    g.restore();
    if (p.say && t - p.sayT < 2.5) { g.font = "800 12px Nunito, ui-rounded, system-ui"; const tw = g.measureText(p.say).width + 14; rr(x - tw / 2, y - 90 * s, tw, 22, 10, "#ffffff"); g.fillStyle = "#222"; g.textAlign = "center"; g.fillText(p.say, x, y - 75 * s); }
  }
  // a sneaky pickpocket: striped shirt, beanie, tiptoes. Tap them to shoo them away
  function drawThief(th) {
    const x = th.x - camX, y = sideY() + H * .05; if (x < -40 || x > W + 40) return;
    const near = th.state === "sneak" && Math.abs(th.x - (camX + kidX())) < 160;
    if (th.state === "flee" && !th.took) { g.fillStyle = "#e02020"; g.font = "900 22px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("!", x, y - 74); g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + 14, y - 40 + k * 10); g.lineTo(x + 34, y - 40 + k * 10); g.stroke(); } }   // scared off!
    g.save(); g.translate(x, y); g.scale((th.state === "flee") !== (th.x > camX + kidX()) ? -1 : 1, 1);   // faces you while sneaking (an ambusher waits ahead, facing back), turns tail when shooed
    g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(0, 1, 12, 3, 0, 0, 7); g.fill();
    // every pickpocket wears something striped. Level 0: the whole shirt, and a mask. Level 1: an ordinary coat, a mask and a striped scarf.
    // Level 2: dressed like a local with no mask at all, and only striped socks (plus eyes that keep glancing at your pocket).
    const lv = th.level || 0, gz = th.guise || "hoodie", coat = { tophat: "#2a2a30", flatcap: "#6a5a40", fedora: "#8a7a5a", cap: "#2a5a9a", bowler: "#33363c", beret: "#3a3a5a", camera: "#c85a3a", toque: "#b02a2a", balloons: "#3a8a5a", sunhat: "#e0a040", hoodie: "#5a6a7a" }[gz] || "#5a6a7a";
    const stripes = (x0, y0, w0, h0, n) => { for (let k = 0; k < n; k++) { g.fillStyle = k % 2 ? "#ffffff" : "#222"; g.fillRect(x0, y0 + k * h0 / n, w0, h0 / n); } };
    const tell = th.tell || (lv === 0 ? "shirt" : lv === 1 ? "scarf" : "socks"), still = th.state === "sneak" && (th.still || (th.move === "ambush" && !th.lunge));
    const tip = still ? 0 : Math.sin(t * 14) * 3, legc = lv ? "#3a3a44" : "#222"; rr(-6 + tip, -18, 5, 18, 2, legc); rr(1 - tip, -18, 5, 18, 2, legc);
    if (tell === "pants") { stripes(-6 + tip, -18, 5, 16, 6); stripes(1 - tip, -18, 5, 16, 6); }   // striped trousers
    if (tell === "socks") { stripes(-6 + tip, -12, 5, 11, 4); stripes(1 - tip, -12, 5, 11, 4); }   // tall striped socks, up to the knee
    if (lv === 0) stripes(-9, -42, 18, 27, 6); else { rr(-9, -42, 18, 27, 4, coat); g.fillStyle = shade(coat, -.2); g.fillRect(-1, -42, 2, 27); g.fillStyle = coat; g.fillRect(-12, -40, 4, 15); g.fillRect(8, -40, 4, 15); }
    if (tell === "sleeves") { stripes(-12, -40, 4, 15, 5); stripes(8, -40, 4, 15, 5); }   // striped sleeves
    if (tell === "scarf") { for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? "#ffffff" : "#222"; g.fillRect(-8 + k * 4, -45, 4, 5); } for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? "#ffffff" : "#222"; g.fillRect(4, -40 + k * 4, 4, 4); } }   // a striped scarf
    g.fillStyle = "#e8b890"; g.beginPath(); g.arc(0, -51, 9, 0, 7); g.fill();
    if (lv < 2) { g.fillStyle = "#111"; g.fillRect(-7, -54, 15, 4); g.fillStyle = "#fff"; g.fillRect(-4, -53, 2, 2); g.fillRect(3, -53, 2, 2); }   // the mask
    else { const gl = Math.sin(t * 3) > .3 ? 1.5 : 0; g.fillStyle = "#222"; g.fillRect(-4 + gl, -53, 2, 2); g.fillRect(3 + gl, -53, 2, 2); }   // shifty eyes
    if (lv === 0) rr(-10, -62, 20, 8, 4, "#30304a");
    else if (gz === "tophat") { rr(-8, -74, 16, 14, 1, "#151518"); rr(-12, -61, 24, 3, 1, "#151518"); }
    else if (gz === "bowler") { g.fillStyle = "#1c1c20"; g.beginPath(); g.arc(0, -60, 9, Math.PI, 0); g.fill(); rr(-12, -61, 24, 3, 1, "#1c1c20"); }
    else if (gz === "fedora") { rr(-8, -68, 16, 8, 2, "#6a5a40"); rr(-13, -61, 26, 3, 1, "#6a5a40"); g.fillStyle = "#2a2a2a"; g.fillRect(-8, -63, 16, 2); }
    else if (gz === "flatcap") { rr(-10, -63, 20, 6, 3, "#5a5040"); rr(4, -60, 10, 3, 1, "#4a4030"); }
    else if (gz === "beret") { g.fillStyle = "#8a1a2a"; g.beginPath(); g.ellipse(-2, -61, 11, 5, -.15, 0, 7); g.fill(); g.fillRect(-1, -67, 2, 3); }
    else if (gz === "toque") { rr(-9, -66, 18, 9, 4, "#c03030"); rr(-10, -60, 20, 4, 1, "#f4f4f4"); g.fillStyle = "#f4f4f4"; g.beginPath(); g.arc(0, -68, 3, 0, 7); g.fill(); }
    else if (gz === "sunhat") { g.fillStyle = "#e8d49a"; g.beginPath(); g.ellipse(0, -59, 16, 4, 0, 0, 7); g.fill(); rr(-7, -66, 14, 7, 3, "#e8d49a"); }
    else if (gz === "cap") { rr(-9, -64, 18, 7, 3, "#1a3a7a"); rr(6, -60, 9, 3, 1, "#1a3a7a"); }
    else if (gz === "camera") { rr(-9, -63, 18, 5, 2, "#3a3a3a"); rr(-5, -36, 10, 7, 1, "#222"); g.fillStyle = "#8ac0e8"; g.beginPath(); g.arc(0, -32.5, 2.5, 0, 7); g.fill(); g.strokeStyle = "#222"; g.lineWidth = 1; g.beginPath(); g.moveTo(-5, -36); g.lineTo(-3, -44); g.moveTo(5, -36); g.lineTo(3, -44); g.stroke(); }
    else if (gz === "balloons") { rr(-9, -63, 18, 5, 2, "#3a8a5a"); g.strokeStyle = "#555"; g.lineWidth = 1; for (const [bx, by, col] of [[14, -84, "#e04060"], [20, -76, "#f0c040"], [9, -76, "#40a0e0"]]) { g.beginPath(); g.moveTo(11, -34); g.lineTo(bx, by + 6); g.stroke(); g.fillStyle = col; g.beginPath(); g.ellipse(bx, by, 5, 6, 0, 0, 7); g.fill(); } }
    else rr(-10, -62, 20, 8, 4, "#4a5a6a");
    if (tell === "hat" && lv > 0) for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? "#ffffff" : "#222"; g.fillRect(-9 + k * 3, -64, 3, 5); }   // a striped hat band
    g.restore();
    if (near && !(th.level > 0)) { rr(x - 26, y - 92, 52, 20, 9, "#ffffff"); g.fillStyle = "#c02020"; g.font = "900 12px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("SHOO!", x, y - 78); }
  }
  // a side street crossing the sidewalk, with a walk signal and cars that come out of it
  // a side street running off toward the horizon, in perspective: wide at the main road, narrow far away
  function streetGeom(c) {
    const base = H * .55, yv = base - 110, y1 = sideY(), sw = SW(), yb = y1 + sw, yr = yb + 6;
    const xn = c.x - camX + c.w / 2, kb = (base - yv) / (y1 - yv), xb = E.toLotX(st, c.x + c.w / 2) - camX * E.PARALLAX, xv = (xb - xn * kb) / (1 - kb), k = (y) => (y - yv) / (y1 - yv);
    const cxp = (y) => xv + (xn - xv) * k(y);
    return { base, yv, y1, sw, yb, yr, k, cx: (y) => (y >= y1 ? xn : cxp(y)), hw: (y) => (y >= y1 ? c.w / 2 : Math.max(1, c.w / 2 * k(y))) };   // in perspective up to the sidewalk's edge; from there across the sidewalk it is flat 2D: a plain rectangle, the same width as the crossing the game uses
  }
  function quadAt(G, ya, yb, col, u0 = -1, u1 = 1) { g.fillStyle = col; g.beginPath(); g.moveTo(G.cx(ya) + u0 * G.hw(ya), ya); g.lineTo(G.cx(ya) + u1 * G.hw(ya), ya); g.lineTo(G.cx(yb) + u1 * G.hw(yb), yb); g.lineTo(G.cx(yb) + u0 * G.hw(yb), yb); g.fill(); }
  // the far end, drawn before the houses so it disappears behind them
  function drawCrossingFar(c) { if (Math.abs(c.x - camX - W / 2) > W + 300) return; const G = streetGeom(c); quadAt(G, G.base - 26, G.base + 1, "#56565c"); }   // just a little way over the hill
  // a car seen from the front, coming down the side street toward you
  function drawFrontCar(x, y, w, col, old) {
    const h = w * .66, dk = shade(col, -.28), lt = shade(col, .22);
    g.fillStyle = "rgba(0,0,0,.28)"; g.beginPath(); g.ellipse(x, y + 1, w * .6, w * .08, 0, 0, 7); g.fill();
    for (const sx of [-1, 1]) { rr(x + sx * w * .39 - w * .08, y - h * .26, w * .16, h * .28, w * .04, "#121212"); g.fillStyle = "#3a3a3a"; g.fillRect(x + sx * w * .39 - w * .05, y - h * .22, w * .1, h * .04); }   // tyres
    g.fillStyle = col; g.beginPath(); g.moveTo(x - w * .5, y - h * .18); g.lineTo(x - w * .5, y - h * .48); g.quadraticCurveTo(x - w * .5, y - h * .62, x - w * .38, y - h * .64); g.lineTo(x + w * .38, y - h * .64); g.quadraticCurveTo(x + w * .5, y - h * .62, x + w * .5, y - h * .48); g.lineTo(x + w * .5, y - h * .18); g.closePath(); g.fill();   // body
    g.fillStyle = lt; g.fillRect(x - w * .44, y - h * .6, w * .88, h * .04);                                                          // hood shine
    g.fillStyle = dk; g.beginPath(); g.moveTo(x - w * .36, y - h * .64); g.lineTo(x - w * .28, y - h); g.quadraticCurveTo(x, y - h * 1.04, x + w * .28, y - h); g.lineTo(x + w * .36, y - h * .64); g.fill();   // roof and pillars
    if (!old) { const gl = g.createLinearGradient(0, y - h * .96, 0, y - h * .66); gl.addColorStop(0, "#d8eefc"); gl.addColorStop(1, "#7aa8cc"); g.fillStyle = gl; g.beginPath(); g.moveTo(x - w * .32, y - h * .67); g.lineTo(x - w * .25, y - h * .95); g.lineTo(x + w * .25, y - h * .95); g.lineTo(x + w * .32, y - h * .67); g.fill(); g.fillStyle = "rgba(255,255,255,.45)"; g.beginPath(); g.moveTo(x - w * .2, y - h * .93); g.lineTo(x - w * .12, y - h * .93); g.lineTo(x - w * .2, y - h * .7); g.lineTo(x - w * .27, y - h * .7); g.fill(); g.fillStyle = "#222"; g.fillRect(x - w * .03, y - h * .93, w * .06, h * .05); }   // windshield, glare, mirror
    g.fillStyle = "#1e1e22"; rr(x - w * .2, y - h * .46, w * .4, h * .13, w * .03, "#1e1e22"); g.strokeStyle = "#666"; g.lineWidth = 1; for (let k2 = 1; k2 < 4; k2++) { g.beginPath(); g.moveTo(x - w * .19, y - h * .46 + k2 * h * .032); g.lineTo(x + w * .19, y - h * .46 + k2 * h * .032); g.stroke(); }   // grille
    for (const sx of [-1, 1]) { g.fillStyle = "#fffbe0"; g.beginPath(); g.ellipse(x + sx * w * .36, y - h * .42, w * .085, h * .065, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,250,200,.35)"; g.beginPath(); g.ellipse(x + sx * w * .36, y - h * .42, w * .14, h * .11, 0, 0, 7); g.fill(); g.fillStyle = "#f0a020"; g.fillRect(x + sx * w * .44 - w * .02, y - h * .34, w * .04, h * .04); rr(x + sx * w * .53 - w * .04, y - h * .72, w * .08, h * .07, 2, col); }   // headlights, indicators, mirrors
    rr(x - w * .5, y - h * .22, w, h * .09, w * .03, "#a0a0a8"); g.fillStyle = "#fafafa"; rr(x - w * .11, y - h * .32, w * .22, h * .08, 2, "#fafafa"); g.fillStyle = "#334"; g.fillRect(x - w * .07, y - h * .295, w * .14, h * .02);   // bumper, plate
  }
  function drawCrossing(c) {
    const x = c.x - camX; if (x < -220 || x > W + 220) return;
    const G = streetGeom(c), road = "#4a4a50", u = (st.t + c.phase) % c.period, danger = u < 2.4, coming = u > c.period - 1.6, carOn = E.carInCrossing(st, c);
    quadAt(G, G.base, G.y1, road);   // toward the horizon, in perspective, up to the sidewalk's edge
    const rx = G.cx(G.y1) - G.hw(G.y1), rw = G.hw(G.y1) * 2; g.fillStyle = road; g.fillRect(rx, G.y1 - .5, rw, G.yr - G.y1 + 1);   // across the sidewalk: flat 2D, a plain rectangle
    if (E.city(st).quiet) { const midY = (laneY(false) + laneY(true)) / 2 - 4; g.fillStyle = road; g.fillRect(G.cx(G.yb) - G.hw(G.yb), G.yr - 1, G.hw(G.yb) * 2, midY - G.yr + 3); }   // home town: the side street runs on across the grass to the one lane
    for (let y = G.base + 6; y < G.y1 - 14; y += 16) { const k = G.k(y); quadAt(G, y, y + 8 * k, "#e8c840", -.03, .03); }   // centre line
    // straight curbs where the sidewalk stops at the side street
    g.fillStyle = "#c8c5bd"; g.fillRect(rx - 3, G.y1, 3, G.yb - G.y1); g.fillRect(rx + rw, G.y1, 3, G.yb - G.y1);
    // zebra crossing: stripes run along the side street, you step across them
    const ya = G.y1 + 5, yz = G.yb - 5; for (let i = 0; i < 7; i++) { const u0 = -.86 + i * .26; g.fillStyle = "#f4f4f4"; g.fillRect(rx + (u0 + 1) / 2 * rw, ya, .13 / 2 * rw, yz - ya); }
    quadAt(G, G.y1 - 10, G.y1 - 6, "#f4f4f4", -.95, .95);   // stop line
    // walk signal
    const px = G.cx(G.y1) - G.hw(G.y1) - 12, top = G.y1;
    rr(px - 3, top - 70, 6, 70, 2, "#555"); rr(px - 11, top - 92, 22, 24, 4, "#222");
    if ((danger || coming) && !c.looked) { g.fillStyle = "#ff5040"; g.fillRect(px - 7, top - 88, 14, 7); } else { g.fillStyle = "#ffffff"; g.fillRect(px - 4, top - 80, 8, 9); }
    // the car: comes from far away, grows as it gets close, crosses the sidewalk. If you looked, it stops at the line for you
    const yr0 = E.yearOf(P), col = yr0 < 1940 ? "#1e1e1e" : ["#d03030", "#2a6fd6", "#f0f0f0", "#30a050", "#f8c800"][c.cid % 5];
    let cy = null;
    if (c.looked) { if (danger || coming) cy = G.y1 - 12; }
    else if (coming) cy = G.base + (G.y1 - 12 - G.base) * (1 - (c.period - u) / 1.6);
    else if (carOn) cy = G.y1 - 12 + (G.yr + 40 - (G.y1 - 12)) * (u / 2.4);
    if (cy !== null) drawFrontCar(G.cx(Math.min(cy, G.y1)), cy, G.hw(Math.min(cy, G.yb)) * 1.25, col, yr0 < 1940);
  }
  // cats and dogs: sitting and waiting to be petted, or trotting behind you
  function drawPet(a) {
    if (a.sniffing) { const x0 = a.x - camX, y0 = sideY() + SW() * .35 - 30; g.fillStyle = "#ffffff"; rr(x0 - 9, y0 - 22, 18, 18, 9, "#ffffff"); g.fillStyle = "#d03030"; g.font = "900 13px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("!", x0, y0 - 8); g.strokeStyle = "rgba(120,120,120,.6)"; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x0 + 18 + k * 6, y0 + 18, 4 + k * 2, -1, 1); g.stroke(); } }
    const x = a.x - camX; if (x < -60 || x > W + 60) return;
    const y = sideY() + SW() * .35, hop = a.moving ? Math.abs(Math.sin(t * 10 + a.aid)) * 3 : 0, d = a.follow ? (a.dir || 1) : -1;
    g.save(); g.translate(x, y - hop); g.scale(d, 1);
    g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(0, hop + 1, 14, 3, 0, 0, 7); g.fill();
    if (a.kind === "cat") {
      const col = ["#f0a040", "#333338", "#b8b8c0", "#fafafa", "#c08850"][a.look % 5];
      if (a.moving) { rr(-12, -14, 22, 10, 5, col); g.fillRect(-10, -5, 3, 5); g.fillRect(5, -5, 3, 5); }
      else { g.fillStyle = col; g.beginPath(); g.ellipse(-2, -9, 10, 10, 0, 0, 7); g.fill(); }
      g.fillStyle = col; g.beginPath(); g.arc(8, a.moving ? -17 : -21, 7, 0, 7); g.fill();
      for (const ex of [4, 11]) { g.beginPath(); g.moveTo(ex - 3, a.moving ? -22 : -26); g.lineTo(ex, a.moving ? -28 : -32); g.lineTo(ex + 3, a.moving ? -22 : -26); g.fill(); }
      g.strokeStyle = col; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(-11, -8); g.quadraticCurveTo(-20, -14 + Math.sin(t * 3 + a.aid) * 4, -16, -24); g.stroke();
      g.fillStyle = "#3a8a3a"; g.fillRect(9, a.moving ? -19 : -23, 2, 2); g.fillStyle = "#e08090"; g.fillRect(13, a.moving ? -16 : -20, 2, 1.5);
    } else {
      const col = ["#c08040", "#f0e0c0", "#444448", "#a0703a", "#e8c070"][a.look % 5], wag = Math.sin(t * (a.follow ? 18 : 6)) * 5;
      rr(-13, -17, 26, 12, 5, col); g.fillStyle = col; g.fillRect(-11, -6, 4, 6); g.fillRect(7, -6, 4, 6);
      rr(9, -27, 13, 12, 5, col); g.fillStyle = shade(col, -.3); g.fillRect(11, -27, 5, 9);
      g.fillStyle = "#222"; g.fillRect(18, -24, 2, 2); g.beginPath(); g.arc(22, -19, 2, 0, 7); g.fill();
      g.strokeStyle = col; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(-12, -14); g.lineTo(-19, -21 + wag); g.stroke();
      if (a.follow) { g.fillStyle = "#d03030"; g.fillRect(8, -17, 4, 3); }
    }
    g.restore();
    if (!a.follow) shimmer(x, y - 14, 22, a.aid * 3 + 1, .6);   // a little shimmer says "pet me"
    if (!a.follow && Math.abs(a.x - (camX + kidX())) < 170 && !E.onboarded(P)) { rr(x - 18, y - 62, 36, 18, 9, "#ffffff"); g.fillStyle = "#e0405a"; g.font = "900 11px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("PET", x, y - 49); }
  }
  // little stories on the street
  function drawStory(sto) {
    const age = st.world.dayT - sto.t0, k = age / sto.dur;
    if (sto.kind === "dog") { const x = sto.x - camX, y = sideY() + SW() * .35, hop = Math.abs(Math.sin(t * 9)) * 3; g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(x, y + 1, 11, 3, 0, 0, 7); g.fill(); rr(x - 12, y - 14 - hop, 22, 10, 4, "#c08040"); rr(x + 6, y - 22 - hop, 10, 10, 4, "#c08040"); g.fillStyle = "#7a4a1a"; g.fillRect(x + 8, y - 24 - hop, 4, 6); g.fillStyle = "#222"; g.fillRect(x + 13, y - 19 - hop, 2, 2); g.fillRect(x - 10, y - 5, 3, 5); g.fillRect(x + 4, y - 5, 3, 5); g.strokeStyle = "#c08040"; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 12, y - 12 - hop); g.lineTo(x - 18, y - 18 - hop + Math.sin(t * 20) * 3); g.stroke(); }
    else if (sto.kind === "birds") { for (let b = 0; b < 7; b++) { const bx = W * (1.1 - k * 1.4) + Math.abs(b - 3) * 14, by = H * .15 + Math.abs(b - 3) * 8 + (b - 3) * 2, f = Math.sin(t * 12 + b) * 4; g.strokeStyle = "#333"; g.lineWidth = 2; g.beginPath(); g.moveTo(bx - 6, by - f); g.lineTo(bx, by); g.lineTo(bx + 6, by - f); g.stroke(); } }
    else if (sto.kind === "ufo") { const x = W * .5 + Math.sin(t * 1.5) * 40, y = H * .18 + Math.sin(t * 3) * 6; if (age > 2.5 && age < 5) { g.fillStyle = "rgba(160,255,190,.35)"; g.beginPath(); g.moveTo(x - 14, y + 6); g.lineTo(x + 14, y + 6); g.lineTo(x + 44, sideY() + 10); g.lineTo(x - 44, sideY() + 10); g.fill(); } g.fillStyle = "#b8c4d0"; g.beginPath(); g.ellipse(x, y, 34, 10, 0, 0, 7); g.fill(); g.fillStyle = "#8af0c0"; g.beginPath(); g.arc(x, y - 6, 13, Math.PI, 0); g.fill(); for (let l = 0; l < 5; l++) { g.fillStyle = Math.floor(t * 6 + l) % 2 ? "#ffe060" : "#ff70a0"; g.beginPath(); g.arc(x - 24 + l * 12, y + 2, 2.5, 0, 7); g.fill(); } }
    else if (sto.kind === "balloon") { const x = W * (1.1 - k * 1.3), y = H * .2 - k * 20; for (let s2 = 0; s2 < 6; s2++) { g.fillStyle = ["#ff5050", "#ffd040", "#40a0ff"][s2 % 3]; g.beginPath(); g.ellipse(x - 15 + s2 * 6, y, 4, 22, 0, 0, 7); g.fill(); } g.strokeStyle = "#7a5a3a"; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 12, y + 18); g.lineTo(x - 6, y + 34); g.moveTo(x + 12, y + 18); g.lineTo(x + 6, y + 34); g.stroke(); rr(x - 8, y + 32, 16, 10, 2, "#a07040"); }
    else if (sto.kind === "icecream") { const x = W * (1.2 - k * 1.5), y = laneY(false); rr(x - 40, y - 46, 80, 40, 6, "#ffffff"); rr(x + 22, y - 36, 18, 30, 4, "#ffffff"); g.fillStyle = "#ff90c0"; g.fillRect(x - 40, y - 22, 80, 6); g.fillStyle = "#f0c080"; g.beginPath(); g.moveTo(x - 6, y - 50); g.lineTo(x, y - 36); g.lineTo(x + 6, y - 50); g.fill(); g.fillStyle = "#ffb0d0"; g.beginPath(); g.arc(x, y - 54, 7, 0, 7); g.fill(); for (const wx of [-24, 26]) { g.fillStyle = "#151515"; g.beginPath(); g.arc(x + wx, y - 5, 7, 0, 7); g.fill(); } g.fillStyle = "#333"; g.font = "13px Nunito, ui-rounded, system-ui"; g.fillText("♪", x - 50, y - 50 + Math.sin(t * 5) * 4); }
    else if (sto.kind === "crow") { const gone = sto.done === "crow", fly = gone ? Math.min(1, (age - 7) / 2) : 0, x = sto.x - camX - 16 + fly * 60, y = sideY() + 10 + .3 * LH() - fly * 120, flap = gone ? Math.sin(t * 20) * 6 : 0;   // a crow eyeing a shiny coin; if you're slow it takes off with it
      if (sto.done !== "kid" || age < 9) { g.fillStyle = "rgba(0,0,0,.2)"; if (!gone) { g.beginPath(); g.ellipse(x, y + 1, 9, 3, 0, 0, 7); g.fill(); } g.fillStyle = "#1c1c24"; g.beginPath(); g.ellipse(x, y - 9, 9, 6, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + 8, y - 15, 5, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 8, y - 9); g.lineTo(x - 18, y - 6 - flap); g.lineTo(x - 6, y - 5); g.fill(); g.fillStyle = "#e0a020"; g.beginPath(); g.moveTo(x + 12, y - 16); g.lineTo(x + 19, y - 14); g.lineTo(x + 12, y - 13); g.fill(); g.fillStyle = "#fff"; g.fillRect(x + 8, y - 17, 2, 2); if (!gone) { g.fillStyle = "#1c1c24"; g.fillRect(x - 3, y - 4, 1.5, 5); g.fillRect(x + 2, y - 4, 1.5, 5); } else { g.fillStyle = "#ffd84a"; g.beginPath(); g.arc(x + 20, y - 13, 3, 0, 7); g.fill(); } } }
    else if (sto.kind === "dropper") { const x = sto.x - camX, y = sideY() + SW() * .35, hop = Math.abs(Math.sin(t * 10)) * 3;   // a small cat trotting ahead, dropping coins behind it (the story's Nickel, if you know her)
      g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(x, y + 1, 10, 3, 0, 0, 7); g.fill(); rr(x - 9, y - 12 - hop, 18, 9, 4, "#8a8f98"); rr(x + 5, y - 17 - hop, 9, 9, 3, "#8a8f98"); g.fillStyle = "#8a8f98"; g.beginPath(); g.moveTo(x + 6, y - 17 - hop); g.lineTo(x + 7, y - 21 - hop); g.lineTo(x + 9, y - 17 - hop); g.moveTo(x + 11, y - 17 - hop); g.lineTo(x + 13, y - 21 - hop); g.lineTo(x + 14, y - 17 - hop); g.fill();
      g.strokeStyle = "#8a8f98"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 9, y - 9 - hop); g.quadraticCurveTo(x - 17, y - 16 - hop, x - 13, y - 22 - hop); g.stroke(); g.fillStyle = "#3a3f48"; g.fillRect(x - 7, y - 4, 2, 4); g.fillRect(x + 5, y - 4, 2, 4); g.fillStyle = "#222"; g.fillRect(x + 11, y - 14 - hop, 1.5, 1.5); }
    else if (sto.kind === "squirrel") { const x = W * (1 - k * 1.1), y = sideY() + H * .1 - Math.abs(Math.sin(t * 10)) * 6; rr(x - 7, y - 8, 14, 8, 4, "#a06a3a"); g.fillStyle = "#a06a3a"; g.beginPath(); g.arc(x - 9, y - 12, 7, 0, 7); g.fill(); g.beginPath(); g.arc(x + 7, y - 9, 4, 0, 7); g.fill(); g.fillStyle = "#222"; g.fillRect(x + 8, y - 10, 2, 2); }
  }
  // what each kind of Store looks like from the street
  const STORE_LOOK = { style: { name: "CLOTHES", c1: "#c0508a", c2: "#8a2a5a", win: ["suit", "kicks"] }, purse: { name: "BAGS", c1: "#7a5a3a", c2: "#4a3420", win: ["purse", "backpack"] }, ride: { name: "BIKES & CARS", c1: "#2a6fd6", c2: "#1a4a9a", win: ["bike", "car"] }, home: { name: "HOMES FOR SALE", c1: "#d0553c", c2: "#a03826", win: ["house", "safe"] } };
  // little shops along the street, just to look at
  function drawSideShop(kind, x, base) {
    const look = { bakery: ["#f0b8c8", "#c05a7a", "BAKERY"], cafe: ["#8a5a3a", "#5a3a22", "CAFÉ"], books: ["#3a5a8a", "#22385a", "BOOKS"], toys: ["#f0c040", "#c08a10", "TOYS"], flowers: ["#5aa060", "#2f7a3a", "FLOWERS"], pizza: ["#d84a3a", "#a02a1a", "PIZZA"] }[kind], [c1, c2, name] = look, w = 132, h = 96;
    rr(x + 14, base - h, w, h, 3, c1); g.fillStyle = shade(c1, -.15); g.fillRect(x + 14, base - h, 7, h);
    for (let k = 0; k < w; k += 14) { g.fillStyle = (k / 14) % 2 ? "#ffffff" : c2; g.fillRect(x + 14 + k, base - h + 22, 14, 10); }
    rr(x + 24, base - h + 2, w - 20, 18, 4, "#fffdf6"); g.fillStyle = c2; g.font = "900 12px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText(name, x + 14 + w / 2, base - h + 15);
    const wx = x + 22, wy = base - 58, ww = 72, wh = 34; const gl = g.createLinearGradient(0, wy, 0, wy + wh); gl.addColorStop(0, "#e8f4ff"); gl.addColorStop(1, "#b4d4ee"); g.fillStyle = gl; g.fillRect(wx, wy, ww, wh);
    if (kind === "bakery") { for (let k = 0; k < 3; k++) { g.fillStyle = "#d8a050"; g.beginPath(); g.ellipse(wx + 14 + k * 22, wy + 26, 9, 5, 0, 0, 7); g.fill(); } g.fillStyle = "#ff9ac0"; g.fillRect(wx + 26, wy + 6, 20, 12); g.fillStyle = "#fff"; g.fillRect(wx + 26, wy + 6, 20, 3); }
    else if (kind === "cafe") { for (let k = 0; k < 3; k++) { g.fillStyle = "#fff"; g.fillRect(wx + 10 + k * 22, wy + 18, 10, 12); g.fillStyle = "#6a4024"; g.fillRect(wx + 11 + k * 22, wy + 19, 8, 3); } rr(x + 108, base - 18, 26, 4, 2, "#333"); g.fillStyle = "#333"; g.fillRect(x + 120, base - 14, 2, 14); }
    else if (kind === "books") { for (let k = 0; k < 10; k++) { g.fillStyle = ["#d04040", "#4060c0", "#40a060", "#e0b040", "#8040a0"][k % 5]; g.fillRect(wx + 5 + k * 6.5, wy + 8 + (k % 3) * 2, 5, 24 - (k % 3) * 2); } }
    else if (kind === "toys") { g.fillStyle = "#e04040"; g.beginPath(); g.arc(wx + 18, wy + 22, 9, 0, 7); g.fill(); g.fillStyle = "#a0703a"; g.beginPath(); g.arc(wx + 46, wy + 22, 9, 0, 7); g.fill(); g.beginPath(); g.arc(wx + 46, wy + 10, 6, 0, 7); g.fill(); rr(wx + 58, wy + 14, 10, 16, 2, "#4080e0"); }
    else if (kind === "flowers") { for (let k = 0; k < 4; k++) { rr(x + 100 + (k % 2) * 16, base - 14 - Math.floor(k / 2) * 0, 12, 14, 2, "#8a6a4a"); for (let f = 0; f < 3; f++) { g.fillStyle = ["#ff6080", "#ffd040", "#ffffff", "#c070ff"][(k + f) % 4]; g.beginPath(); g.arc(x + 103 + (k % 2) * 16 + f * 3, base - 18 - f * 3, 3, 0, 7); g.fill(); } } g.fillStyle = "#4a9a48"; g.fillRect(wx + 6, wy + 14, 60, 18); }
    else { g.fillStyle = "#f0c060"; g.beginPath(); g.arc(wx + 36, wy + 18, 14, 0, 7); g.fill(); g.fillStyle = "#d04030"; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(wx + 30 + (k * 5) % 14, wy + 12 + (k * 7) % 12, 2.5, 0, 7); g.fill(); } }
    rr(x + 104, base - 44, 24, 44, 2, "#3a2a1a"); g.fillStyle = "#cfe8ff"; g.fillRect(x + 108, base - 40, 16, 14);
  }
  // ---- shop doors: a path from the sidewalk to every shop door, and the walk in / walk out ----
  const DOOR_OFF = { coinshop: 88, store: 88, airport: 95 };
  const doorTopX = (i) => i * LOT - camX * E.PARALLAX + DOOR_OFF[E.lotAt(i)];                                  // the door, on the house row
  const doorWalkX = (i) => (i * LOT + DOOR_OFF[E.lotAt(i)] - E.vpX(st)) / E.PARALLAX + E.vpX(st) - camX;   // same vanishing point as the side streets             // where the path meets the sidewalk
  function drawPaths(C, snowy) {
    const first = Math.floor(camX * E.PARALLAX / LOT) - 4;
    for (let i = Math.max(1, first); i < first + W / LOT + 10; i++) {
      if (!DOOR_OFF[E.lotAt(i)]) continue; const tx = doorTopX(i), bx = doorWalkX(i), top = H * .55, bot = sideY() + 2;
      if (Math.max(tx, bx) < -60 || Math.min(tx, bx) > W + 60) continue;
      g.fillStyle = snowy ? "#e4e8ec" : shade(C.walk, .06); g.beginPath(); g.moveTo(tx - 13, top); g.lineTo(tx + 13, top); g.lineTo(bx + 26, bot); g.lineTo(bx - 26, bot); g.fill();
      g.strokeStyle = shade(C.walk, -.18); g.lineWidth = 1.5; g.beginPath(); g.moveTo(tx - 13, top); g.lineTo(bx - 26, bot); g.moveTo(tx + 13, top); g.lineTo(bx + 26, bot); g.stroke();
      g.strokeStyle = shade(C.walk, -.08); g.lineWidth = 1; for (let k = 1; k < 5; k++) { const u = k / 5, y = top + (bot - top) * u, l = tx - 13 + (bx - 26 - tx + 13) * u, r = tx + 13 + (bx + 26 - tx - 13) * u; g.beginPath(); g.moveTo(l, y); g.lineTo(r, y); g.stroke(); }
    }
  }
  // the kid walking up the path into the shop (or back out): returns true while it's playing, so the normal kid isn't drawn
  function drawDoorAnim() {
    if (!doorAnim) return false; const u0 = (performance.now() - doorAnim.t0) / DOOR_MS; if (u0 >= 1) { if (doorAnim.dir === "out") doorAnim = null; return doorAnim ? true : false; }
    const u = doorAnim.dir === "in" ? u0 : 1 - u0, e = u * u * (3 - 2 * u), i = doorAnim.i;
    const x0 = kidX(), y0 = kidY(), x1 = doorTopX(i), y1 = H * .55 - 2, x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e, sc = 1 - .5 * e;
    g.fillStyle = "rgba(20,14,10,.85)"; g.fillRect(x1 - 11, H * .55 - 48, 22, 48);   // the door stands open
    g.save(); g.globalAlpha = u > .8 ? 1 - (u - .8) / .2 : 1; drawKid(x, y, Math.sin(performance.now() / 60) * 4, sc); g.restore(); return true;
  }
  // ---- your home (or your hotel, in another city): shown when you go there to empty your pockets ----
  function drawPlaceScene(w, h, night) {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, night ? "#1a1a4a" : city().sky[0]); sky.addColorStop(1, night ? "#5a4a8a" : city().sky[1]); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    if (night) { g.fillStyle = "#fff"; for (let i = 0; i < 30; i++) g.fillRect((i * 97) % w, (i * 53) % (h * .5), 2, 2); g.fillStyle = "#f8f0c0"; g.beginPath(); g.arc(w - 40, 34, 16, 0, 7); g.fill(); }
    g.fillStyle = night ? "#2f6a3a" : city().grass; g.fillRect(0, h - 30, w, 30);
    const sc = Math.min(1, (h - 40) / 160); g.save(); g.translate(w / 2 - 70 * sc, h - 30); g.scale(sc, sc); drawBuilding(0, -10, 0); g.restore();
    drawKid(w / 2 + 90 * sc + 10, h - 30, 0, 1);
  }
  function drawPlace(id, night) {
    const cv2 = $(id); if (!cv2) return; const r = cv2.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1); cv2.width = r.width * d; cv2.height = r.height * d;
    const old = g, oldP = P; g = pixCtx(cv2, r.width, r.height, d); g.scale(d, d); P = me(); try { drawPlaceScene(r.width, r.height, night); } finally { g = old; P = oldP; }
  }
  // ---- inside the shops: drawn at the top of the shop's panel ----
  function npc(x, y, shirt, hair, s = 1, extra) { g.save(); g.translate(x, y); g.scale(s, s); rr(-12, -40, 24, 40, 6, shirt); g.fillStyle = "#e8b890"; g.beginPath(); g.arc(0, -50, 11, 0, 7); g.fill(); rr(-11, -62, 22, 8, 4, hair); g.fillStyle = "#222"; g.fillRect(-5, -52, 2.5, 2.5); g.fillRect(3, -52, 2.5, 2.5); if (extra) extra(); g.restore(); }
  function drawInterior(kind) {
    const cv2 = $("interior"); if (!cv2) return; const r = cv2.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1); cv2.width = r.width * d; cv2.height = r.height * d;
    const old = g, oldP = P; g = pixCtx(cv2, r.width, r.height, d); g.scale(d, d); P = me(); const w = r.width, h = r.height, floor = h - 26;
    try {
      g.fillStyle = kind === "airport" ? "#dfe6ee" : kind === "coinshop" ? "#e9dcc2" : "#f2ece0"; g.fillRect(0, 0, w, h);
      g.fillStyle = kind === "airport" ? "#b8c2cc" : "#b89870"; g.fillRect(0, floor, w, h - floor); g.fillStyle = "rgba(0,0,0,.08)"; for (let x = 0; x < w; x += 40) g.fillRect(x, floor, 2, h - floor);
      if (kind === "coinshop") {
        g.fillStyle = "#a07a50"; g.fillRect(0, floor - 40, w, 40);   // wood panels
        rr(w * .5 - 90, 10, 180, 24, 4, "#1f6a3a"); g.fillStyle = "#fff"; g.font = "900 12px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("WE BUY & SELL COINS", w * .5, 26);
        for (let k = 0; k < 3; k++) { const fx = w * .2 + k * w * .28; rr(fx - 26, 44, 52, 40, 3, "#5a3a22"); rr(fx - 22, 48, 44, 32, 2, "#2a5a3a"); for (let j = 0; j < 4; j++) { g.fillStyle = j % 2 ? "#d8dce0" : "#e0b040"; g.beginPath(); g.arc(fx - 14 + j * 9.5, 64, 4, 0, 7); g.fill(); } }
        npc(w * .62, floor - 30, "#3a5a8a", "#888", 1, () => { g.strokeStyle = "#222"; g.lineWidth = 1.5; g.strokeRect(-7, -54, 6, 5); g.strokeRect(1, -54, 6, 5); });
        const cg = g.createLinearGradient(0, floor - 46, 0, floor); cg.addColorStop(0, "rgba(220,240,255,.75)"); cg.addColorStop(1, "rgba(160,200,230,.6)"); rr(w * .35, floor - 46, w * .55, 46, 3, "#6a4a2a"); g.fillStyle = cg; g.fillRect(w * .35 + 5, floor - 42, w * .55 - 10, 30);
        for (let k = 0; k < 9; k++) { g.fillStyle = ["#e0b040", "#c8ccd0", "#c87a50"][k % 3]; g.beginPath(); g.ellipse(w * .37 + 12 + k * (w * .5 / 9), floor - 24, 6, 3, 0, 0, 7); g.fill(); }
        rr(w * .78, floor - 56, 22, 10, 2, "#c8ccd0"); g.fillStyle = "#888"; g.fillRect(w * .78 + 9, floor - 64, 4, 8);   // scale
      } else if (kind === "store") {
        const sk = st.storeTab, SK = STORE_LOOK[sk];
        rr(w * .5 - 70, 6, 140, 20, 4, SK.c1); g.fillStyle = "#fff"; g.font = "900 11px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText(SK.name, w * .5, 20);
        if (sk === "ride") {   // a showroom: a shiny car on the floor, bikes on the wall
          for (let k = 0; k < 3; k++) { g.save(); g.translate(w * .08 + k * 52, 34); ART.draw(g, "bike", 46, 40); g.restore(); }
          g.save(); g.translate(w * .22, floor - 62); ART.draw(g, "sportscar", 120, 80); g.restore();
        } else if (sk === "home") {   // a real estate office: photos of homes for sale on the wall, a desk
          for (let k = 0; k < 4; k++) { const fx = w * .08 + k * (w * .5 / 4); rr(fx, 32, 50, 44, 3, "#ffffff"); g.save(); g.translate(fx + 4, 34); ART.draw(g, ["apartment", "house", "bighouse", "mansion"][k], 42, 40); g.restore(); }
          rr(w * .62, floor - 34, w * .3, 34, 3, "#8a5a3a"); g.save(); g.translate(w * .66, floor - 60); ART.draw(g, "safe", 30, 26); g.restore();
        } else {   // clothes or bags: shelves and a rack
          const items = sk === "style" ? ["cap", "shades", "kicks", "tophat", "crown", "umbrella"] : ["purse", "zipwallet", "backpack", "moneybelt", "wagon", "purse"];
          for (let row = 0; row < 2; row++) { const y = 30 + row * 42; g.fillStyle = "#a87a4a"; g.fillRect(w * .05, y + 36, w * .55, 5); for (let k = 0; k < 3; k++) { g.save(); g.translate(w * .07 + k * (w * .55 / 3), y); ART.draw(g, items[row * 3 + k], 38, 36); g.restore(); } }
          if (sk === "style") { g.strokeStyle = "#777"; g.lineWidth = 2; g.beginPath(); g.moveTo(w * .64, 34); g.lineTo(w * .9, 34); g.stroke(); for (let k = 0; k < 5; k++) { g.save(); g.translate(w * .64 + k * (w * .26 / 5) - 6, 36); ART.draw(g, "suit", 26, 34); g.restore(); } }
        }
        npc(w * .82, floor - 34, SK.c1, "#2a1a10"); rr(w * .66, floor - 38, w * .3, 38, 3, "#8a5a3a"); rr(w * .7, floor - 54, 34, 18, 3, "#333"); g.fillStyle = "#7aff9a"; g.fillRect(w * .7 + 4, floor - 51, 26, 8);
      } else {
        const sky = g.createLinearGradient(0, 8, 0, 90); sky.addColorStop(0, "#8ec5ff"); sky.addColorStop(1, "#d8efff"); g.fillStyle = sky; g.fillRect(w * .04, 8, w * .5, 82); g.fillStyle = "#8a96a6"; for (let k = 1; k < 4; k++) g.fillRect(w * .04 + k * w * .125, 8, 3, 82);
        g.fillStyle = "#f4f6f8"; g.beginPath(); g.ellipse(w * .3, 70, 70, 9, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(w * .3 - 20, 68); g.lineTo(w * .3 + 8, 50); g.lineTo(w * .3 + 18, 50); g.lineTo(w * .3 + 4, 68); g.fill(); g.beginPath(); g.moveTo(w * .3 + 52, 66); g.lineTo(w * .3 + 66, 46); g.lineTo(w * .3 + 72, 46); g.lineTo(w * .3 + 66, 66); g.fill();
        rr(w * .6, 6, w * .36, 46, 4, "#1a1a1a"); g.font = "800 8px ui-monospace, monospace"; g.textAlign = "left"; const codes = ["JFK 10:20", "LHR 11:05 BOARDING", "CDG 12:40", "HND 13:15"]; codes.forEach((c2, k) => { g.fillStyle = k === Math.floor(t) % 4 ? "#7aff9a" : "#ffd040"; g.fillText(c2, w * .62, 17 + k * 10); });
        npc(w * .78, floor - 30, "#2a4a7a", "#2a1a10", .8); rr(w * .62, floor - 36, w * .34, 36, 3, "#c8ccd4"); rr(w * .18, floor - 22, 26, 22, 4, "#d03030"); g.fillStyle = "#555"; g.fillRect(w * .18 + 8, floor - 30, 10, 8);
      }
      drawKid(w * .1 + 16, floor + 6, 0, .9);
    } finally { g = old; P = oldP; }
  }
  // where the thing you're standing at is on screen, so it can shimmer
  function doorSpot(door) {
    if (door === "vending" || door === "booth") { const m = st.world.machines.find((x) => x.mid === st.world.machine); return m && { x: m.x - camX, y: sideY() - 40, r: 44 }; }
    if (door === "busstop" || door === "subway") { const sp = (st.world.stops || []).find((x) => x.sid === st.world.stop); return sp && { x: sp.x - camX, y: sideY() - 36, r: 46 }; }
    const wx = camX * E.PARALLAX + kidX(), i = Math.floor(wx / LOT); return { x: i * LOT - camX * E.PARALLAX + 88, y: H * .55 - 26, r: 40 };
  }
  // short pop-up pictures: a car bump (band-aids / ice pack / hospital), and travel: plane, bus, time machine
  function popCard(a, w, h) { const pw = Math.min(W - 40, w), px = (W - pw) / 2, py = H * .2; g.globalAlpha = Math.max(0, a); rr(px - 5, py - 5, pw + 10, h + 40, 18, "#ffffff"); g.save(); g.beginPath(); g.roundRect(px, py, pw, h, 12); g.clip(); return { px, py, pw }; }
  function drawPopups() {
    const now = performance.now();
    if (hitAnim) { const u = (now - hitAnim.t0) / 1400; if (u >= 1) hitAnim = null; else {
      g.save(); const h = 170, a = Math.min(1, u * 6, (1 - u) * 5), { px, py, pw } = popCard(a, 300, h), q = Math.min(1, u * 3);
      g.fillStyle = "#ffe9a8"; g.fillRect(px, py, pw, h); for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? "#ffd15a" : "#ffe9a8"; g.beginPath(); g.moveTo(px + pw / 2, py + h / 2); g.arc(px + pw / 2, py + h / 2, pw, k * Math.PI / 8, (k + 1) * Math.PI / 8); g.fill(); }
      drawFrontCar(px + pw * (.15 + q * .35), py + h * .85, 110, "#d03030", false);
      g.save(); g.translate(px + pw * .72 + q * 20, py + h * .82 - Math.sin(q * Math.PI) * 40); g.rotate(q * .6); drawKid(0, 0, 0, 1); g.restore();
      g.fillStyle = "#e02020"; g.font = "900 30px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("BUMP!", px + pw * .5, py + 40);
      g.restore(); g.fillStyle = "#1d1d1a"; g.font = "800 14px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText(hitAnim.care === "bandaids" ? `Band-aids: ${money(hitAnim.cost)}` : hitAnim.care === "icepack" ? `Ice pack: ${money(hitAnim.cost)}` : `Hospital: ${money(hitAnim.bill || 0)}`, W / 2, py + h + 22); g.restore(); } }
    if (travelAnim) { const u = (now - travelAnim.t0) / 1900; if (u >= 1) travelAnim = null; else {
      g.save(); const h = 170, a = Math.min(1, u * 6, (1 - u) * 5), { px, py, pw } = popCard(a, 320, h);
      if (travelAnim.kind === "time") { g.fillStyle = "#2a1a4a"; g.fillRect(px, py, pw, h); for (let k = 0; k < 7; k++) { g.strokeStyle = `hsla(${(k * 50 + now / 5) % 360},80%,65%,.8)`; g.lineWidth = 4; g.beginPath(); g.arc(px + pw / 2, py + h / 2, 10 + k * 14 + (now / 30 % 14), now / 400 + k, now / 400 + k + 4); g.stroke(); } g.fillStyle = "#fff"; g.font = "900 34px ui-monospace, monospace"; g.textAlign = "center"; g.fillText(travelAnim.name, px + pw / 2, py + h / 2 + (travelAnim.coin ? 44 : 12));
        if (travelAnim.coin) { const cx2 = px + pw / 2, cy2 = py + h / 2 - 18, r2 = 30, sq = Math.abs(Math.cos(now / 110)) * .9 + .1;   // the coin you fed the booth, spinning: its year is where you're going
          g.save(); g.translate(cx2, cy2); g.scale(sq, 1); if (travelAnim.img && travelAnim.img.complete && travelAnim.img.naturalWidth) g.drawImage(travelAnim.img, -r2, -r2, r2 * 2, r2 * 2); else { g.fillStyle = "#d8a84a"; g.beginPath(); g.arc(0, 0, r2, 0, 7); g.fill(); g.fillStyle = "#8a5a1a"; g.font = "900 16px Nunito, system-ui"; g.fillText(String(travelAnim.coin.y), 0, 6); } g.restore(); } }
      else { const sky = g.createLinearGradient(0, py, 0, py + h); sky.addColorStop(0, "#7ab8f0"); sky.addColorStop(1, "#d8efff"); g.fillStyle = sky; g.fillRect(px, py, pw, h);
        if (travelAnim.kind === "plane") { g.fillStyle = "#fff"; for (const [cx2, cy2] of [[.2, .3], [.7, .2], [.5, .55]]) { g.beginPath(); g.arc(px + pw * cx2 - u * 60, py + h * cy2, 16, 0, 7); g.arc(px + pw * cx2 + 16 - u * 60, py + h * cy2 - 6, 18, 0, 7); g.fill(); }
          const x3 = px - 40 + u * (pw + 80), y3 = py + h * .75 - u * h * .5; g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 3; g.beginPath(); g.moveTo(px - 40, py + h * .75); g.lineTo(x3 - 30, y3 + 8); g.stroke();
          g.save(); g.translate(x3, y3); g.rotate(-.35); g.fillStyle = "#f4f6f8"; g.beginPath(); g.ellipse(0, 0, 34, 7, 0, 0, 7); g.fill(); g.fillStyle = "#2a6fd6"; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-18, 22); g.lineTo(-8, 22); g.lineTo(8, 0); g.fill(); g.beginPath(); g.moveTo(-26, -2); g.lineTo(-34, -16); g.lineTo(-28, -16); g.lineTo(-18, -2); g.fill(); g.fillStyle = "#9cc8ec"; for (let k = 0; k < 5; k++) g.fillRect(-14 + k * 7, -3, 4, 3); g.restore(); }
        else { g.fillStyle = "#6fbf5a"; g.fillRect(px, py + h * .7, pw, h * .3); g.fillStyle = "#4a4a50"; g.fillRect(px, py + h * .78, pw, h * .16); const bx2 = px - 120 + u * (pw + 220); drawVehicle({ x: bx2 + camX, dir: 1, speed: 0, col: "#f0c030", bus: true, fixedY: py + h * .92 }); } }
      g.restore(); g.fillStyle = "#1d1d1a"; g.font = "800 14px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText(travelAnim.kind === "time" ? `Time machine: ${travelAnim.name}` : `${travelAnim.kind === "plane" ? "Flying" : "Bus"} to ${travelAnim.name}`, W / 2, py + h + 22); g.restore(); } }
  }
  // a soft shimmer: how the street says "you can tap this" without labels
  function shimmer(x, y, size, seed, strength = 1) {
    const ph = (t * 1.3 + seed * .37) % 2.2, a = Math.max(0, 1 - Math.abs(ph - .5) * 2.2) * strength;
    if (a > 0) { const gr = g.createRadialGradient(x, y, 0, x, y, size); gr.addColorStop(0, `rgba(255,250,215,${.45 * a})`); gr.addColorStop(1, "rgba(255,250,215,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, size, 0, 7); g.fill(); }
    for (let k = 0; k < 3; k++) { const q = (t * 1.1 + seed * .53 + k * .73) % 1.8; if (q > .5) continue; const s2 = Math.sin(q / .5 * Math.PI) * (3 + size * .08) * strength, ang = seed * 2.1 + k * 2.2, sx = x + Math.cos(ang) * size * .6, sy = y + Math.sin(ang) * size * .45;
      g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.moveTo(sx, sy - s2 * 2); g.lineTo(sx + s2 * .4, sy); g.lineTo(sx, sy + s2 * 2); g.lineTo(sx - s2 * .4, sy); g.fill(); g.beginPath(); g.moveTo(sx - s2 * 2, sy); g.lineTo(sx, sy + s2 * .4); g.lineTo(sx + s2 * 2, sy); g.lineTo(sx, sy - s2 * .4); g.fill(); }
  }
  // a quick glint now and then: each coin catches the light for a moment every few seconds
  function glint(x, y, seed, every, size) {
    const q = (t + seed * 1.37) % every; if (q > .32) return; const s2 = Math.sin(q / .32 * Math.PI) * size;
    g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.moveTo(x, y - s2 * 1.8); g.lineTo(x + s2 * .3, y); g.lineTo(x, y + s2 * 1.8); g.lineTo(x - s2 * .3, y); g.fill(); g.beginPath(); g.moveTo(x - s2 * 1.8, y); g.lineTo(x, y + s2 * .3); g.lineTo(x + s2 * 1.8, y); g.lineTo(x, y - s2 * .3); g.fill();
  }
  // tiny drawn icons for the top bar (no emoji)
  function icon(kind, x, y) {
    g.save(); g.translate(x, y);
    if (kind === "sun") { g.fillStyle = "#ffd040"; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); g.strokeStyle = "#ffd040"; g.lineWidth = 1.5; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * 7, Math.sin(a) * 7); g.lineTo(Math.cos(a) * 9.5, Math.sin(a) * 9.5); g.stroke(); } }
    else if (kind === "rain" || kind === "snow" || kind === "wind") { g.fillStyle = "#e8eef4"; for (const [dx, dy, r] of [[-4, 1, 4], [1, -2, 5], [5, 1, 4]]) { g.beginPath(); g.arc(dx, dy, r, 0, 7); g.fill(); } g.fillRect(-8, 1, 16, 4);
      if (kind === "rain") { g.strokeStyle = "#7ab8f0"; g.lineWidth = 1.5; for (const dx of [-5, 0, 5]) { g.beginPath(); g.moveTo(dx, 7); g.lineTo(dx - 1.5, 11); g.stroke(); } }
      else if (kind === "snow") { g.fillStyle = "#ffffff"; for (const dx of [-5, 0, 5]) { g.beginPath(); g.arc(dx, 9 + (dx === 0 ? 1.5 : 0), 1.6, 0, 7); g.fill(); } }
      else { g.strokeStyle = "#e8eef4"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-9, 9); g.quadraticCurveTo(0, 6, 9, 9); g.stroke(); } }
    else if (kind === "bag") { g.strokeStyle = "#fff"; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -4, 3.5, Math.PI, 0); g.stroke(); rr(-6, -4, 12, 10, 3, "#fff"); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(-6, -1, 12, 1.5); }
    else if (kind === "soda") { rr(-4, -7, 8, 14, 2, "#e04040"); g.fillStyle = "#fff"; g.fillRect(-4, -2, 8, 2); }
    else if (kind === "coffee") { g.fillStyle = "#8a5a3a"; g.beginPath(); g.moveTo(-5, -6); g.lineTo(5, -6); g.lineTo(3.5, 7); g.lineTo(-3.5, 7); g.fill(); g.fillStyle = "#f4ead8"; g.fillRect(-5.5, -8, 11, 3); }
    else if (kind === "rest") { g.fillStyle = "#c8d8ff"; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.fillStyle = "rgba(0,0,0,.85)"; g.beginPath(); g.arc(2.5, -2, 5.5, 0, 7); g.fill(); }
    else if (kind === "juice") { rr(-4.5, -6, 9, 13, 1.5, "#f09020"); g.fillStyle = "#fff"; g.fillRect(1, -9, 1.5, 4); }
    else if (kind === "lucky") { g.fillStyle = "#30a050"; for (const [dx, dy] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) { g.beginPath(); g.arc(dx, dy, 3.5, 0, 7); g.fill(); } }
    else if (kind === "magnet") { g.strokeStyle = "#d03030"; g.lineWidth = 3.5; g.beginPath(); g.arc(0, 0, 5, 0, Math.PI); g.stroke(); g.fillStyle = "#ccc"; g.fillRect(-6.75, -6, 3.5, 4); g.fillRect(3.25, -6, 3.5, 4); }
    g.restore();
  }
  // a heart for petting (drawn, not an emoji)
  function heart(x, y, r, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.6, y - r * .2, x - r * .8, y - r * 1.5, x, y - r * .5); g.bezierCurveTo(x + r * .8, y - r * 1.5, x + r * 1.6, y - r * .2, x, y + r); g.fill(); }
  const hsh = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return (n ^ (n >>> 16)) >>> 0; };
  // street lamps tell you the year: gas lanterns, round electric globes, curved highway lamps, orange sodium lamps, slim LED bars. They glow in the evening
  function drawLamps(year, L) {
    const yb = sideY() + 2, lit = L < .75, gap = 300;
    for (let k = Math.floor(camX / gap) - 1; k <= (camX + W) / gap + 1; k++) {
      const wxp = k * gap + 150; if (st.world.crossings.some((c) => wxp > c.x - 30 && wxp < c.x + c.w + 30)) continue;
      const x = wxp - camX; let hx = x, hy = yb - 96, glow = "255,220,140";
      if (year < 1910) { rr(x - 2, yb - 78, 4, 78, 1, "#2a2a2a"); rr(x - 5, yb - 8, 10, 8, 1, "#2a2a2a"); hy = yb - 88; g.fillStyle = "#2a2a2a"; g.beginPath(); g.moveTo(x - 8, hy + 10); g.lineTo(x + 8, hy + 10); g.lineTo(x + 6, hy - 6); g.lineTo(x, hy - 12); g.lineTo(x - 6, hy - 6); g.closePath(); g.fill(); g.fillStyle = lit ? "#ffd070" : "#d8d0b0"; g.fillRect(x - 5, hy - 4, 10, 13); g.fillStyle = "#2a2a2a"; g.fillRect(x - 0.75, hy - 4, 1.5, 13); g.fillRect(x - 10, yb - 60, 20, 2); glow = "255,190,90"; }
      else if (year < 1945) { rr(x - 2.5, yb - 84, 5, 84, 1, "#24382c"); rr(x - 6, yb - 10, 12, 10, 2, "#24382c"); hy = yb - 92; g.fillStyle = "#24382c"; g.fillRect(x - 6, hy + 8, 12, 3); g.fillStyle = lit ? "#fff0b8" : "#f0f0e8"; g.beginPath(); g.arc(x, hy, 9, 0, 7); g.fill(); g.strokeStyle = "#24382c"; g.lineWidth = 1.5; g.stroke(); }
      else if (year < 1975) { rr(x - 2, yb - 104, 4, 104, 1, "#8a9098"); g.strokeStyle = "#8a9098"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, yb - 102); g.quadraticCurveTo(x + 4, yb - 118, x + 26, yb - 114); g.stroke(); hx = x + 30; hy = yb - 112; g.fillStyle = "#8a9098"; g.beginPath(); g.ellipse(hx, hy - 2, 9, 4, 0, 0, 7); g.fill(); g.fillStyle = lit ? "#fff6c8" : "#e4e8ee"; g.beginPath(); g.ellipse(hx, hy + 2, 7, 4, 0, 0, Math.PI); g.fill(); glow = "255,245,200"; }
      else if (year < 2005) { rr(x - 2.5, yb - 112, 5, 112, 1, "#6a5a48"); rr(x - 2, yb - 112, 34, 4, 1, "#6a5a48"); hx = x + 26; hy = yb - 108; rr(hx - 9, hy, 18, 7, 1, "#4a4038"); g.fillStyle = lit ? "#ff9a30" : "#c8b8a0"; g.fillRect(hx - 7, hy + 5, 14, 3); glow = "255,150,50"; }
      else { rr(x - 1.5, yb - 110, 3, 110, 1, "#5a6068"); rr(x - 1.5, yb - 110, 26, 3, 1, "#5a6068"); hx = x + 18; hy = yb - 107; g.fillStyle = lit ? "#eaf6ff" : "#cfd6dc"; g.fillRect(hx - 8, hy, 16, 2.5); glow = "220,240,255"; }
      if (lit) { const a = Math.min(.5, (1 - L) * .7 + .12), gr = g.createRadialGradient(hx, hy, 2, hx, hy, 46); gr.addColorStop(0, `rgba(${glow},${a})`); gr.addColorStop(1, `rgba(${glow},0)`); g.fillStyle = gr; g.beginPath(); g.arc(hx, hy, 46, 0, 7); g.fill(); g.fillStyle = `rgba(${glow},${a * .35})`; g.beginPath(); g.ellipse(hx, yb + SW() * .35, 40, 9, 0, 0, 7); g.fill(); }
    }
  }
  // each city's own sidewalk: concrete slabs, stone flags, cobbles, tiles, bricks, boardwalk planks, gravel
  function drawPave(C, y0, sw) {
    const P = C.pave || "slabs", dk = shade(C.walk, -.12), lt = shade(C.walk, .08), mod = (a, b) => ((a % b) + b) % b;
    const rows = (h, fn) => { for (let r = 0, y = y0 + 3; y < y0 + sw; r++, y += h) fn(r, y, Math.min(h, y0 + sw - y)); };
    if (P === "slabs" || P === "band") {
      g.fillStyle = dk; for (let x = -mod(camX, 64); x < W; x += 64) g.fillRect(x, y0, 2, sw); g.fillRect(0, y0 + sw / 2, W, 1.5);
      if (P === "band") { const by = y0 + sw - 16; g.fillStyle = "#a8604a"; g.fillRect(0, by, W, 12); g.fillStyle = "#7a4232"; for (let x = -mod(camX, 16); x < W; x += 16) g.fillRect(x, by, 1.5, 12); g.fillRect(0, by + 6, W, 1); }
    } else if (P === "flags") {   // big stone flags, staggered, slightly different greys
      rows(sw / 3, (r, y, h) => { const off = r * 37, wdt = 84; for (let x = -mod(camX + off, wdt), k = Math.floor((camX + off) / wdt); x < W; x += wdt, k++) { g.fillStyle = hsh(k * 31 + r) % 3 ? C.walk : shade(C.walk, -.05); g.fillRect(x, y, wdt - 2, h - 2); } });
    } else if (P === "cobble") {   // small rounded stones in staggered rows
      g.fillStyle = shade(C.walk, -.25); g.fillRect(0, y0 + 3, W, sw - 3);
      rows(9, (r, y, h) => { const off = r % 2 ? 6 : 0; for (let x = -mod(camX + off, 12), k = Math.floor((camX + off) / 12); x < W; x += 12, k++) { g.fillStyle = hsh(k * 7 + r * 131) % 4 ? C.walk : lt; g.beginPath(); g.ellipse(x + 6, y + 4, 5, 3.5, 0, 0, 7); g.fill(); } });
    } else if (P === "tile" || P === "tactile") {   // square tiles with grout; Tokyo adds the yellow bumpy strip that guides blind walkers
      g.fillStyle = dk; for (let x = -mod(camX, 24); x < W; x += 24) g.fillRect(x, y0, 1.5, sw); rows(24, (r, y) => g.fillRect(0, y, W, 1.5));
      if (P === "tile") for (let x = -mod(camX, 48); x < W; x += 48) { g.fillStyle = "rgba(170,80,40,.18)"; g.fillRect(x + 1.5, y0 + 4.5, 22.5, 22.5); }
      if (P === "tactile") { const ty = y0 + sw * .3; g.fillStyle = "#f0c020"; g.fillRect(0, ty, W, 14); g.fillStyle = "#c89a10"; for (let x = -mod(camX, 7); x < W; x += 7) { g.fillRect(x, ty + 3, 3, 3); g.fillRect(x + 3, ty + 9, 3, 3); } }
    } else if (P === "brick") {   // red pavers, running bond
      rows(10, (r, y, h) => { const off = r % 2 ? 10 : 0; for (let x = -mod(camX + off, 20), k = Math.floor((camX + off) / 20); x < W; x += 20, k++) { g.fillStyle = hsh(k * 13 + r * 71) % 3 ? C.walk : shade(C.walk, -.08); g.fillRect(x, y, 19, h - 1.5); } });
    } else if (P === "boards") {   // boardwalk planks across the walk, with dark gaps
      for (let x = -mod(camX, 14), k = Math.floor(camX / 14); x < W; x += 14, k++) { g.fillStyle = hsh(k) % 3 ? C.walk : shade(C.walk, -.07); g.fillRect(x, y0 + 3, 12, sw - 3); g.fillStyle = shade(C.walk, -.3); g.fillRect(x + 12, y0 + 3, 2, sw - 3); if (hsh(k * 5) % 4 === 0) { g.fillStyle = "#5a4630"; g.fillRect(x + 5, y0 + 6, 2, 2); g.fillRect(x + 5, y0 + sw - 6, 2, 2); } }
    } else if (P === "gravel") {   // a dirt path full of little stones, fixed to the ground as you walk
      for (let c = Math.floor(camX / 20) - 1; c < (camX + W) / 20 + 1; c++) for (let k = 0; k < 4; k++) { const hk = hsh(c * 4 + k + 99), x = c * 20 + hk % 20 - camX, y = y0 + 4 + ((hk >>> 11) % 1000) / 1000 * (sw - 8); g.fillStyle = (hk >>> 22) % 3 ? dk : lt; g.fillRect(x, y, 2 + (hk >>> 25) % 2, 2); }
    }
  }
  // sidewalk dressing: speckles and cracks (they make coins harder to see), weeds in the cracks, tree planters and shrubs
  function drawSidewalkTexture(C, season, snowy) {
    const sw = SW(), y0 = sideY(), first = Math.floor(camX / 64) - 1;
    for (let ti = first; ti < first + W / 64 + 3; ti++) {
      const x0 = ti * 64 - camX, h = hsh(ti * 7 + 3);
      for (let k = 0; k < 9; k++) { const hk = hsh(h + k * 131), sx = x0 + (hk % 60) + 2, sy = y0 + 4 + ((hk >>> 8) % 1000) / 1000 * (sw - 8); g.fillStyle = (hk >>> 20) % 3 === 0 ? shade(C.walk, .12) : (hk >>> 20) % 3 === 1 ? shade(C.walk, -.12) : "rgba(120,120,125,.35)"; g.beginPath(); g.ellipse(sx, sy, 1 + (hk >>> 24) % 3 * .7, .8 + (hk >>> 26) % 2 * .6, 0, 0, 7); g.fill(); }
      if (h % 5 === 0) { g.strokeStyle = shade(C.walk, -.22); g.lineWidth = 1; g.beginPath(); let cx = x0 + 10 + h % 40, cy = y0 + 6 + (h >>> 8) % Math.max(4, sw - 20); g.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += 5 + (hsh(h + k) % 7); cy += (hsh(h + k * 3) % 9) - 4; g.lineTo(cx, cy); } g.stroke(); }
      if (h % 3 === 0 && !snowy) { const wx = x0, wy = y0 + 6 + (h >>> 4) % Math.max(4, sw - 12); g.strokeStyle = season === "fall" ? "#8a8a40" : "#4a9a40"; g.lineWidth = 1.3; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(wx, wy); g.quadraticCurveTo(wx + k * 1.5, wy - 3, wx + k * 2.5, wy - 5 - (k & 1) * 2); g.stroke(); } }
    }
    // planters along the back of the sidewalk, every so often (never in a crossing)
    const pf = Math.floor(camX / 230) - 1;
    for (let pi = pf; pi < pf + W / 230 + 3; pi++) {
      const h = hsh(pi * 31 + 11), wxw = pi * 230 + 40 + h % 120; if (h % 3 === 0) continue;
      const lp = Math.floor(((wxw - kidX()) * E.PARALLAX + kidX()) / LOT), onPath = [lp - 1, lp, lp + 1].some((i) => DOOR_OFF[E.lotAt(i)] && Math.abs(doorWalkX(i) + camX - wxw) < 60);
      if (onPath || st.world.crossings.some((c) => wxw > c.x - 50 && wxw < c.x + c.w + 50) || (st.world.stops || []).some((s2) => Math.abs(s2.x - wxw) < 70) || st.world.machines.some((m) => Math.abs(m.x - wxw) < 50)) continue;
      const x = wxw - camX, y = y0 + 3;
      if (h % 3 === 1) {   // a tree in a square planter
        rr(x - 20, y - 2, 40, 9, 2, "#8a7a68"); g.fillStyle = snowy ? "#f4f6f8" : "#5a4030"; g.fillRect(x - 17, y - 1, 34, 5); g.fillStyle = "#6a4a2a"; g.fillRect(x - 2.5, y - 46, 5, 46);
        if (season === "winter") { g.strokeStyle = "#6a4a2a"; g.lineWidth = 2; for (const [dx, dy] of [[-14, -62], [12, -66], [-6, -72], [6, -58]]) { g.beginPath(); g.moveTo(x, y - 40); g.lineTo(x + dx, y + dy); g.stroke(); } if (snowy) { g.fillStyle = "#fff"; g.fillRect(x - 15, y - 63, 8, 2); g.fillRect(x + 6, y - 67, 8, 2); } }
        else { const leaf = season === "fall" ? ["#d0702a", "#e0a030", "#b04a20"] : season === "spring" ? ["#7ac060", "#f0b0c8", "#90c870"] : ["#3f9a4a", "#2f8a3a", "#56ad55"]; for (const [dx, dy, r, k] of [[0, -62, 18, 0], [-12, -54, 13, 1], [12, -54, 13, 2], [0, -74, 11, 1]]) { g.fillStyle = leaf[k]; g.beginPath(); g.arc(x + dx, y + dy, r, 0, 7); g.fill(); } }
      } else {   // a round shrub in a pot, or flowers in spring and summer
        rr(x - 11, y - 12, 22, 14, 3, "#b06a40"); g.fillStyle = "#8a4a2a"; g.fillRect(x - 12, y - 13, 24, 3);
        g.fillStyle = snowy ? "#e8eef2" : season === "fall" ? "#b08a40" : "#4a9a48"; g.beginPath(); g.arc(x, y - 20, 11, 0, 7); g.fill();
        if (!snowy && (season === "spring" || season === "summer")) for (let k = 0; k < 5; k++) { g.fillStyle = ["#ff8ab0", "#ffd040", "#ffffff"][k % 3]; g.beginPath(); g.arc(x - 7 + k * 3.5, y - 24 + (k % 2) * 5, 2, 0, 7); g.fill(); }
      }
    }
  }
  // bus stops and subway entrances at the back of the sidewalk
  const SUBWAY_SIGN = { london: ["#d02030", "#1a3a8a", "UNDERGROUND"], nyc: ["#2a8a40", "#1a1a1a", "SUBWAY"], paris: ["#1a6a50", "#f0d060", "MÉTRO"], tokyo: ["#2a6ad0", "#ffffff", "METRO"], toronto: ["#d02030", "#ffffff", "TTC"], mexico: ["#f07820", "#ffffff", "METRO"], sydney: ["#f07820", "#ffffff", "TRAINS"] };
  function drawStop(sp, C) {
    const x = sp.x - camX, y = sideY() + SW() - 6; if (x < -80 || x > W + 80) return;   // at the curb, by the road
    if (sp.kind === "bus") {
      g.fillStyle = "#e8c020"; g.fillRect(x - 46, sideY() + SW(), 92, 5);   // yellow curb: bus stop, no parking
      g.fillStyle = "rgba(255,255,255,.75)"; g.font = "900 12px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("BUS STOP", x, roadTop() + 18);
      g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(x - 34, y - 2, 68, 5);
      g.fillStyle = "rgba(190,225,245,.55)"; g.fillRect(x - 30, y - 62, 52, 58); g.strokeStyle = "#5a6470"; g.lineWidth = 2; g.strokeRect(x - 30, y - 62, 52, 58); rr(x - 34, y - 68, 60, 7, 2, "#5a6470");
      rr(x - 24, y - 24, 40, 5, 2, "#7a5a3a"); g.fillStyle = "#5a6470"; g.fillRect(x - 22, y - 19, 3, 15); g.fillRect(x + 11, y - 19, 3, 15);
      for (let k = 0; k < (sp.waiting || 0); k++) drawKidFig(x - 16 + k * 14, y - 4, k === 1 ? .6 : .82, (sp.sid * 7 + k * 3) & 7, 0);   // people waiting for the bus
      g.fillStyle = "#555"; g.fillRect(x + 27, y - 82, 3, 82); g.fillStyle = "#1a6ad0"; g.beginPath(); g.arc(x + 28.5, y - 86, 11, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "900 8px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("BUS", x + 28.5, y - 83);
    } else {
      const [c1, c2, name] = SUBWAY_SIGN[C.id] || SUBWAY_SIGN.nyc;
      // a stairwell going down: dark opening, steps fading into the dark
      g.fillStyle = "#1a1a1e"; g.fillRect(x - 26, y - 10, 52, 14); for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(150,150,160,${.7 - k * .13})`; g.fillRect(x - 24, y - 9 + k * 2.6, 48, 1.4); }
      g.fillStyle = "#2a2a30"; g.fillRect(x - 28, y - 8, 56, 12); g.fillStyle = "#4a4a52"; for (let k = 0; k < 4; k++) g.fillRect(x - 26, y - 6 + k * 3, 52, 1.2);
      g.strokeStyle = "#3a3a40"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 30, y + 2); g.lineTo(x - 30, y - 26); g.lineTo(x + 30, y - 26); g.lineTo(x + 30, y + 2); g.stroke();
      g.fillStyle = "#3a3a40"; g.fillRect(x - 31, y - 56, 3, 30);
      if (C.id === "london") { g.strokeStyle = c1; g.lineWidth = 4; g.beginPath(); g.arc(x - 29.5, y - 62, 10, 0, 7); g.stroke(); rr(x - 52, y - 66, 45, 8, 1, c2); g.fillStyle = "#fff"; g.font = "800 5.5px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText(name, x - 29.5, y - 60); }
      else if (C.id === "nyc") { for (const dx of [-31, 31]) { g.fillStyle = "#3a3a40"; g.fillRect(x + dx - 1, y - 40, 2.5, 14); g.fillStyle = "#3ac060"; g.beginPath(); g.arc(x + dx, y - 44, 5, 0, 7); g.fill(); } rr(x - 22, y - 38, 44, 10, 2, c2); g.fillStyle = "#fff"; g.font = "800 7px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText(name, x, y - 30.5); }
      else { rr(x - 46, y - 70, 32, 16, 3, c1); g.fillStyle = c2; g.font = "900 7.5px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText(name, x - 30, y - 59); }
    }
  }
  // the photo for a coin lying on the sidewalk: the rare coin itself, or the everyday design (penny, nickel…) for pocket change
  const IMGS = {};
  function sidewalkImg(o) {
    let ph = null; if (o.coin) ph = photoFor(o.coin, o.face || "heads") || PHOTOS[o.coin.id];
    else if (o.change && o.change.kind) { const ct = D.changeTypeById[o.change.kind]; ph = ct && ct.photo && (PHOTOS[ct.photo] || PHOTOS_OTHER[ct.photo]); }
    if (!ph) return null; let im = IMGS[ph.src]; if (!im) { im = IMGS[ph.src] = new Image(); im.src = ph.src; } return im.complete && im.naturalWidth ? im : null;
  }
  // dog poo: tap it to hop over
  function drawPoo(po) {
    const x = po.x - camX, y = sideY() + SW() * .35 + 2; if (x < -40 || x > W + 40 || po.stepped) return;
    const kd = po.kind || "poo";
    if (kd !== "poo") {   // the other things in your way: a puddle, chewing gum, a banana peel, a road cone
      if (kd === "puddle") { g.fillStyle = "#6a9ad0"; g.beginPath(); g.ellipse(x, y, 16, 5, 0, 0, 7); g.fill(); g.fillStyle = "#a8d0f4"; g.beginPath(); g.ellipse(x - 4, y - 1, 6, 1.6, 0, 0, 7); g.fill(); }
      else if (kd === "gum") { g.fillStyle = "#f070b0"; g.beginPath(); g.ellipse(x, y, 8, 3.5, 0, 0, 7); g.fill(); g.fillStyle = "#ffb0d8"; g.fillRect(x - 3, y - 2, 3, 2); }
      else if (kd === "banana") { g.fillStyle = "#f8d020"; g.beginPath(); g.moveTo(x - 10, y - 2); g.quadraticCurveTo(x, y - 10, x + 10, y - 2); g.quadraticCurveTo(x, y - 4, x - 10, y - 2); g.fill(); g.fillRect(x - 2, y - 3, 4, 5); g.fillStyle = "#8a6a10"; g.fillRect(x - 11, y - 3, 2, 2); g.fillRect(x + 9, y - 3, 2, 2); }
      else { g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(x, y + 1, 10, 3, 0, 0, 7); g.fill(); g.fillStyle = "#e8601a"; g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x - 2, y - 22); g.lineTo(x + 2, y - 22); g.lineTo(x + 7, y); g.fill(); g.fillStyle = "#fff"; g.fillRect(x - 4.5, y - 12, 9, 4); g.fillStyle = "#c8501a"; g.fillRect(x - 10, y - 2, 20, 3); }
      if (!E.onboarded(P) && po.x - (camX + kidX()) > 0 && po.x - (camX + kidX()) < 220) { rr(x - 18, y - 46, 36, 18, 9, "#ffffff"); g.fillStyle = "#1a4a9a"; g.font = "900 11px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("HOP!", x, y - 33); }
      return;
    }
    g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(x, y + 1, 10, 3, 0, 0, 7); g.fill();
    for (const [dy, rx] of [[0, 9], [-4, 7], [-8, 5], [-11, 2.5]]) { g.fillStyle = "#6a4422"; g.beginPath(); g.ellipse(x, y + dy - 2, rx, 3.2, 0, 0, 7); g.fill(); }
    g.fillStyle = "#8a5a30"; g.beginPath(); g.ellipse(x - 2, y - 6, 3, 1.2, 0, 0, 7); g.fill();
    for (let k = 0; k < 2; k++) { const fx = x + Math.sin(t * 7 + k * 3) * 9, fy = y - 18 + Math.cos(t * 9 + k) * 5; g.fillStyle = "#222"; g.beginPath(); g.arc(fx, fy, 1.4, 0, 7); g.fill(); }   // flies
    if (!E.onboarded(P) && po.x - (camX + kidX()) > 0 && po.x - (camX + kidX()) < 220) { rr(x - 18, y - 46, 36, 18, 9, "#ffffff"); g.fillStyle = "#6a4422"; g.font = "900 11px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("HOP", x, y - 33); }
  }
  // a storyline character's face for the talk panel
  function drawPortrait(who) {
    const cv2 = $("portrait"); if (!cv2) return; const r = cv2.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1); cv2.width = r.width * d; cv2.height = r.height * d;
    const old = g; g = pixCtx(cv2, r.width, r.height, d); g.scale(d, d); const w = r.width, h = r.height;
    try {
      const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#f4ecdc"); bg.addColorStop(1, "#e0d0b0"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h * .62;
      if (who === "nickel") {   // the cat
        g.fillStyle = "#8a8a92"; g.beginPath(); g.ellipse(cx, cy + 22, 28, 20, 0, 0, 7); g.fill(); g.beginPath(); g.arc(cx, cy - 8, 22, 0, 7); g.fill();
        for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(cx + s2 * 8, cy - 24); g.lineTo(cx + s2 * 18, cy - 40); g.lineTo(cx + s2 * 22, cy - 18); g.fill(); g.fillStyle = "#3a8a3a"; g.beginPath(); g.ellipse(cx + s2 * 8, cy - 10, 3, 4, 0, 0, 7); g.fill(); g.fillStyle = "#8a8a92"; }
        g.fillStyle = "#e08090"; g.beginPath(); g.arc(cx, cy - 2, 2.5, 0, 7); g.fill(); g.fillStyle = "#5a3a20"; for (const s2 of [-1, 1]) { g.beginPath(); g.ellipse(cx + s2 * 14, cy + 40, 7, 4, 0, 0, 7); g.fill(); }   // muddy paws
      } else {
        const look = { pim: { shirt: "#f4f0e8", hair: "#cfcfcf", skin: "#f0c8a0" }, gus: { shirt: "#3a8a4a", hair: "#5a3a20", skin: "#c08a60" }, dot: { shirt: "#e88aa8", hair: "#2a1a10", skin: "#e8b890" }, juniper: { shirt: "#1f3f7a", hair: "#e0c060", skin: "#f0c8a0" } }[who] || { shirt: "#888", hair: "#333", skin: "#e8b890" };
        rr(cx - 34, cy + 6, 68, h - cy, 18, look.shirt); g.fillStyle = look.skin; g.beginPath(); g.arc(cx, cy - 16, 24, 0, 7); g.fill();
        rr(cx - 24, cy - 44, 48, 16, 8, look.hair); g.fillStyle = "#222"; g.fillRect(cx - 10, cy - 18, 4, 4); g.fillRect(cx + 6, cy - 18, 4, 4);
        g.strokeStyle = "#7a3a2a"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy - 6, 7, .2, Math.PI - .2); g.stroke();
        if (who === "pim") { g.strokeStyle = "#222"; g.lineWidth = 2; g.beginPath(); g.arc(cx - 8, cy - 16, 7, 0, 7); g.arc(cx + 8, cy - 16, 7, 0, 7); g.stroke(); g.fillStyle = "#c02030"; g.beginPath(); g.moveTo(cx, cy + 10); g.lineTo(cx - 12, cy + 4); g.lineTo(cx - 12, cy + 16); g.closePath(); g.moveTo(cx, cy + 10); g.lineTo(cx + 12, cy + 4); g.lineTo(cx + 12, cy + 16); g.fill(); }
        if (who === "gus") { g.fillStyle = "#2a6a3a"; g.fillRect(cx - 20, cy + 14, 8, h); g.fillRect(cx + 12, cy + 14, 8, h); g.strokeStyle = "#8a6a3a"; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 40, cy + 70); g.lineTo(cx + 46, cy - 20); g.stroke(); }
        if (who === "dot") { for (let k = 0; k < 7; k++) { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(cx - 26 + k * 9, cy + 12 + (k % 2) * 4, 2.5, 0, 7); g.fill(); } }
        if (who === "juniper") { rr(cx - 26, cy - 50, 52, 12, 4, "#1a2a5a"); g.fillStyle = "#e0b030"; g.fillRect(cx - 10, cy - 47, 20, 4); g.fillRect(cx + 12, cy + 18, 12, 4); }
      }
    } finally { g = old; }
  }
  // litter: no sparkle, just stuff on the ground
  function drawTrash(o, x, y) {
    const k = o.trash; g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(x + 1, y + 2, 8, 3, 0, 0, 7); g.fill();
    g.save(); g.translate(x, y); g.rotate(((o.oid * 37) % 60 - 30) / 60);
    if (k.id === "can") { rr(-8, -4, 16, 8, 3, k.look); g.fillStyle = "#d03030"; g.fillRect(-3, -4, 6, 8); g.fillStyle = "#888"; g.fillRect(7, -3, 2, 6); }
    else if (k.id === "bottle") { g.fillStyle = "rgba(150,200,235,.85)"; rr(-9, -3.5, 13, 7, 3, "rgba(150,200,235,.85)"); g.fillRect(4, -2, 4, 4); g.fillStyle = "#3080d0"; g.fillRect(8, -2.5, 2.5, 5); }
    else if (k.id === "paper") { g.fillStyle = k.look; g.beginPath(); for (let a = 0; a < 7; a++) { const rr2 = 5 + (a % 2) * 2; g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2 * .7); } g.fill(); g.strokeStyle = "#c8c4b8"; g.lineWidth = .8; g.stroke(); }
    else if (k.id === "straw") { g.fillStyle = k.look; g.fillRect(-9, -1, 18, 2.5); }
    else { g.fillStyle = k.look; g.beginPath(); g.moveTo(-8, -3); g.lineTo(-4, 0); g.lineTo(-8, 3); g.lineTo(8, 3); g.lineTo(4, 0); g.lineTo(8, -3); g.fill(); }
    g.restore();
  }
  // gag pickups look shiny too, until you pick them up
  function drawJunk(o, x, y) {
    const j = o.junk; g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(x + 1.5, y + 2, 7, 3, 0, 0, 7); g.fill();
    if (j.id === "bottlecap") { g.fillStyle = shade(j.look, -.2); g.beginPath(); g.ellipse(x, y + 1, 7, 3.4, 0, 0, 7); g.fill(); g.fillStyle = j.look; g.beginPath(); g.ellipse(x, y, 6, 2.8, 0, 0, 7); g.fill(); }
    else if (j.id === "shell") { g.fillStyle = j.look; g.beginPath(); g.arc(x, y, 6, Math.PI, 0); g.fill(); g.strokeStyle = shade(j.look, -.25); g.lineWidth = 1; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + k * 3, y - 5); g.stroke(); } }
    else if (j.id === "acorn") { g.fillStyle = "#8a5a2a"; g.beginPath(); g.ellipse(x, y - 2, 4, 5, 0, 0, 7); g.fill(); g.fillStyle = "#5a3a1a"; g.fillRect(x - 4, y - 7, 8, 3); }
    else if (j.id === "ticket") { rr(x - 7, y - 4, 14, 8, 2, j.look); g.fillStyle = "#fff"; g.fillRect(x - 1, y - 3, 2, 6); }
    else { g.fillStyle = shade(j.look, -.2); g.beginPath(); g.ellipse(x, y + 1, 6.5, 3, 0, 0, 7); g.fill(); g.fillStyle = j.look; g.beginPath(); g.ellipse(x, y, 6, 2.6, 0, 0, 7); g.fill(); if (j.id === "washer" || j.id === "button") { g.fillStyle = "rgba(0,0,0,.45)"; g.beginPath(); g.ellipse(x, y, 1.8, .9, 0, 0, 7); g.fill(); } }
  }
  // a coin hiding under a snow lump or a leaf pile: just a little glint now and then. Walk right up to it
  function drawHidden(o, x, y) {
    if (o.hidden === "ground") { g.fillStyle = "rgba(90,60,30,.55)"; g.beginPath(); g.ellipse(x, y + 1, 11, 4, 0, 0, 7); g.fill(); g.strokeStyle = "#7a2a1a"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 5, y - 4); g.lineTo(x + 5, y + 4); g.moveTo(x + 5, y - 4); g.lineTo(x - 5, y + 4); g.stroke(); const near = Math.abs(x - kidX()) < 120, bp = (t * (near ? 6 : 2) + o.oid) % 1; if (bp < .3) { g.strokeStyle = `rgba(80,200,255,${.8 - bp * 2})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 2, 6 + bp * 40, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } }   // an X where the detector beeps: faster as you get close
    else if (o.hidden === "snow") { g.fillStyle = "rgba(0,0,0,.12)"; g.beginPath(); g.ellipse(x + 2, y + 3, 13, 4, 0, 0, 7); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x, y, 13, 7, 0, Math.PI, 0); g.fill(); g.fillStyle = "#dfe8f0"; g.beginPath(); g.ellipse(x - 4, y - 1, 6, 3, 0, 0, 7); g.fill(); }
    else { for (let k = 0; k < 6; k++) { g.fillStyle = ["#d0602a", "#e8a030", "#a04020"][k % 3]; g.beginPath(); g.ellipse(x - 9 + k * 3.6, y - 2 + (k % 2) * 2, 6, 3, (k - 2.5) * .4, 0, 7); g.fill(); } }
    const tw = Math.sin(t * 2.5 + o.oid * 1.7); if (tw > .85) { g.strokeStyle = "#fff6c0"; g.lineWidth = 1.5; const s2 = 3 + (tw - .85) * 30; g.beginPath(); g.moveTo(x + 3, y - 9 - s2); g.lineTo(x + 3, y - 9 + s2); g.moveTo(x + 3 - s2, y - 9); g.lineTo(x + 3 + s2, y - 9); g.stroke(); }
    if (!E.onboarded(P) && x - kidX() > 0 && x - kidX() < E.reachFor(st, o) * .9) { rr(x - 25, y - 44, 50, 20, 9, "#ffffff"); g.fillStyle = "#3a6ab0"; g.font = "900 12px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("DIG!", x, y - 30); }
  }
  const light = () => { const d = E.dayLength(st.world); return Math.max(0, 1 - Math.max(0, st.world.dayT - d * .7) / (d * .3)); };
  // mix two #rrggbb colours
  const mix = (a, b, k) => { const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = p(a), B2 = p(b); return "#" + A.map((v, i) => Math.round(v + (B2[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
  function draw() {
    // zooming into the vending machine (or back out of it)
    if (zoomAnim && zoomAnim.dir === "in" && st.mode !== "vending") zoomAnim = null;   // left some other way: no stuck zoom
    if (zoomAnim) { const u0 = (performance.now() - zoomAnim.t0) / ZOOM_MS; if (u0 >= 1 && zoomAnim.dir === "out") zoomAnim = null; else { const u = Math.min(1, zoomAnim.dir === "in" ? u0 : 1 - u0), e = u * u * (3 - 2 * u), z = 1 + 5 * e; g.translate(zoomAnim.x + (W / 2 - zoomAnim.x) * e, zoomAnim.y + (H * .45 - zoomAnim.y) * e); g.scale(z, z); g.translate(-zoomAnim.x, -zoomAnim.y); } }   // the machine slides to the middle as it fills the screen
    const C = city(), L = light(), dayLen = E.dayLength(st.world), f = Math.min(1, st.world.dayT / dayLen);
    const wx = st.world.weather, season = st.world.season, wet = wx === "rain" || wx === "snow", year = E.yearOf(P);
    const snowy = !C.warm && (wx === "snow" || (season === "winter" && !C.warm));
    const skyTop = wet ? mix(C.sky[0], "#8a96a6", .65) : C.sky[0], skyBot = wet ? mix(C.sky[1], "#c4ccd6", .6) : C.sky[1];
    const dawn = wet ? 0 : Math.max(0, 1 - f / .22);   // the first part of the day: a pink and gold sky that fades to blue
    const sky = g.createLinearGradient(0, 0, 0, H * .6); sky.addColorStop(0, L > .5 ? mix(skyTop, "#b9a4e0", dawn * .75) : "#ff8a5a"); sky.addColorStop(.6, L > .5 ? mix(skyBot, "#ffc4d0", dawn * .85) : "#ffb070"); sky.addColorStop(1, L > .5 ? mix(skyBot, "#ffe6a8", dawn) : "#ffd08a");
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    // the sun crosses the sky as the day goes on
    const sx = W * (.1 + .8 * f), sy = H * (.12 + .28 * Math.pow(Math.abs(f - .45) * 2, 2));
    if (!wet) { g.fillStyle = "rgba(255,240,170,.35)"; g.beginPath(); g.arc(sx, sy, season === "summer" ? 36 : 30, 0, 7); g.fill(); g.fillStyle = L <= .5 ? "#ff8a40" : dawn > .2 ? "#ffc070" : mix("#ffe27a", "#fffbe0", Math.max(0, 1 - Math.abs(f - .45) / .2)); g.beginPath(); g.arc(sx, sy, (season === "summer" ? 22 : 18) * (dawn > .2 || L <= .5 ? 1.25 : 1), 0, 7); g.fill(); }
    // clouds drift slowly; grey and thick on wet days
    g.fillStyle = wet ? "rgba(150,158,170,.92)" : "rgba(255,255,255,.85)";
    for (let k = 0; k < (wet ? 7 : 4); k++) { const cx = ((k * 260 - camX * .15 - t * 6) % (W + 300) + W + 300) % (W + 300) - 150, cy = H * (.1 + .08 * (k % 3)); for (const [dx, dy, r] of [[0, 0, 16], [18, -6, 20], [38, 0, 15], [20, 6, 14]]) { g.beginPath(); g.arc(cx + dx, cy + dy, r, 0, 7); g.fill(); } }
    const base = H * .55, first = Math.floor(camX * E.PARALLAX / LOT) - 1;
    // far hills for depth
    // the city's real skyline sits behind the hills, scaled so the tallest tower fits under the top bar; it drifts slowly and repeats
    if (SKYLINES[C.id]) { const sc = Math.min(1, (base - 30 - H * .06) / 290), span = 760 * sc, sx0 = W * .5 - (camX * .06) % span;
      for (let cx = sx0 - span * Math.ceil(W / span); cx < W + span; cx += span) drawSkyline(C.id, cx, base - 30, L, sc, year); }
    g.fillStyle = shade(C.grass, -.08); g.beginPath(); g.moveTo(0, base); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, base - 40 - 22 * Math.sin((x + camX * .25) / 90)); g.lineTo(W, base); g.fill();
    if (C.sea) { g.fillStyle = "#3aa0e0"; g.fillRect(0, base - 60, W, 60); g.fillStyle = "#ffffff"; for (let x = -((camX * .2 + t * 20) % 40); x < W; x += 40) { g.beginPath(); g.arc(x, base - 4, 8, Math.PI, 0); g.fill(); } }
    if (!SKYLINES[C.id] && C.landmark) drawLandmark(C.landmark, W * .72 - (camX * .08) % (W * 1.6), base);
    for (const c of st.world.crossings) drawCrossingFar(c);
    const streetLots = new Set(st.world.crossings.map((c) => c.lot));   // a side street runs here instead of a house
    for (let i = Math.max(0, first); i < first + W / LOT + 3; i++) if (!streetLots.has(i)) drawBuilding(i, i * LOT - camX * E.PARALLAX, base);
    if (dawn > 0) { const mg = g.createLinearGradient(0, base - 90, 0, base + 6); mg.addColorStop(0, "rgba(255,236,226,0)"); mg.addColorStop(1, `rgba(255,236,226,${dawn * .6})`); g.fillStyle = mg; g.fillRect(0, base - 90, W, 96); }   // morning mist low over the houses
    // grass with flowers (sand at the beach)
    // the grass follows the season: snow in winter, golden in fall, extra flowers in spring
    const grass = C.place && C.id === "beach" ? C.grass : snowy ? "#eef3f7" : season === "fall" ? mix(C.grass, "#c8a040", .45) : C.grass;
    g.fillStyle = grass; g.fillRect(0, base, W, sideY() - base); g.fillStyle = shade(grass, -.12); g.fillRect(0, base, W, 4);
    const dots = snowy ? 0 : season === "spring" ? 55 : 30, dotCols = season === "fall" ? ["#d0602a", "#e8a030", "#a04020"] : season === "spring" ? ["#ffffff", "#ff8ab0", "#ffb0d0", "#ffd040"] : ["#ffffff", "#ffd040", "#ff8ab0"];
    for (let k = 0; k < dots; k++) { const fx = ((k * 97 - camX) % (W + 40) + W + 40) % (W + 40) - 20, fy = base + 10 + (k * 37) % Math.max(8, sideY() - base - 16); g.fillStyle = dotCols[k % dotCols.length]; g.beginPath(); g.arc(fx, fy, season === "fall" ? 3 : 2, 0, 7); g.fill(); }
    drawPaths(C, snowy);
    // holiday lights strung along the street in winter
    if (season === "winter") { const y0 = base - 6; g.strokeStyle = "#333"; g.lineWidth = 1; g.beginPath(); for (let x = -((camX * E.PARALLAX) % 120); x < W + 120; x += 120) { g.moveTo(x, y0 - 60); g.quadraticCurveTo(x + 60, y0 - 30, x + 120, y0 - 60); } g.stroke();
      for (let x = -((camX * E.PARALLAX) % 120), k = 0; x < W + 120; x += 120) for (let j = 1; j < 6; j++, k++) { const u = j / 6, lx = x + 120 * u, ly = y0 - 60 + 60 * u * (1 - u); g.fillStyle = ["#ff4040", "#40d060", "#ffd040", "#40a0ff"][(k + Math.floor(t * 2)) % 4]; g.beginPath(); g.arc(lx, ly + 3, 3, 0, 7); g.fill(); } }
    // sidewalk tiles and curb
    const sw = SW(); g.fillStyle = C.walk; g.fillRect(0, sideY(), W, sw);
    g.fillStyle = shade(C.walk, .25); g.fillRect(0, sideY(), W, 3);
    drawPave(C, sideY(), sw);
    g.fillStyle = "#9a978f"; g.fillRect(0, sideY() + sw, W, 6); g.fillStyle = "#c8c5bd"; g.fillRect(0, sideY() + sw, W, 2);
    drawSidewalkTexture(C, season, snowy);
    drawLamps(year, L);
    // puddles in the rain, snow drifts in the snow
    if (wx === "rain") for (let k = 0; k < 5; k++) { const px = ((k * 233 - camX) % (W + 200) + W + 200) % (W + 200) - 100, py = sideY() + sw * (.3 + .15 * (k % 3)); g.fillStyle = "rgba(120,150,190,.45)"; g.beginPath(); g.ellipse(px, py, 34, 6, 0, 0, 7); g.fill(); g.strokeStyle = `rgba(255,255,255,${.3 + .3 * Math.sin(t * 6 + k)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(px + 6, py, 8 + (t * 20 + k * 7) % 14, 2, 0, 0, 7); g.stroke(); }
    if (snowy) for (let k = 0; k < 7; k++) { const px = ((k * 181 - camX) % (W + 200) + W + 200) % (W + 200) - 100; g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.ellipse(px, sideY() + 2, 40, 7, 0, Math.PI, 0); g.fill(); g.beginPath(); g.ellipse(px + 30, sideY() + sw - 2, 26, 5, 0, Math.PI, 0); g.fill(); }
    // road
    g.fillStyle = "#4a4a50"; g.fillRect(0, sideY() + sw + 6, W, H);
    { const rt = sideY() + sw + 6; g.fillStyle = "rgba(255,255,255,.75)"; g.fillRect(0, rt + 4, W, 2); g.fillStyle = "rgba(0,0,0,.08)"; for (let k2 = 0; k2 < 40; k2++) { const ax = ((k2 * 137 - camX) % (W + 40) + W + 40) % (W + 40) - 20, ay = rt + 10 + (k2 * 53) % Math.max(10, H - rt - 16); g.fillRect(ax, ay, 3 + (k2 % 3), 2); } }   // edge line, asphalt grit
    if (C.quiet) { const midY = (laneY(false) + laneY(true)) / 2 - 4; g.fillStyle = shade(C.grass, -.05); g.fillRect(0, sideY() + sw + 6, W, midY - (sideY() + sw + 6)); g.fillStyle = "#9a978f"; g.fillRect(0, midY - 4, W, 5); }   // home town: a small one-lane street
    else for (let x = -(camX % 60); x < W; x += 60) rr(x, (laneY(false) + laneY(true)) / 2 - 8, 30, 3, 1.5, "#f0d040");
    for (const c of st.world.crossings) drawCrossing(c);
    for (const v of st.world.cars.filter((v) => v.dir < 0)) drawVehicle(v);   // far lane first, near lane in front
    for (const v of st.world.cars.filter((v) => v.dir > 0)) drawVehicle(v);
    for (const m of st.world.machines) drawMachine(m);
    for (const sp of st.world.stops || []) drawStop(sp, C);
    // coins on the sidewalk. New players get TAP! labels and glowing rare coins; after that you have to spot them yourself
    const newbie = !E.onboarded(P);
    for (const o of st.world.onWalk) {
      if (o.got) continue; const x = o.x - camX; if (x < -30 || x > W + 30) continue;
      if (o.trash) { drawTrash(o, x, coinY(o)); continue; }
      if (o.key) { drawKey(o, x, coinY(o)); glint(x, coinY(o) - 3, o.oid, 2.5, 6); continue; }
      if (o.junk) { drawJunk(o, x, coinY(o)); glint(x + 2, coinY(o) - 3, o.oid, newbie ? 2.5 : 5 + o.oid % 4, newbie ? 5 : 3.5); continue; }
      if (o.hidden) { drawHidden(o, x, coinY(o)); continue; }
      const m = METAL[(o.coin || o.change).metal], y = coinY(o), r = coinR(o) * (newbie ? 1 : .66 * (.78 + (hsh(o.oid * 3 + 1) % 100) / 100 * .4)), rare = o.coin && o.coin.r >= 3;
      g.save(); if (!newbie) g.globalAlpha = .55;   // small and dull, like a real coin on a real sidewalk: watch for the glint
      if (rare && newbie) { g.fillStyle = `rgba(255,215,80,${.25 + .2 * Math.sin(t * 4 + o.oid)})`; g.beginPath(); g.ellipse(x, y, r * 2.2, r, 0, 0, 7); g.fill(); }
      g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(x + 1.5, y + 2, r, r * .45, 0, 0, 7); g.fill();
      g.fillStyle = m[2]; g.beginPath(); g.ellipse(x, y + 1, r, r * .45, 0, 0, 7); g.fill();
      const im = sidewalkImg(o);
      if (im) { g.save(); g.beginPath(); g.ellipse(x, y, r, r * .45, 0, 0, 7); g.clip(); g.drawImage(im, x - r, y - r * .45, r * 2, r * .9); g.restore(); g.strokeStyle = m[2]; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r, r * .45, 0, 0, 7); g.stroke(); }   // the real coin, lying on the ground
      else { g.fillStyle = m[1]; g.beginPath(); g.ellipse(x, y, r, r * .45, 0, 0, 7); g.fill(); g.fillStyle = m[0]; g.beginPath(); g.ellipse(x - r * .2, y - 1, r * .55, r * .2, 0, 0, 7); g.fill(); }
      g.restore();
      if (newbie) { if (rare) shimmer(x, y, 16, o.oid, .8); glint(x + 2, y - 3, o.oid, 2, 6); } else if (rare || hsh(o.oid * 11 + 5) % 3 === 0) { const q = (t + o.oid * 1.37) % 3; if (q < .4) { const a2 = Math.sin(q / .4 * Math.PI); g.fillStyle = `rgba(255,250,210,${.55 * a2})`; g.beginPath(); g.arc(x, y - 1, 11, 0, 7); g.fill(); } glint(x + 1, y - 2, o.oid, 3, rare ? 7 : 6); }
      if (newbie && x - kidX() > 10 && x - kidX() < E.reachFor(st, o) * .9) { rr(x - 21, y - 46, 42, 20, 9, "#ffffff"); g.fillStyle = "#b0750a"; g.font = "900 12px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("TAP!", x, y - 32); }
    }
    for (const p of st.world.people) drawPerson(p);
    if (st.world.target != null && st.world.walking) { const tx = st.world.target - camX, ty = sideY() + 10 + (st.world.laneTarget != null ? st.world.laneTarget : .5) * LH() + 2, pulse = 1 + Math.sin(t * 6) * .15; g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 2.5; g.beginPath(); g.ellipse(tx, ty, 14 * pulse, 5 * pulse, 0, 0, 7); g.stroke(); }   // where you're walking to
    for (const po of st.world.poos || []) drawPoo(po);
    for (const a of st.world.animals) drawPet(a);
    if (st.world.story) drawStory(st.world.story);
    if (st.world.thief) drawThief(st.world.thief);
    // at the curb: looking both ways, or waiting for the walk sign
    if (st.world.waitCid && st.mode === "walk") { const bx = kidX() + 10, by = kidY() - 104, wait = st.world.crossings.some((c) => c.cid === st.world.waitCid && E.carNear(st, c)), look = st.world.dayT < (st.world.lookUntil || 0);
      rr(bx - 4, by - 4, 100, 34, 14, "#ffffff"); g.font = "800 12px Nunito, ui-rounded, system-ui"; g.textAlign = "left";
      if (wait) { g.fillStyle = "#e04030"; g.beginPath(); g.arc(bx + 14, by + 13, 10, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillRect(bx + 9, by + 8, 10, 10); g.fillStyle = "#222"; g.fillText("Wait…", bx + 30, by + 18); }
      else { const lr = Math.floor(t * 3) % 2; g.fillStyle = look ? "#888" : "#30a050"; g.beginPath(); g.arc(bx + 14, by + 13, 10, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(bx + 14, by + 8, 2.5, 0, 7); g.fill(); g.fillRect(bx + 12.5, by + 10, 3, 7); g.fillStyle = "#222"; g.fillText(look ? (lr ? "look right" : "look left") : "Walk!", bx + 30, by + 18); } }
    // riding home: the car or bus pulls up, you get in, it drives off and brings you back; walking and subways fade
    const ta = tripAnim ? (performance.now() - tripAnim.t0) / 1800 : 9; if (ta >= 1) tripAnim = null;
    const riding = ta < 1 && (tripAnim.by === "car" || tripAnim.by === "bus");
    const inDoor = drawDoorAnim();
    const hp = (st.world.poos || []).find((po) => po.hopped && Math.abs(po.x - (camX + kidX())) < 22), hopY = hp ? -Math.cos((po2 => (po2.x - (camX + kidX())) / 22 * Math.PI / 2)(hp)) * 16 : 0;   // a little jump over the poo
    const inside = SHOPS.includes(st.mode);   // you're inside the shop: you're not also standing on the street
    const atMachine = st.mode === "vending" || (zoomAnim && performance.now() - zoomAnim.t0 < ZOOM_MS);   // you've stepped up to the machine: don't stand in front of it
    if (!inDoor && !inside && !atMachine && !(riding && ta > .35 && ta < .8)) {   // the kid, at their spot across the sidewalk, facing the way they walk; legs go faster in a burst
      // the stride: its phase moves on by speed × time each frame (multiplying a changing speed by the total time made the legs jump about)
      const bw = st.world.walking ? E.burst(st.world) : 0, dts = Math.max(0, Math.min(.1, st.t - (stride.t || st.t))); stride.t = st.t; if (st.world.walking) stride.ph += dts * (7 + 4 * bw); else stride.ph = 0;
      const legs = st.world.walking ? Math.sin(stride.ph) * (3 + 2 * bw) : 0;
      g.save(); g.translate(Math.round(kidX() / 2) * 2, Math.round((kidY() + hopY) / 2) * 2); if (st.world.dir === -1) g.scale(-1, 1); drawKid(0, 0, legs); g.restore(); }
    if (riding) { const u = ta < .35 ? ta / .35 : ta < .55 ? 1 : 1 + (ta - .55) / .45 * 2.5, vx = (st.world.camX + kidX() + 10) - (1 - Math.min(u, 1)) * W * .8 + Math.max(0, u - 1) * W * .6;
      drawVehicle({ x: vx, dir: 1, speed: 0, col: tripAnim.by === "bus" ? "#1a6ad0" : E.inCar(P) ? "#d03030" : "#f8c800", taxi: tripAnim.by === "car" && !E.inCar(P), bus: tripAnim.by === "bus" }); }
    else if (ta < 1) { g.fillStyle = `rgba(10,10,20,${Math.sin(ta * Math.PI) * .85})`; g.fillRect(0, 0, W, H); }
    if (ta > .3 && ta < .85) {   // you're at home (or the hotel) emptying your pockets
      const a = Math.sin((ta - .3) / .55 * Math.PI), pw = Math.min(W - 40, 320), ph = 180, px = (W - pw) / 2, py = H * .28;
      g.save(); g.globalAlpha = a; rr(px - 4, py - 4, pw + 8, ph + 34, 16, "#ffffff"); g.save(); g.beginPath(); g.roundRect(px, py, pw, ph, 12); g.clip(); g.translate(px, py); drawPlaceScene(pw, ph, false); g.restore();
      g.fillStyle = "#1d1d1a"; g.font = "800 13px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText(P.city === "home" ? "Home: emptying your pockets" : "Your hotel: emptying your pockets", W / 2, py + ph + 20); g.restore();
    }
    // stinky after stepping in poo: green stink lines and flies around you
    if (E.stinky(st) && !inside && !inDoor) { const sx = kidX(), sy = kidY() - 70; g.strokeStyle = "rgba(110,160,40,.75)"; g.lineWidth = 2.5; for (let k = 0; k < 3; k++) { const ox = sx - 12 + k * 12, ph = t * 3 + k; g.beginPath(); for (let j = 0; j <= 10; j++) { const yy = sy + 10 - j * 3 - (t * 18 % 10); g.lineTo(ox + Math.sin(ph + j * .7) * 4, yy); } g.stroke(); }
      for (let k = 0; k < 3; k++) { g.fillStyle = "#222"; g.beginPath(); g.arc(sx + Math.sin(t * 6 + k * 2) * 20, sy + 30 + Math.cos(t * 8 + k) * 18, 1.6, 0, 7); g.fill(); } }
    if (wx === "rain" && P && P.items.umbrella && !E.inCar(P) && !inside && !inDoor) {   // held in the kid's hand: the pole runs up beside the head, the canopy sits over it
      const f = st.world.dir === -1 ? -1 : 1, hx = kidX() + 13 * f, hy = kidY() - 26, cx = kidX() + 4 * f, cy = kidY() - 84;
      g.strokeStyle = "#333"; g.lineWidth = 2; g.beginPath(); g.moveTo(hx, hy + 4); g.lineTo(hx, cy); g.stroke(); g.beginPath(); g.arc(hx - 3 * f, hy + 4, 3, 0, Math.PI); g.stroke();
      g.fillStyle = "#e04060"; g.beginPath(); g.arc(cx, cy, 32, Math.PI, 0); g.fill(); g.fillStyle = "#ffffff"; for (const dx of [-16, 16]) { g.beginPath(); g.moveTo(cx, cy - 32); g.quadraticCurveTo(cx + dx * .7, cy - 20, cx + dx, cy); g.lineTo(cx + dx * .6, cy); g.fill(); }
      g.fillStyle = "#c03050"; for (let k = -2; k <= 2; k++) { g.beginPath(); g.arc(cx + k * 13, cy, 6.5, 0, Math.PI); g.fill(); } }
    // at a door: a bubble that says tap
    const door = st.world.door; if (door && door !== "crossing" && st.mode === "walk") { const d = doorSpot(door); if (d) { shimmer(d.x, d.y, d.r, 7, 1); if (newbie) { rr(d.x - 20, d.y - d.r - 26, 40, 18, 9, "#ffffff"); g.fillStyle = "#1f7a3a"; g.font = "900 11px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText("TAP", d.x, d.y - d.r - 13); } } }
    for (const p of pops) { const a = 1 - (t - p.t0) / 1.4; if (a <= 0) continue; g.globalAlpha = a; if (p.heart) { heart(p.x - camX, sideY() + SW() * .35 - 50 - (t - p.t0) * 30, 7, "#e0405a"); g.globalAlpha = 1; continue; } g.font = "900 18px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "#ffffff"; g.strokeText(p.s, p.x - camX, coinY(p) - 10 - (t - p.t0) * 40); g.fillStyle = p.c || "#1f7a3a"; g.fillText(p.s, p.x - camX, coinY(p) - 10 - (t - p.t0) * 40); g.globalAlpha = 1; }
    // falling things: rain, snow, autumn leaves, spring petals
    if (wx === "rain") { g.strokeStyle = "rgba(200,215,235,.6)"; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k < 90; k++) { const rx = ((k * 53.7 + t * 60) % (W + 40)) - 20, ry = ((k * 97.3 + t * 620) % (H + 40)) - 20; g.moveTo(rx, ry); g.lineTo(rx - 4, ry + 14); } g.stroke(); g.fillStyle = "rgba(60,70,90,.12)"; g.fillRect(0, 0, W, H); }
    else if (wx === "snow" && !C.warm) { g.fillStyle = "rgba(255,255,255,.9)"; for (let k = 0; k < 80; k++) { const ry = ((k * 71.1 + t * 45 * (1 + (k % 3) * .3)) % (H + 20)) - 10, rx = ((k * 53.7 - camX * .3) % W + W) % W + Math.sin(t + k) * 12; g.beginPath(); g.arc(rx, ry, 1.5 + (k % 3), 0, 7); g.fill(); } }
    else if (season === "fall" || season === "spring") { const n = season === "fall" ? (wx === "wind" ? 26 : 10) : 8, gust = wx === "wind" ? 160 : 40; for (let k = 0; k < n; k++) { const ry = ((k * 89.3 + t * 35) % (H * .8)), rx = ((k * 131.7 - t * gust - camX * .2) % (W + 40) + W + 40) % (W + 40) - 20; g.save(); g.translate(rx, ry); g.rotate(t * 3 + k); g.fillStyle = season === "fall" ? ["#d0602a", "#e8a030", "#a04020"][k % 3] : "#ffc0d8"; g.beginPath(); g.ellipse(0, 0, season === "fall" ? 6 : 4, season === "fall" ? 3 : 2.5, 0, 0, 7); g.fill(); g.restore(); } }
    // old times look like old photos
    if (year < D.NOW) { g.fillStyle = year < 1910 ? "rgba(150,105,50,.28)" : year < 1940 ? "rgba(140,110,70,.2)" : year < 1970 ? "rgba(255,190,110,.12)" : "rgba(255,80,200,.06)"; g.fillRect(0, 0, W, H); }
    if (L < 1) { g.fillStyle = `rgba(20,10,60,${(1 - L) * .38})`; g.fillRect(0, 0, W, H); }
    drawPopups();
    if (window.CW_NOHUD) { homeHit = []; return; }   // pictures of the street alone (blind review: no day, year or goal on screen)
    // top bar: day badge, daylight left, power-ups
    rr(10, 10, 62, 24, 12, "rgba(0,0,0,.45)"); g.fillStyle = "#fff"; g.font = "900 13px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText(`Day ${P ? P.day : 1}`, 41, 26);
    // season, weather and (in the past) the year
    const yl = year < D.NOW ? String(year) : ""; g.font = "900 13px Nunito, ui-rounded, system-ui"; const bw = 30 + (yl ? g.measureText(yl).width + 6 : 0);
    rr(78, 10, bw, 24, 12, year < D.NOW ? "rgba(110,70,20,.75)" : "rgba(0,0,0,.45)"); icon(wx, 93, 21); if (yl) { g.fillStyle = "#fff"; g.textAlign = "left"; g.fillText(yl, 106, 26); g.textAlign = "center"; }
    const bar0 = 86 + bw; rr(bar0, 16, W - bar0 - 12, 12, 6, "rgba(0,0,0,.35)"); rr(bar0, 16, Math.max(12, (W - bar0 - 12) * (1 - f)), 12, 6, L > .3 ? "#ffd040" : "#ff7a40");
    // pockets: tap the meter (or the big bubble when they're full) to run home and empty them
    homeHit = []; const T = st.world.today, cap = E.capacity(P), full = T.carry > cap - 8, fr = Math.min(1, T.carry / cap), pw = 92, px0 = W - pw - 10;
    rr(px0, 38, pw, 26, 13, full ? "#d03030" : "rgba(0,0,0,.45)"); icon("bag", px0 + 14, 51);
    rr(px0 + 26, 47, pw - 36, 8, 4, "rgba(255,255,255,.25)"); if (fr > 0) rr(px0 + 26, 47, Math.max(8, (pw - 36) * fr), 8, 4, fr > .9 ? "#ff6050" : fr > .7 ? "#ffb040" : "#7ad07a");
    if (T.carry > 0) homeHit.push({ x: px0 - 6, y: 32, w: pw + 12, h: 38 });
    if (full && st.mode === "walk") { const lbl = P.city === "home" ? "Pockets full — tap to go home" : "Pockets full — tap to go to the hotel", bob = Math.sin(t * 5) * 3; g.font = "900 16px Nunito, ui-rounded, system-ui"; const bw2 = Math.min(W - 20, g.measureText(lbl).width + 30), bx3 = (W - bw2) / 2, by3 = H * .3 + bob;
      rr(bx3, by3, bw2, 44, 22, "#d03030"); g.fillStyle = "#fff"; g.fillText(lbl, W / 2, by3 + 28); homeHit.push({ x: bx3, y: by3 - 6, w: bw2, h: 56 }); }
    if (P.story && !P.story.finished) {   // the goal: big, with a progress bar
      const ch = E.arcOf(P).chapters[P.story.ch], gs = E.goalState(P), txt = goalText(ch.goal), prog = gs && gs.need > 1 ? `${gs.have}/${gs.need}` : "", fs = Math.round(Math.min(20, Math.max(15, W / 32)));
      g.font = `900 ${fs}px Nunito, ui-rounded, system-ui`; const tw3 = Math.min(W - 24, Math.max(220, g.measureText(txt + "   " + prog).width + 34)), gy = H - fs * 3.2;
      rr(12, gy, tw3, fs * 2.7, 14, "rgba(20,20,30,.78)"); g.fillStyle = "#ffd85a"; g.font = `800 ${Math.round(fs * .62)}px Nunito, ui-rounded, system-ui`; g.textAlign = "left"; g.fillText("GOAL · " + ch.title.toUpperCase(), 26, gy + fs * .85, tw3 - 30);
      g.fillStyle = "#ffffff"; g.font = `900 ${fs}px Nunito, ui-rounded, system-ui`; g.fillText(txt, 26, gy + fs * 1.9, tw3 - 90); if (prog) { g.textAlign = "right"; g.fillText(prog, 12 + tw3 - 14, gy + fs * 1.9); g.textAlign = "left"; }
      if (gs && gs.need > 1) { rr(26, gy + fs * 2.2, tw3 - 40, 4, 2, "rgba(255,255,255,.2)"); rr(26, gy + fs * 2.2, Math.max(4, (tw3 - 40) * gs.have / gs.need), 4, 2, "#7ad07a"); } }
    { const phx = W - 92 - 10 - 40, phy = 36; rr(phx, phy, 32, 30, 10, "rgba(0,0,0,.45)"); rr(phx + 10, phy + 4, 12, 22, 3, "#f4f4f4"); g.fillStyle = "#2a6fd6"; g.fillRect(phx + 11.5, phy + 6.5, 9, 15); g.fillStyle = "#222"; g.beginPath(); g.arc(phx + 16, phy + 24, 1.2, 0, 7); g.fill();
      if (unreadTexts()) { g.fillStyle = "#e0302a"; g.beginPath(); g.arc(phx + 27, phy + 6, 6, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "900 9px Nunito, ui-rounded, system-ui"; g.textAlign = "center"; g.fillText(String(unreadTexts()), phx + 27, phy + 9); }
      phoneHit = { x: phx - 4, y: phy - 4, w: 40, h: 38 }; }
    { const ds = E.dailyState(P); if (ds) { const lbl = ds.done ? "⭐ done!" : `⭐ ${ds.have}/${ds.need}`; g.font = "900 12px Nunito, ui-rounded, system-ui"; const dw = g.measureText(lbl).width + 16; rr(10, 70, dw, 22, 8, ds.done ? "rgba(30,120,60,.85)" : "rgba(0,0,0,.45)"); g.fillStyle = "#fff"; g.textAlign = "left"; g.fillText(lbl, 18, 85); dailyHit = { x: 6, y: 66, w: dw + 8, h: 30 }; } else dailyHit = null; }   // today's challenge: a small counter under the day badge (tap it for the phone)
    let bx = 12; const B = st.world.boost;
    if (E.stinky(st)) { const left = Math.ceil(st.world.stinkUntil - st.world.dayT); rr(bx - 2, 40, 96, 24, 8, "rgba(90,130,30,.85)"); g.fillStyle = "#fff"; g.font = "800 12px Nunito, ui-rounded, system-ui"; g.textAlign = "left"; g.fillText(`Stinky! ${left}s`, bx + 6, 56); bx += 102; }
    for (const [on, ic] of [[(st.world.snacks || {}).soda, "soda"], [(st.world.snacks || {}).coffee, "coffee"], [st.world.rest > 0, "rest"], [B.time > 0, "juice"], [B.lucky > 1, "lucky"], [B.reach > 1, "magnet"]]) if (on) { rr(bx - 2, 40, 24, 24, 8, "rgba(0,0,0,.45)"); icon(ic, bx + 10, 52); bx += 28; }
  }

  $("snd").onclick = (e) => { e.stopPropagation(); Sound.toggle(); infoKey = ""; renderInfo(); };
  function drawNight() {
    const hc = $("homecv"), r = hc.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1); hc.width = r.width * d; hc.height = r.height * d;
    const hg = pixCtx(hc, r.width, r.height, d); hg.scale(d, d);
    const sky = hg.createLinearGradient(0, 0, 0, r.height); sky.addColorStop(0, "#1a1a4a"); sky.addColorStop(1, "#5a4a8a"); hg.fillStyle = sky; hg.fillRect(0, 0, r.width, r.height);
    hg.fillStyle = "#fff"; for (let i = 0; i < 30; i++) hg.fillRect((i * 97) % r.width, (i * 53) % (r.height * .5), 2, 2);
    hg.fillStyle = "#f8f0c0"; hg.beginPath(); hg.arc(r.width - 40, 34, 16, 0, 7); hg.fill(); hg.fillStyle = "#2f6a3a"; hg.fillRect(0, r.height - 30, r.width, 30);
    const old = g, oldP = P; g = hg; P = me(); try { drawPlaceScene(r.width, r.height, true); } finally { g = old; P = oldP; }
  }
  function drawCloset() {
    const hc = $("closetcv"), r = hc.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1); hc.width = r.width * d; hc.height = r.height * d;
    const hg = pixCtx(hc, r.width, r.height, d); hg.scale(d, d); const gr = hg.createLinearGradient(0, 0, 0, r.height); gr.addColorStop(0, "#f4ecdc"); gr.addColorStop(1, "#e0d4bc"); hg.fillStyle = gr; hg.fillRect(0, 0, r.width, r.height);
    hg.fillStyle = "#c8b898"; hg.fillRect(0, r.height - 20, r.width, 20);
    const old = g, oldP = P; g = hg; P = me(); try { drawKid(r.width / 2, r.height - 18, 0, 1.6); } finally { g = old; P = oldP; }
  }
  // the robot: a player named Robot, Autopilot or Automaton plays by itself. Slow enough to watch; talk stays up long enough to read
  let robotT = 0, robotMode = "walk";
  const ROBOT_LOOK = { talk: 1800, card: 2800, shop: 2200, store: 2200, airport: 2200, booth: 2200, vending: 1600, night: 3000, hospital: 2500, trip: 1800 };   // ms to look at a new screen
  const ROBOT_STEP = { talk: 2600, card: 1500, shop: 1600, store: 1600, vending: 1000, airport: 1600, booth: 1600, night: 1800, trip: 1500 };   // ms between taps on it
  // autopilot keeps the screen on (Screen Wake Lock: iPad Safari 16.4+, Chrome). The browser drops the lock when the page is hidden, so take it again on return
  let wakeLock = null, wakeWant = false;
  async function keepAwake(on) {
    wakeWant = on;
    try { if (on && !wakeLock && navigator.wakeLock && document.visibilityState === "visible") { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => { wakeLock = null; }); }
      else if (!on && wakeLock) { const l = wakeLock; wakeLock = null; await l.release(); } } catch (_) { wakeLock = null; }
  }
  document.addEventListener("visibilitychange", () => { if (wakeWant && document.visibilityState === "visible") keepAwake(true); });
  // a pop-up or door/zoom animation still playing (finished ones may linger as objects, so go by their clocks)
  function animBusy() { const n = performance.now(); return !!((tripAnim && n - tripAnim.t0 < 1800) || (hitAnim && n - hitAnim.t0 < 1400) || (travelAnim && n - travelAnim.t0 < 1900) || (doorAnim && n - doorAnim.t0 < DOOR_MS) || (zoomAnim && n - zoomAnim.t0 < ZOOM_MS)); }
  function robot(now) {
    const p = me(), bot = E.isRobot(p); $("robotbadge") && $("robotbadge").classList.toggle("on", bot); if (bot !== wakeWant) keepAwake(bot); if (!bot || now < robotT) return;
    if (animBusy() || now < uxHoldUntil) return;
    // a new screen stays up long enough to see what's on it before the robot does anything there; then it acts at a reading pace
    if (st.mode !== robotMode) { robotMode = st.mode; if (st.mode !== "walk") { robotT = now + (ROBOT_LOOK[st.mode] || 1500) / FAST; return; } }
    const a = E.botStep(st); if (!a) return; robotT = now + (st.mode === "walk" ? (a.type === "ENTER" ? 600 : 120) : ROBOT_STEP[st.mode] || 1100) / FAST; act(a);
  }
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000) * FAST; last = now;   // ?cwfast=4 runs the world 4× (for the UX runner)
    if (!$("walk").classList.contains("on") || !st.world) return;
    if (!W) resize();
    act({ type: "TICK", dt }); maybeNudge(); robot(now);
    P = me(); camX = st.world.camX; t = st.t;
    drawPixelFrame();
  }
  requestAnimationFrame(frame);
  // ===== touch: hold anywhere to walk; quick tap on a coin, a pet, a pickpocket, or (at a door) anywhere to use it =====
  // ===== touch: just tap the screen =====
  // tap the street: start walking (tap again to stop). Hold: walk while you hold. Tap a coin, a pet, a pickpocket, the shimmering
  // door or machine you're at, or the bag meter to use it. Tap yourself to see your stuff.
  const TAP_MS = 300; let press = null;
  const startWalk = (dir = 1) => { if (st.mode === "walk" && st.world && !st.world.walking) act({ type: "WALK", on: true, dir }); };
  const stopWalk = () => { if (st.mode === "walk" && st.world && st.world.walking) act({ type: "WALK", on: false }); };
  const release = () => {
    if (!press) return; const quick = performance.now() - press.t0 < TAP_MS; if (press.timer) clearTimeout(press.timer);
    if (press.door) { if (quick && st.mode === "walk" && st.world.door === press.door) act({ type: "ENTER" }); else stopWalk(); }
    else if (!quick) stopWalk();                 // held: stop when you let go
    else if (press.wasWalking) stopWalk();       // a tap while walking stops you
    else act(Object.assign({ type: "WALK_TO", x: press.x }, press.lane != null ? { lane: press.lane } : {}));   // a tap while standing: walk to that spot, either way and across the sidewalk (stopping at the curb if a street is in the way)
    press = null;
  };
  addEventListener("pointerup", release); addEventListener("pointercancel", release);
  addEventListener("keydown", (e) => { if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && st.mode === "walk" && !st.world.walking) act({ type: "WALK", on: true, dir: e.key === "ArrowLeft" ? -1 : 1 }); if ((e.key === "Enter" || e.key === " ") && st.mode === "walk" && st.world.door) act({ type: "ENTER" }); });
  addEventListener("keyup", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") stopWalk(); });
  // on-screen arrows: hold to walk that way, let go to stop; and a separate button for your stuff (inventory)
  { let arrowDir = 0;
    const go = (dir) => { if (st.mode !== "walk" || !st.world) return; arrowDir = dir; act({ type: "WALK", on: true, dir }); };
    const stop = () => { if (!arrowDir) return; arrowDir = 0; stopWalk(); };
    for (const [id, dir] of [["arrowL", -1], ["arrowR", 1]]) {
      const b = $(id); if (!b) continue;
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (_) {} go(dir); });
      b.addEventListener("pointerup", stop); b.addEventListener("pointercancel", stop); b.addEventListener("lostpointercapture", stop);
      b.addEventListener("contextmenu", (e) => e.preventDefault());
      b.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); go(dir); } });
      b.addEventListener("keyup", (e) => { if (e.key === "Enter" || e.key === " ") stop(); });
    }
    const inv = $("invbtn"); if (inv) inv.addEventListener("click", () => { if (st.mode === "walk") { stopWalk(); showTab("life"); } });
  }
  cv.addEventListener("pointerdown", (e) => {
    e.preventDefault(); if (st.mode !== "walk") return;
    const r = cv.getBoundingClientRect(), sx = (e.clientX - r.left) / Z, y = (e.clientY - r.top) / Z, x = sx + camX;
    if (tripAnim && performance.now() - tripAnim.t0 < 1800) return;   // riding home: wait
    if ((hitAnim && performance.now() - hitAnim.t0 < 1400) || (travelAnim && performance.now() - travelAnim.t0 < 1900)) return;
    if (dailyHit && sx >= dailyHit.x && sx <= dailyHit.x + dailyHit.w && y >= dailyHit.y && y <= dailyHit.y + dailyHit.h) { openPhone(); return; }
    if (phoneHit && sx >= phoneHit.x && sx <= phoneHit.x + phoneHit.w && y >= phoneHit.y && y <= phoneHit.y + phoneHit.h) { openPhone(); return; }
    if (homeHit.some((b) => sx >= b.x && sx <= b.x + b.w && y >= b.y && y <= b.y + b.h)) { stopWalk(); act({ type: "OPEN_TRIP" }); return; }
    const th = st.world.thief; if (th && th.state === "sneak" && Math.abs(th.x - x) < 60 && y > sideY() - 110 && y < sideY() + H * .14) { act({ type: "SHOO" }); return; }
    // coins come first: a dog standing next to a coin (it probably sniffed it out) never steals the tap
    const hit = st.world.onWalk.filter((o) => !o.got && Math.abs(o.x - x) < 30 && Math.abs(coinY(o) - y) < 30).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    if (hit) { act({ type: "TAP_COIN", oid: hit.oid }); return; }
    const poo = (st.world.poos || []).find((po) => !po.stepped && !po.hopped && Math.abs(po.x - x) < 26 && Math.abs(sideY() + SW() * .35 - y) < 34); if (poo) { act({ type: "HOP", pid: poo.pid }); return; }
    const pet = st.world.animals.filter((a) => Math.abs(a.x - x) < 34 && y > sideY() - 30 && y < sideY() + SW() * .7).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    if (pet) { act({ type: "PET", aid: pet.aid }); return; }
    // the shimmering door or machine you're standing at: a quick tap goes in, holding walks on past
    const d = st.world.door && doorSpot(st.world.door);
    if (d && Math.hypot(sx - d.x, y - d.y) < d.r + 24) { press = { door: st.world.door, t0: performance.now() }; press.timer = setTimeout(() => { if (press) { press.door = null; press.wasWalking = true; startWalk(); } }, TAP_MS); return; }
    if (Math.abs(sx - kidX()) < 22 && y > kidY() - 72 && y < kidY() + 4) { stopWalk(); return; }   // tapping yourself just stops you; your stuff has its own button (#invbtn)
    const dir = sx < kidX() - 10 ? -1 : 1;   // hold to the left of the kid to walk left
    press = { door: null, t0: performance.now(), wasWalking: st.world.walking, x, lane: laneAt(y), dir }; if (!press.wasWalking) press.timer = setTimeout(() => { if (press) { press.walked = true; startWalk(press.dir); } }, TAP_MS);
  });
  // people notice fancy kids
  setInterval(() => { const P = me(); if (!P || !st.world || !st.world.people.length) return; const fancy = ["crown", "tophat", "suit", "sportscar", "car", "chain"].some((i) => P.items[i]); if (fancy && Math.random() < .5) { const q = st.world.people[Math.floor(Math.random() * st.world.people.length)]; q.say = ["Fancy!", "Love the hat!", "Nice ride!", "So posh!"][Math.floor(Math.random() * 4)]; q.sayT = st.t; } }, 4000);

  // ================= tabs =================
  function showTab(v) { document.querySelectorAll(".view").forEach((x) => x.classList.toggle("on", x.id === v)); document.querySelectorAll("nav button").forEach((x) => x.setAttribute("aria-selected", String(x.dataset.v === v))); if (v === "walk") resize(); }
  // menus: "Back to the street", "My stuff", "Rare coin guide"
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-back],[data-go]"); if (!b) return; showTab(b.dataset.go || "walk"); });
  sheet.addEventListener("click", (e) => { if (e.target === sheet && (st.mode === "card" || st.mode === "shop" || st.mode === "store" || st.mode === "airport" || st.mode === "booth" || st.mode === "vending" || st.mode === "closet")) act({ type: st.mode === "card" ? "CLOSE" : "LEAVE" }); });

  // ================= start =================
  $("credits").innerHTML = "Photos: Wikimedia Commons. " + (window.PHOTO_CREDITS || "");
  resize(); version++; sync();
  (async () => {
    try { db = window.claude && await window.claude.use("db"); } catch (_) { db = null; }
    if (!db) return;
    if (kit) kit.replies((text) => sendText("maker", text));
    db.collection("players").onSnapshot((s) => { for (const d of s.docs) { const v = d.data(); if (v && v.name) act({ type: "REMOTE_PLAYER", id: d.id, doc: v }); } }, () => {});
  })();
  if (/[?&]cwdebug\b/.test(location.search)) window.__cw = { log: uxLog, zoom: () => Z, phoneSpot: () => phoneHit && { x: phoneHit.x * Z, y: phoneHit.y * Z, w: phoneHit.w * Z, h: phoneHit.h * Z },   /* positions are handed out in screen points (the street is drawn Z times bigger on phones) */ busy: animBusy, kidOnStreet: () => !SHOPS.includes(st.mode) && !(doorAnim && performance.now() - doorAnim.t0 < DOOR_MS), E, st, act, get mode() { return st.mode; }, spot() { const d = st.world && st.world.door && doorSpot(st.world.door); return d ? { x: d.x * Z, y: d.y * Z } : null; }, kid() { return { x: kidX() * Z, y: (kidY() - 30) * Z }; } };
})();
