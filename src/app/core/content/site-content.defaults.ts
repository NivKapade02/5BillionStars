import { STAY_PRICING } from '../../shared/constants/stay-pricing';
import { GALLERY_PHOTOS } from './gallery-photos';
import { CAMPSITE_SEARCH_FAQS } from '../seo/campsite-search-faqs';
function dish(name: string, file: string, category: string, label: string, description: string, price: number | null = null) { return {name,alt:name,category,label,description,price,vegetarian: label !== 'Non-vegetarian' && label !== 'Contains egg',image:'/images/restaurant/'+file,badge:name.startsWith('Unlimited')?'Unlimited':category==='Thalis'?'Thali':label}; }
export const DEFAULT_BANNER_SLIDES = [
    { src: '/images/banner/gazebo.webp', label: 'Lake-view gazebo' },
    { src: '/images/banner/sunset.webp', label: 'Sunset over Pawana Lake' },
    { src: '/images/banner/garden.webp', label: 'lakeview tents and gardens' },
    { src: '/images/banner/lakeview-tent.webp', label: 'lakeview tent at dusk' },
    { src: '/images/banner/cottages-at-night.webp', label: 'Illuminated cottages at night' },
    { src: '/images/stargazing-telescope.webp', label: 'Your night under 5 billion stars' }
  ];
export const DEFAULT_STAYS_STAYS = [
    {
      name: 'Tent Stay', heading: 'Tent Stay', capacity: '2-3 people', preference: 'Tent Stay (2-3 people)',
      bathroomNote: '',
      price: STAY_PRICING.tent,
      image: 'images/stay-options/tent-lake-front.webp', alt: 'Open green tent with bedding overlooking Pawana Lake and the hills',
      tagline: 'A little adventure. A sky full of stars.',
      description: 'Slow down by the lake, settle into your cosy tent, and let the outdoors become your favourite escape.',
      amenities: ['Bed area', 'Blankets', 'Foam sheet', 'Bedsheet', 'Pillows', 'Bags area'],
      details: [
        { image: 'images/stay-options/tent-bed.webp', alt: 'Bedding and pillows inside the tent' },
        { image: 'images/stay-options/tent-stay.webp', alt: 'A tent overlooking Pawana Lake at sunset' },
        { image: 'images/stay-options/tent-view.webp', alt: 'Lake and hills viewed from inside a tent' }
      ]
    },
    {
      name: 'Cottage Stay', heading: 'A-frame Cottage Stay', capacity: '4-5 people', preference: 'Cottage Stay (4-5 people)',
      bathroomNote: 'Toilets beside the cottages; not attached inside.',
      price: STAY_PRICING.cottage,
      image: 'images/stay-options/cottage-stay.webp', alt: 'A-frame cottage exterior in daylight',
      tagline: 'Golden evenings. Cosy nights. Beautiful mornings.',
      description: 'Make room for togetherness in a charming A-frame cottage, with warm lights and space to unwind after sunset.',
      amenities: ['King-size bed area', 'Warm lights', 'Charging point', 'Mattress & bedsheet', 'Blanket & pillows', 'Triangle lights'],
      details: [
        { image: 'images/stay-options/cottage-night-row.webp', alt: 'Cottages glowing with warm triangle lights at night' },
        { image: 'images/stay-options/cottage-bed.webp', alt: 'Bedding and pillows inside a cottage' },
        { image: 'images/stay-options/cottage-sunset.webp', alt: 'Sunset viewed through a cottage doorway' }
      ]
    }
  ];
export const DEFAULT_GALLERY_SCENES = [
    { title: 'A little closer to nature.', description: 'Slow down by Pawana Lake. Wander through garden paths, take in the hills and make time for a lakeview sunset.', explore: 'Garden paths, lake views and quiet corners around the campsite.', stay: 'Wake up to the lake in a cosy tent or cottage.', tone: 'lake' },
    { title: 'Evenings worth staying for.', description: 'Watch the sky change colour, gather beneath the lights and settle into an evening under the stars.', explore: 'Sunset seating, glowing gardens and evenings around the campfire.', stay: 'Make a night of it with an overnight lakeview stay.', tone: 'sunset' },
    { title: 'Better when shared.', description: 'Bring your favourite people for outdoor games, homemade meals and relaxed moments together.', explore: 'Room to play, time to unwind and moments with your group.', stay: 'Choose tents or cottages to suit your group.', tone: 'garden' }
  ];
