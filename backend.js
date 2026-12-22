/* MCREZIL CASE WORLD - backend layer.
   GitHub Pages is static hosting, so the "backend" is this data module
   plus browser storage. Edit prices, fees and WHATSAPP below. */
const DB = (() => {
  const WHATSAPP = "256746622284";   // all orders go here (0746622284)
  const PAY_NUMBER = "0784886719";   // online payment number

  const SIZES = [
    { id: "small",  name: "Small Case",  price: 25000, note: "Fits phones, small gadgets and documents" },
    { id: "medium", name: "Medium Case", price: 45000, note: "Fits tablets, cameras and everyday gear" },
    { id: "large",  name: "Large Case",  price: 75000, note: "Fits laptops, tools and travel items" }
  ];

  // Delivery fee (UGX) and estimated days per region
  const REGIONS = {
    Kampala:  { fee: 5000,  days: "Same day" },
    Central:  { fee: 10000, days: "1 day" },
    Eastern:  { fee: 15000, days: "1-2 days" },
    Western:  { fee: 18000, days: "2 days" },
    Northern: { fee: 22000, days: "2-3 days" }
  };

  const RAW = {
    Kampala: "Kampala,Wakiso",
    Central: "Buikwe,Bukomansimbi,Butambala,Buvuma,Gomba,Kalangala,Kalungu,Kasanda,Kayunga,Kiboga,Kyankwanzi,Kyotera,Luweero,Lwengo,Lyantonde,Masaka,Mityana,Mpigi,Mubende,Mukono,Nakaseke,Nakasongola,Rakai,Sembabule",
    Eastern: "Amuria,Budaka,Bududa,Bugiri,Bugweri,Bukedea,Bukwa,Bulambuli,Busia,Butaleja,Butebo,Buyende,Iganga,Jinja,Kaberamaido,Kalaki,Kaliro,Kamuli,Kapchorwa,Kapelebyong,Katakwi,Kibuku,Kumi,Kween,Luuka,Manafwa,Mayuge,Mbale,Namayingo,Namisindwa,Namutumba,Ngora,Pallisa,Serere,Sironko,Soroti,Tororo",
    Western: "Buhweju,Buliisa,Bundibugyo,Bunyangabu,Bushenyi,Hoima,Ibanda,Isingiro,Kabale,Kabarole,Kagadi,Kakumiro,Kamwenge,Kanungu,Kasese,Kazo,Kibaale,Kikuube,Kiruhura,Kiryandongo,Kisoro,Kitagwenda,Kyegegwa,Kyenjojo,Masindi,Mbarara,Mitooma,Ntoroko,Ntungamo,Rubanda,Rubirizi,Rukiga,Rukungiri,Rwampara,Sheema",
    Northern: "Abim,Adjumani,Agago,Alebtong,Amolatar,Amudat,Amuru,Apac,Arua,Dokolo,Gulu,Kaabong,Karenga,Kitgum,Koboko,Kole,Kotido,Kwania,Lamwo,Lira,Madi-Okollo,Maracha,Moroto,Moyo,Nabilatuk,Nakapiripirit,Napak,Nebbi,Nwoya,Obongi,Omoro,Otuke,Oyam,Pader,Pakwach,Terego,Yumbe,Zombo"
  };

  const DISTRICTS = Object.entries(RAW)
    .flatMap(([region, list]) => list.split(",").map(name => ({ name, region, ...REGIONS[region] })))
    .sort((a, b) => a.name.localeCompare(b.name));

  // Business details shown on the site. Edit these.
  const BUSINESS = {
    phone: "0746 622 284", email: "hello@example.com", hours: "Mon-Sat, 8am to 6pm",
    payment: "Mobile Money or cash on delivery", location: "Kampala, Uganda",
    whatsapp: "https://wa.me/256746622284",
    facebook: "", instagram: "", tiktok: ""
  };

  // Recent cases for sale. Put photos in the images/ folder and edit this list.
  // size must be small, medium or large. Set stock:false to show "Sold out".
  const PRODUCTS = [
    { title: "Black hard-shell case",  size: "large",  img: "images/case-1.jpg", stock: true },
    { title: "Red travel case",        size: "medium", img: "images/case-2.jpg", stock: true },
    { title: "Yellow pocket case",     size: "small",  img: "images/case-3.jpg", stock: true },
    { title: "Green work case",        size: "medium", img: "images/case-4.jpg", stock: true },
    { title: "Grey document case",     size: "small",  img: "images/case-5.jpg", stock: false },
    { title: "Heavy-duty large case",  size: "large",  img: "images/case-6.jpg", stock: true }
  ];

  // Villages load on demand from data/villages/<District>.json
  // Each file is a list of strings like "Kisenyi I, Kisenyi Parish, Makindye"
  const vcache = {};
  async function villages(district) {
    if (vcache[district]) return vcache[district];
    try {
      const r = await fetch("data/villages/" + encodeURIComponent(district) + ".json");
      if (!r.ok) throw new Error("none");
      vcache[district] = await r.json();
    } catch (e) { vcache[district] = []; }
    return vcache[district];
  }

  const KEY = "mcrezil_orders_v1";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const write = list => { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; } };

  return {
    WHATSAPP, PAY_NUMBER, SIZES, REGIONS, DISTRICTS, BUSINESS, PRODUCTS, villages,
    searchDistricts(q) {
      q = q.trim().toLowerCase();
      if (!q) return [];
      return DISTRICTS.filter(d => d.name.toLowerCase().includes(q) || d.region.toLowerCase() === q)
        .sort((a, b) => (b.name.toLowerCase().startsWith(q)) - (a.name.toLowerCase().startsWith(q)));
    },
    findDistrict: n => DISTRICTS.find(d => d.name.toLowerCase() === String(n).trim().toLowerCase()),
    price: id => SIZES.find(s => s.id === id).price,
    saveOrder(order) {
      const list = read();
      order.id = "MCW-" + Date.now().toString(36).toUpperCase();
      order.date = new Date().toISOString();
      list.push(order);
      return write(list) ? order : null;
    },
    orders: read,
    clearOrders() { write([]); },
    ordersCSV() {
      const rows = [["Order", "Date", "Name", "Phone", "District", "Address", "Items", "Total UGX"]];
      read().forEach(o => rows.push([o.id, o.date, o.name, o.phone, o.district, o.address,
        o.items.map(i => i.qty + "x " + i.id).join(" + "), o.total]));
      return rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\n");
    }
  };
})();