export const DEFAULT_GALLERY_ALLMEDIA = GALLERY_PHOTOS.map(item => ({ ...item, category: item.category ?? '', smallSrc: item.smallSrc ?? item.src, poster: item.poster ?? item.thumbnail }));
export const DEFAULT_RESTAURANT_MENU = [
    dish('Unlimited Veg Thali', 'veg-thali.webp', 'Thalis', 'Vegetarian', 'A hearty vegetarian meal, full of homemade flavour.', 300),
    dish('Unlimited Chicken Thali', 'chicken-thali.webp?v=6acf9fa7', 'Thalis', 'Non-vegetarian', 'A hearty chicken meal with local flavours and homemade masalas.', 350),
    dish('Mutton Thali', 'mutton-thali.webp', 'Thalis', 'Non-vegetarian', 'A comforting mutton meal with traditional accompaniments.'),
    dish('Paneer Masala', 'paneer-masala.webp', 'Vegetarian', 'Vegetarian', 'Paneer in a rich, aromatic masala gravy.'),
    dish('Shev Bhaji', 'shev-bhaji.webp', 'Vegetarian', 'Vegetarian', 'A local favourite with shev and a flavourful gravy.'),
    dish('Pithal Bhakari', 'pithal-bhakari.webp?v=a0ee4d8d', 'Vegetarian', 'Vegetarian', 'Traditional pithal paired with rustic bhakari.'),
    dish('Puran Poli', 'puran-poli.webp', 'Vegetarian', 'Vegetarian', 'A sweet Maharashtrian favourite to savour.'),
    dish('Chicken Curry', 'chicken.webp', 'Non-vegetarian', 'Non-vegetarian', 'Chicken cooked in a hearty, spiced gravy.'),
    dish('Mutton Bhakari', 'mutton-bhakari.webp', 'Non-vegetarian', 'Non-vegetarian', 'A rustic pairing of mutton and traditional bhakari.'),
    dish('Fish Fry', 'fish-fry.webp', 'Non-vegetarian', 'Non-vegetarian', 'Spiced fish, fried until golden.'),
    dish('Egg Curry', 'egg-curry.webp', 'Non-vegetarian', 'Contains egg', 'Eggs in a warming, flavourful curry.'),
    dish('Boiled Eggs', 'boils-egg.webp?v=ccb1bff9', 'Breakfast & bites', 'Contains egg', 'Simply boiled eggs for a light, satisfying bite.'),
    dish('Anda Bhurji', 'anda-bhurji.webp?v=fdaebfa0', 'Breakfast & bites', 'Contains egg', 'Scrambled eggs tossed with vegetables and spices.'),
    dish('Egg  Omelette', 'egg-paratha.webp?v=1e4d34ab', 'Breakfast & bites', 'Contains egg', 'A satisfying paratha with an egg filling.'),
    dish('Misal Pav', 'misal-pav.webp', 'Breakfast & bites', 'Vegetarian', 'Spicy misal served with soft pav.'),
    dish('Poha', 'poha.webp?v=2aff4efe', 'Breakfast & bites', 'Vegetarian', 'Light, comforting poha for a fresh start.'),
    dish('Rava Upma', 'rava-upama.webp', 'Breakfast & bites', 'Vegetarian', 'A warm, savoury breakfast favourite.'),
    dish('Rava', 'rava.webp', 'Breakfast & bites', 'Vegetarian', 'A comforting sweet rava preparation.'),
    dish('Puri Bhaji', 'puribhaji.webp?v=7e064304', 'Breakfast & bites', 'Vegetarian', 'Puris served with a flavourful vegetable bhaji.'),
    dish('Batata Pakoda(Bhaji)', 'batata-pakoda.webp?v=7c3a1e19', 'Breakfast & bites', 'Vegetarian', 'Golden potato fritters for a relaxed snack.'),
    dish('Onion Pakoda(Bhaji)', 'onion-pakoda.webp', 'Breakfast & bites', 'Vegetarian', 'Crisp onion fritters to enjoy with your tea.'),
    dish('Masala Maggi', 'masala-maggi.webp', 'Breakfast & bites', 'Vegetarian', 'A warm bowl of noodles with masala flavour.'),
    dish('Sandwich', 'sandwitch.webp?v=03d9519b', 'Breakfast & bites', 'Vegetarian', 'A comforting sandwich for a quick bite.'),
    dish('Chicken Barbecue', 'chicken-bbq.webp', 'Barbecue', 'Non-vegetarian', 'Spiced chicken grilled for an evening at camp.'),
    dish('Paneer Barbecue', 'paneer-bbq.jpg', 'Barbecue', 'Vegetarian', 'Paneer and vegetables grilled on skewers.'),
    dish('Masala Chai', 'masala-chai.webp', 'Drinks', 'Hot drinks', 'A warming cup of tea with aromatic spices.'),
    dish('Coffee', 'coffee.webp', 'Drinks', 'Hot drinks', 'A comforting coffee to sip by the lake.'),
    dish('Lemon Juice', 'lemon-juice.webp', 'Drinks', 'Refreshments', 'A refreshing lemon drink to enjoy by the lake.'),
    dish('Milk', 'milk.webp', 'Drinks', 'Dairy', 'A comforting glass of milk.'),
    dish('Cold Drinks', 'cold-drinks.webp?v=f6a92f8b', 'Drinks', 'Refreshments', 'A chilled drink to refresh your day. Ask about available options.')
  ];
export const DEFAULT_SCHEDULE_DAYS = [
    { label: 'Day One', subtitle: 'Arrive, explore & unwind', icon: 'bi-sunset', events: [
      { step: '01', time: '4:00 PM', datetime: '16:00', title: 'Welcome to the Campsite', description: 'Settle into your stay, breathe in the fresh air, and explore the nature around you.', image: '/images/camping/lakeview-tents.jpg', alt: 'Tents beside the lake at our campsite', icon: 'bi-tree', points: ['Get your tent and explore the campsite', 'Enjoy indoor and outdoor games'] },
      { step: '02', time: '5:00 PM', datetime: '17:00', title: 'Welcome Tea & Snacks', description: 'A warm welcome, a tasty bite, and a golden-hour view worth slowing down for.', image: '/images/camping/sunset-gazebo.jpg', alt: 'Golden-hour views from the campsite gazebo', icon: 'bi-cup-hot', points: ['Welcome tea and evening snacks', 'Sunset views and nature photography'] },
      { step: '03', time: '8:00 PM', datetime: '20:00', title: 'BBQ, Campfire & DJ Music', description: 'Gather around the campfire, enjoy smoky barbecue, and dance under the stars.', image: '/images/gallery/bonfire.jpg', alt: 'An evening around the campfire', icon: 'bi-fire', meals: [{ title: 'Veg BBQ', description: 'Paneer, potato, capsicum & salad', vegetarian: true }, { title: 'Non-veg BBQ', description: 'Chicken & salad', vegetarian: false }] },
      { step: '04', time: '10:00 PM', datetime: '22:00', title: 'Unlimited Dinner', description: 'Come together for a hearty dinner after an evening of music and memories.', image: '/images/camping/group-dining.jpg', alt: 'Guests sharing a meal at the campsite', icon: 'bi-basket', meals: [{ title: 'Vegetarian', description: 'Mix veg, dal, rice, chapati or rice bhakari, papad, pickle, sweet & salad', vegetarian: true }, { title: 'Non-vegetarian', description: 'Gravy chicken, dry chicken, rice, chapati or rice bhakari, papad, sweet & salad', vegetarian: false }] }
    ] },
    { label: 'Next Morning', subtitle: 'Wake up to nature', icon: 'bi-sunrise', events: [
      { step: '05', time: '9:30 AM', datetime: '09:30', title: 'Morning Bliss', description: 'Start the day with morning tea and poha, fresh air, and a few more beautiful moments together.', image: '/images/camping/lake-and-tikona.jpg', alt: 'Lake and hills surrounding the campsite', icon: 'bi-cup-hot', points: ['Morning tea & poha', 'Relax and make lasting memories'] },
      { step: '06', time: '11:00 AM', datetime: '11:00', title: 'Check out with Memories', description: 'Enjoy the surrounding trails and capture your favourite nature photographs before heading home.', image: '/images/camping/garden-path.jpg', alt: 'A garden path through the campsite', icon: 'bi-camera', points: ['Explore nearby trails and nature', 'Take home photographs and happy memories'] }
    ] }
  ];
export const DEFAULT_GAMES_GAMES = ([
    { name: 'Cricket', file: 'cricket.webp?v=64816f06', type: 'Outdoor' },
    { name: 'Volleyball', file: 'volleyball.webp', type: 'Outdoor' },
    { name: 'Football', file: 'football.webp', type: 'Outdoor' },
    { name: 'Badminton', file: 'badminton.webp', type: 'Outdoor' },
    { name: 'Dart', file: 'dart.webp', type: 'Outdoor' },
    { name: 'Basketball', file: 'basketball.webp', type: 'Outdoor' },
    { name: 'Rope Pull', file: 'rope-pull.webp', type: 'Outdoor' },
    { name: 'Carrom', file: 'carrom.webp', type: 'Indoor' },
    { name: 'Chess', file: 'chess.webp', type: 'Indoor' },
    { name: 'Ludo', file: 'ludo.webp', type: 'Indoor' },
    { name: 'Cards', file: 'cards.webp', type: 'Indoor' },
    { name: 'UNO Cards', file: 'uno.webp', type: 'Indoor' },
    { name: 'Jenga', file: 'zenga.webp', type: 'Indoor' }
  ]).map(item => ({...item, alt: item.name}));
export const DEFAULT_ENTERTAINMENT_EXPERIENCES = ([
    { name: 'Movie nights', image: 'saiyaara.webp?v=c3bc8998', alt: 'Saiyaara movie preview', icon: 'bi-film', title: 'A movie. A big screen. A sky full of stars.', description: 'Settle in with your favourite people and enjoy a movie on our campsite projector and screen.', label: 'Cinema at camp' },
    { name: 'Live cricket', image: 'cricket.webp?v=a8cdadd0', alt: 'Cricket screening preview', icon: 'bi-broadcast', title: 'Big matches deserve a big screen.', description: 'Catch the cricket action on our projector screen and share every boundary, wicket and cheer with your group.', label: 'Cheer together' },
    { name: 'Karaoke', image: 'karaoke.webp?v=545fd15f', alt: 'Karaoke singalong preview', icon: 'bi-mic', title: 'Your favourite songs. Your turn in the spotlight.', description: 'Follow the lyrics on the big screen, pick a favourite and turn the evening into a campsite singalong.', label: 'Sing together' }
  ]).map(item => ({...item, alt: item.name}));
export const DEFAULT_NEARBY_STARGAZINGTARGETS = ([
    { name: 'Jupiter', category: 'Planets', image: 'jupiter.webp', description: 'Explore Jupiter and its moons through the telescope.' },
    { name: 'Saturn', category: 'Planets', image: 'saturn.webp', description: "Discover Saturn and its remarkable ring system." },
    { name: 'Venus', category: 'Planets', image: 'venus.webp', description: 'Look for the crescent phases of our bright planetary neighbour.' },
    { name: 'Pleiades (M45)', category: 'Deep-Sky Objects', image: 'plediam45.webp', description: 'Discover the bright stars of the Pleiades star cluster.' },
    { name: 'Orion Nebula (M42)', category: 'Deep-Sky Objects', image: 'm42.webp', description: 'Explore the Orion Nebula, a vast cloud of gas and dust where stars form.' },
    { name: 'Andromeda Galaxy (M31)', category: 'Deep-Sky Objects', image: 'andromeda.webp', description: 'Look beyond the Milky Way toward the distant Andromeda Galaxy.' },
    { name: 'Daytime Terrestrial Targets', category: 'Daytime Viewing', image: 'birds.webp', description: 'Birds, distant mountain ranges, ships, and wildlife during daylight hours.' },
    { name: 'Sahyadri Mountains', category: 'Daytime Viewing', image: 'sahyadri.webp', description: 'Explore the ridgelines and mountain scenery of the Sahyadri range during daylight hours.' },
    { name: 'Tikona Fort', category: 'Daytime Viewing', image: 'tikona.webp', description: 'Take a closer look at Tikona Fort and the surrounding hills during daylight hours.' }
  ]).map(item => ({...item, alt: item.name}));
export const DEFAULT_NEARBY_PLACES = ([
    { name: 'Pawana Lake', image: 'pawanalake.webp', location: 'Pawana, Pune', query: 'Pawna Lake Maharashtra', travelTime: '5–15 min' },
    { name: 'Tikona Fort (Vitandgad)', image: 'tikona.webp', location: 'Tikonapeth , Pune', query: 'Tikona Fort (Vitandgad)', travelTime: '5–15 min', trek: true },
    { name: 'Boating', image: 'saiboatingclub.avif', location: 'Sai Ganesh Boating Club, Hadshi', query: 'Sai Ganesh Boating Club Hadshi', travelTime: '10–15 min', externalActivity: true },
    { name: 'Kayaking', image: 'pawanakayaking.jpg', location: 'Pawana Lake', query: 'Pawana Kayaking', travelTime: '10–15 min', externalActivity: true },
    { name: 'Hadshi Adventure Park', image: 'hadashi_advanture.jpg', location: 'Hadshi, Mulshi', query: 'Hadshi Adventure Park', travelTime: '15–25 min',externalActivity: true },
    { name: 'Tung Fort (Kathingad)', image: 'tungifort.webp', location: 'Tung, Maval', query: 'Tung Fort Maharashtra', travelTime: '60–90 min', trek: true },
    { name: 'Lohagad Fort', image: 'lohagad.webp', location: 'Lonavala, Pune', query: 'Lohagad Fort Maharashtra', travelTime: '45–60 min', trek: true },
    { name: 'Visapur Fort', image: 'visapurfort.webp', location: 'Maval, Pune', query: 'Visapur Fort Maharashtra', travelTime: '45–60 min', trek: true },
    { name: 'Morgiri Fort', image: 'morgirifort.webp', location: 'Maval, Pune', query: 'Morgiri Fort Maharashtra', travelTime: '30–45 min', trek: true },
    { name: 'Bedse Caves', image: 'bedsecave.webp', location: 'Bedse, Maval', query: 'Bedse Caves Maharashtra', travelTime: '35–50 min' },
    { name: 'Wagheshwar Temple', image: 'wagheshwar.webp', location: 'Pawana Lake, Maval', query: 'Wagheshwar Temple Pawna Lake', travelTime: '30–45 min' },
    { name: 'Sant Darshan Museum', image: 'Sant Musuem Dindi.webp', location: 'Hadshi, Mulshi', query: 'Sant Darshan Museum Hadshi', travelTime: '15–25 min' }
  ]).map(item => ({...item, alt: item.name}));
export const DEFAULT_FAQS_SEARCHFAQS = CAMPSITE_SEARCH_FAQS;
export const DEFAULT_EVENTS_EVENTS = [
    { id: 'christmas', name: 'Christmas at camp', date: '25 December 2026', isoDate: '2026-12-25', tag: 'A little festive escape', image: '/images/banner/cottages-at-night.webp', alt: 'Warmly illuminated A-frame cottages at 5 Billion Stars', description: 'Trade the city rush for lake views, cosy stays and time with your favourite people. Ask us about a Christmas getaway at 5 Billion Stars.' },
    { id: 'new-year', name: 'New Year’s Eve', date: '31 December 2026', isoDate: '2026-12-31', tag: 'One last sunset. A fresh beginning.', image: '/images/banner/sunset.webp', alt: 'Sunset over Pawana Lake viewed from the campsite', description: 'See out 2026 with Pawana Lake, Sahyadri and sunset fort views. Plan an overnight stay and wake up to the first morning of 2027.' }
  ];

const BASE_DEFAULTS = {
"banner": {"slides": DEFAULT_BANNER_SLIDES,"text1": "Your night under 5 billion stars."},
"stays": {"stays": DEFAULT_STAYS_STAYS,"text1": "REST UNDER THE STARS","text2": "Tents & Cottages with Pawana Lake Views","text3": "Rest under the stars"},
"gallery": {"scenes": DEFAULT_GALLERY_SCENES,"allMedia": DEFAULT_GALLERY_ALLMEDIA,"text1": "Moments at 5 Billion Stars","text2": "Gallery","text3": "Explore","text4": "Stay awhile","text5": "Swipe, use the arrows, or choose a moment below. Tap play to watch a video.","text6": "Make a little time for this","text7": "Explore","text8": "Stay","text9": "Homemade meals","text10": "Tea, snacks, barbecue, dinner and breakfast are included with your camping stay."},
"restaurant": {"menu": DEFAULT_RESTAURANT_MENU,"text1": "Restaurant","text2": "Fresh from our kitchen","text3": "Traditional Accompaniments","text4": "Bhakari & Rice Ghavana","text5": "Ask our team about your favourites and availability.","text6": "Rice Bhakari","text7": "A traditional rice favourite","text8": "Jowar Bhakari","text9": "A rustic sorghum favourite","text10": "Bajra Bhakari","text11": "A hearty millet favourite","text12": "Rice Ghavana","text13": "Light, delicate rice crepes","image14": "/images/restaurant/ricce-bhakari.webp","image15": "/images/restaurant/jowar-bhakari.webp","image16": "/images/restaurant/bajara-bhakari.webp","image17": "/images/restaurant/ghavan.webp"},
"schedule": {"days": DEFAULT_SCHEDULE_DAYS,"text1": "A little adventure. A lot of memories.","text2": "Follow the moments, from lakeview sunsets to slow mornings."},
"games": {"games": DEFAULT_GAMES_GAMES,"text1": "A little friendly competition","text2": "Let the Games Begin","text3": "Bring your group together for outdoor play and indoor favourites.","text4": "Also available: Cross. Find your favourite game and bring your group together."},
"entertainment": {"experiences": DEFAULT_ENTERTAINMENT_EXPERIENCES,"text1": "The evening has its own plans","text2": "Movies, Live Cricket & Karaoke","text3": "A projector, a big screen and good company. Make an evening of it at 5 Billion Stars.","text4": "Ask our team which movie, match screening or karaoke session is planned for your stay."},
"nearby": {"stargazingTargets": DEFAULT_NEARBY_STARGAZINGTARGETS,"places": DEFAULT_NEARBY_PLACES,"text1": "Explore around your stay","text2": "Nearby Places","text3": "Drive to the base; trekking time is additional.","text4": "Travel times are approximate planning estimates, not live route times. Traffic, road conditions and the chosen access point can change your journey. Check Google Maps before leaving; walking and trekking time is additional.","text5": "Look up. There's a whole universe.","text6": "Stargazing at 5 Billion Stars","text7": "From lunar landscapes to distant galaxies, discover the wonders above our campsite.","text8": "Your night under 5 billion stars.","text9": "Images illustrate the viewing targets; views through a telescope will differ. What you can see depends on the season, weather, sky conditions and telescope in use. Never point a telescope at the Sun without a suitable solar filter.","image10": "/images/stargazing-telescope.webp"},
"faqs": {"searchFaqs": DEFAULT_FAQS_SEARCHFAQS,"text1": "Know what to expect","text2": "Plan your Stay with Confidence","text3": "All meals & taxes included · Children under 5 stay free · 40% advance to confirm","text4": "Request availability","text5": "Choose your stay and dates, enter your guest details, then open the prepared WhatsApp request and tap Send.","text6": "Confirm with our team","text7": "Our team checks availability and confirms your final quote in WhatsApp. All meals and taxes are included in the stay prices. Discuss any special arrangements before paying.","text8": "Pay 40% & receive confirmation","text9": "After availability is agreed, pay a 40% advance via Google Pay or PhonePe to 8624908808. Send the paid screenshot directly in your WhatsApp conversation. Our team verifies actual funds received and issues your booking confirmation.","text10": "Before you book","text11": "What is the full price, including meals and charges?","text12": "How do I confirm my booking and pay the advance?","text13": "What does a child's stay cost?","text14": "What are the cancellation and refund terms?","text15": "Cancellation deductions apply to the advance paid and are measured before 4:00 PM India time on the check-in date: 72+ hours: 5%; 48 to under 72 hours: 7%; 24 to under 48 hours: 10%; under 24 hours: no refund. Approved refunds are initiated within seven working days. One reschedule is allowed at least 72 hours before check-in, subject to availability and price differences; later changes follow cancellation rules. Campsite-initiated cancellations receive a full advance refund.","text16": "Are toilets attached to the cottages?","text17": "Toilets are located beside the cottages, not attached inside. Fans in the cottages and parking are available. Contact our team about any accessibility needs or specific washroom arrangements before travelling.","text18": "Are boating and kayaking included?","text19": "No. Boating and kayaking are nearby activities offered by other operators and charged separately. Our campsite does not provide these activities. Contact the activity operator about availability and prices.","text20": "How do we reach the campsite?","text21": "The campsite approach is a 100-metre cement road from Paud–Lonavala Road. Use the Google Map in the contact section and ask our team for arrival guidance.","text22": "What meals and activities are planned?","text23": "Your stay includes all meals: evening tea and snacks, BBQ, dinner, and morning tea with poha. The schedule also lists games and evening entertainment. Share your vegetarian or non-vegetarian preferences with the team before booking.","text24": "When do we arrive and leave?","text25": "The schedule begins at 4:00 PM, with checkout at 11:00 AM the next day. Confirm arrangements with the team if you plan to arrive earlier or later.","text26": "What happens to my booking information?","text27": "Submitting the form saves your contact information, stay details, guest and meal counts, comments and price estimate for our team in the private admin dashboard. Payment receipts are shared directly in WhatsApp. WhatsApp receives only the information and payment screenshots you choose to send. Our team manages your request in WhatsApp. Contact +91 8624908808 for questions or requests to correct or delete information held by the team.","text28": "Prefer to speak with someone?"},
"events": {"events": DEFAULT_EVENTS_EVENTS,"text1": "Pawana Lake View Camping","text2": "Christmas, New Year’s Eve and celebrations with your favourite people. Make your next occasion a lake-view escape.","text3": "A date to look forward to","text4": "Celebrate a little differently.","text5": "Bring your people. We’ll help you plan the stay. Ask our team for the programme and availability for each occasion.","text6": "Enquire for the event programme, prices & availability.","text7": "The setting makes the occasion","text8": "Good views. Good food. Your people.","text9": "Lake, mountain & fort views","text10": "Take in Pawana Lake, the Sahyadri mountains and sunset views near Tikona Fort.","text11": "A stay for your group","text12": "Tents for 2–3 people and A-frame cottages for 4–5 people. Ask about available stays for your dates.","text13": "Homemade flavours","text14": "Share your meal preferences with our team and confirm the event package’s meal inclusions.","text15": "Ask about movies, live cricket, karaoke or stargazing for your dates. The event programme and any special arrangements are confirmed by our team.","text16": "Make it your celebration","text17": "Planning another occasion?","text18": "A birthday, anniversary or a get-together with friends, family or colleagues? Tell us your date, group size and what you have in mind. Our team will confirm what can be arranged.","text19": "Before you make plans","text20": "Are Christmas and 31 December bookings available?","text21": "Contact our team for live availability for Christmas on 25 December 2026 or New Year’s Eve on 31 December 2026. This page is an enquiry guide; availability is confirmed directly by the campsite.","text22": "What is the price for an event stay?","text23": "Ask for an event-specific quote with your dates, adults, children and tent or cottage preference. Confirm the full price, meal inclusions, handling charges and any special arrangements before paying. Standard stay prices may differ from event prices.","text24": "What entertainment is planned?","text25": "Ask our team for the programme for your chosen date, including any projector screenings, karaoke or other evening activities. Confirm the timings and inclusions with your event quote.","text26": "How do we confirm a stay?","text27": "Where is the campsite?","image28": "/images/banner/gazebo.webp","image29": "/images/banner/garden.webp"},
"about": {"text1": "Pawana Lake Skyviews · Near Tikona Fort","text2": "Confirm dates & your group price with our team before paying.","text3": "About Us","text4": "5 Billion Stars","text5": "5 Billion Stars Camping & Agro Tourism is a campsite overlooking Pawana Lake, also known as Pawna Lake, with Sahyadri mountain, sunset and fort views. Enjoy lake-view tent and A-frame cottage stays near Tikona Fort in Pune district, Maharashtra. Plan a camping getaway from Pune, Mumbai or Lonavala.","text6": "Browse real campsite photographs, see the overnight schedule, and choose a stay for your group. Tent accommodation is for 2–3 people; cottage accommodation is for 4–5 people. Prices are per person.","text7": "Toilets are located beside the cottages, not attached inside. Fans in the cottages and ample parking are available. The approach is a 100-metre cement road from Paud–Lonavala Road.","text8": "All meals and taxes are included in your stay price. Confirm your dates and group total with our team, pay a 40% advance, and receive your booking confirmation.","text9": "Find us by Pawana Lake","text10": "Visit the Campsite","text11": "Ready for a night by Pawana Lake?","text12": "Share your dates and group size. Our team will confirm availability and your full quote before you pay.","text13": "Loading booking form…","image14": "/images/5bs-logo-header.png"},
"contact": {"text1": "Come for the view. Stay for the memories.","text2": "5 Billion Stars","text3": "100-metre cement approach road from Paud–Lonavala Road. Ample parking available.","text4": "Speak with Our Team","text5": "For availability, bookings & restaurant enquiries","text6": "Plan Your Visit","text7": "� 5 Billion Stars Camping & Agro Tourism"},
};

const ALT_DEFAULTS = {"about":{"image14Alt":"5 Billion Stars Camping & Agro Tourism"},"nearby":{"image10Alt":"A man using a black Celestron telescope overlooking Pawana Lake and its mountains beneath the Milky Way"},"events":{"image28Alt":"Gazebo overlooking Pawana Lake and the surrounding mountains","image29Alt":"Gardens and lake-view camping spaces at 5 Billion Stars"}};
const EXTRA_DEFAULTS = {
  "about": {
    "copy1": "Pawana Lake View Camping",
    "copy2": "5 Billion Stars",
    "copy3": "Overlooking Pawana Lake and the Sahyadri hills,",
    "copy4": "with sunset and fort views.",
    "copy5": "Tent",
    "copy6": "Cottage",
    "copy7": "Check Availability",
    "copy8": "Homemade Meals",
    "copy9": "Tea, Snacks, BBQ, Dinner & Breakfast",
    "copy10": "Plan an Easy Arrival",
    "copy11": "Parking & Hot Water available",
    "copy12": "Stay Overnight",
    "copy13": "Check-in 4:00 PM · Check-out 11:00 AM",
    "copy14": "Call the campsite"
  },
  "contact": {
    "copy1": "Camping & Agro Tourism · Pawana Lake· Tikona Fort",
    "copy2": "Open all days",
    "copy3": "Visit Our Campsite",
    "copy4": "5 Billion Stars Camping & Agro Tourism",
    "copy5": "Gevhande Vasahat, Paud–Lonavala Road,",
    "copy6": "Near Old Reliance Tower,",
    "copy7": "Pune, Maharashtra 410406, India",
    "copy8": "Design:"
  },
  "stays": {
    "copy1": "Regular price",
    "copy2": "per adult per night",
    "copy3": "Included with your stay",
    "copy4": "Included",
    "copy5": "↗"
  },
  "gallery": {
    "copy1": "Pawana Lake · Maharashtra",
    "copy2": "5 Billion Stars · Pawana Lake",
    "copy3": "No items to display."
  },
  "restaurant": {
    "copy1": "Our Delicious",
    "copy2": "Foods",
    "copy3": "Homemade Meals are included with your camping stay.",
    "copy4": "Menu prices below apply to separate restaurant orders.",
    "copy5": "100% homemade cooking",
    "copy6": "PRICE",
    "copy7": "Ask for prices & availability",
    "copy8": "All meals and taxes are already included in the camping stay package. Thali prices above are for separate restaurant orders. Ask our team about prices, availability, additional orders, Jain food and your preferred bhakari.",
    "copy9": "Welcome special tea is included with your stay. Ask about milk, lemon juice, kokam juice, boiled eggs and our gavran-style specials. Menu photos are illustrative; preparation and accompaniments may vary."
  },
  "schedule": {
    "copy1": "Your Camping",
    "copy2": "Journey",
    "copy3": "Check-in",
    "copy4": "4:00 PM",
    "copy5": "One night by the lake",
    "copy6": "Check-out",
    "copy7": "11:00 AM"
  },
  "entertainment": {
    "copy1": "Projector & screen at our campsite",
    "copy2": "(opens in a new tab)",
    "copy3": "No items to display."
  },
  "nearby": {
    "copy1": "Discover forts, lakes, watersports and family adventures around Pawana.",
    "copy2": "Plan your next stop from 5 Billion Stars Camping.",
    "copy3": "Separate charges.",
    "copy4": "Offered by nearby operators, not by our campsite; not included in your stay.",
    "copy5": "A little closer to the cosmos"
  },
  "faqs": {
    "copy1": "Call"
  },
  "events": {
    "copy1": "Camping & Agro Tourism",
    "copy2": "Some dates deserve",
    "copy3": "a sky full of stars.",
    "copy4": "Near Tikona Fort · Pawana Lake · Maharashtra",
    "copy5": "on WhatsApp (opens in a new tab)",
    "copy6": "Send your enquiry on WhatsApp. After our team confirms availability and the final quote, follow the payment instructions they provide. Read the",
    "copy7": "before paying.",
    "copy8": "5 Billion Stars Camping & Agro Tourism overlooks Pawana Lake, also known as Pawna Lake, near Tikona Fort at Gevhande Vasahat, off Paud–Lonavala Road, Pune district, Maharashtra 410406."
  }
};
export const SITE_DEFAULTS = {
...BASE_DEFAULTS,
'about': { ...BASE_DEFAULTS['about'], ...EXTRA_DEFAULTS['about'], ...ALT_DEFAULTS['about'] },
'contact': { ...BASE_DEFAULTS['contact'], ...EXTRA_DEFAULTS['contact'], phone: '+918624908808', email: '5billionstarsct@gmail.com' },
'stays': { ...BASE_DEFAULTS['stays'], ...EXTRA_DEFAULTS['stays'] },
'gallery': { ...BASE_DEFAULTS['gallery'], ...EXTRA_DEFAULTS['gallery'] },
'restaurant': { ...BASE_DEFAULTS['restaurant'], ...EXTRA_DEFAULTS['restaurant'] },
'schedule': { ...BASE_DEFAULTS['schedule'], ...EXTRA_DEFAULTS['schedule'] },
'entertainment': { ...BASE_DEFAULTS['entertainment'], ...EXTRA_DEFAULTS['entertainment'] },
'nearby': { ...BASE_DEFAULTS['nearby'], ...EXTRA_DEFAULTS['nearby'], ...ALT_DEFAULTS['nearby'] },
'faqs': { ...BASE_DEFAULTS['faqs'], ...EXTRA_DEFAULTS['faqs'] },
'events': { ...BASE_DEFAULTS['events'], ...EXTRA_DEFAULTS['events'], ...ALT_DEFAULTS['events'] }
};
