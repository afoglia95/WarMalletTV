// WarMalletTv — Warhammer+ content catalog

const metahubPoster = (imdbId) =>
  `https://images.metahub.space/poster/medium/${imdbId}/img`;

const metahubBackground = (imdbId) =>
  `https://images.metahub.space/background/medium/${imdbId}/img`;

const ytThumb = (ytId) =>
  `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`;

const series = [
  {
    id: 'warmallet:angels_of_death',
    target_id: 'tt10328494',
    type: 'series',
    name: 'Angels of Death',
    description:
      'A band of Blood Angels Space Marines aboard the strike cruiser Sword of Baal, trapped by warp storms over the planet Niades, must descend to the surface and face a dangerous, insidious foe.',
    year: 2021,
    poster: metahubPoster('tt10328494'),
    background: metahubBackground('tt10328494'),
    videos: [
      { id: 'warmallet:angels_of_death:1:1',  season: 1, episode: 1,  title: 'Blood and Duty',       released: '2021-08-25' },
      { id: 'warmallet:angels_of_death:1:2',  season: 1, episode: 2,  title: 'The Silent City',      released: '2021-09-01' },
      { id: 'warmallet:angels_of_death:1:3',  season: 1, episode: 3,  title: 'Trail of Blood',       released: '2021-09-08' },
      { id: 'warmallet:angels_of_death:1:4',  season: 1, episode: 4,  title: 'Awakenings',           released: '2021-09-15' },
      { id: 'warmallet:angels_of_death:1:5',  season: 1, episode: 5,  title: 'Tempest',              released: '2021-09-22' },
      { id: 'warmallet:angels_of_death:1:6',  season: 1, episode: 6,  title: 'Against the Horde',    released: '2021-09-29' },
      { id: 'warmallet:angels_of_death:1:7',  season: 1, episode: 7,  title: 'The Honour of Angels', released: '2021-11-10' },
      { id: 'warmallet:angels_of_death:1:8',  season: 1, episode: 8,  title: 'Rise',                 released: '2021-11-17' },
      { id: 'warmallet:angels_of_death:1:9',  season: 1, episode: 9,  title: 'Slaughter',            released: '2021-11-24' },
      { id: 'warmallet:angels_of_death:1:10', season: 1, episode: 10, title: 'Reborn in Blood',      released: '2021-12-01' }
    ]
  },
  {
    id: 'warmallet:pariah_nexus',
    target_id: 'tt29311250',
    type: 'series',
    name: 'Pariah Nexus',
    description:
      'On the shrine world Paradyce, a Necron dynasty rises. A Salamanders Space Marine and a Sister of Battle must overcome their differences to survive.',
    year: 2023,
    poster: metahubPoster('tt29311250'),
    background: metahubBackground('tt29311250'),
    videos: [
      { id: 'warmallet:pariah_nexus:1:1', season: 1, episode: 1, title: 'A Mark Presented',      released: '2023-09-13' },
      { id: 'warmallet:pariah_nexus:1:2', season: 1, episode: 2, title: 'Doctrine and Discipline', released: '2023-09-27' },
      { id: 'warmallet:pariah_nexus:1:3', season: 1, episode: 3, title: 'On Her Blindness',       released: '2023-10-11' }
    ]
  },
  {
    id: 'warmallet:the_tithes',
    target_id: 'tt33332442',
    type: 'series',
    name: 'The Tithes',
    description:
      'A three-part anthology exploring the Imperial Tithe through self-contained stories: Sacrifice, Harvest, and Bullets.',
    year: 2024,
    poster: metahubPoster('tt33332442'),
    background: metahubBackground('tt33332442'),
    videos: [
      { id: 'warmallet:the_tithes:1:1', season: 1, episode: 1, title: 'Sacrifice', released: '2024-08-21' },
      { id: 'warmallet:the_tithes:1:2', season: 1, episode: 2, title: 'Harvest',   released: '2024-09-04' },
      { id: 'warmallet:the_tithes:1:3', season: 1, episode: 3, title: 'Bullets',   released: '2024-09-19' }
    ]
  },
  {
    id: 'warmallet:hammer_and_bolter',
    target_id: 'tt14497732',
    type: 'series',
    name: 'Hammer and Bolter',
    description:
      'An anthology series delving into the dark corners of Warhammer, featuring a multitude of characters and factions.',
    year: 2021,
    poster: metahubPoster('tt14497732'),
    background: metahubBackground('tt14497732'),
    videos: [
      { id: 'warmallet:hammer_and_bolter:1:1',  season: 1, episode: 1,  title: "Death's Hand" },
      { id: 'warmallet:hammer_and_bolter:1:2',  season: 1, episode: 2,  title: 'Bound for Greatness' },
      { id: 'warmallet:hammer_and_bolter:1:3',  season: 1, episode: 3,  title: 'Episode 3' },
      { id: 'warmallet:hammer_and_bolter:1:4',  season: 1, episode: 4,  title: 'Fangs' },
      { id: 'warmallet:hammer_and_bolter:1:5',  season: 1, episode: 5,  title: 'Episode 5' },
      { id: 'warmallet:hammer_and_bolter:1:6',  season: 1, episode: 6,  title: 'In the Garden of Ghosts' },
      { id: 'warmallet:hammer_and_bolter:1:7',  season: 1, episode: 7,  title: 'Kill Protocol' },
      { id: 'warmallet:hammer_and_bolter:1:8',  season: 1, episode: 8,  title: 'Cadia Stands' },
      { id: 'warmallet:hammer_and_bolter:1:9',  season: 1, episode: 9,  title: 'Artefacts' },
      { id: 'warmallet:hammer_and_bolter:1:10', season: 1, episode: 10, title: 'Plague Song' },
      { id: 'warmallet:hammer_and_bolter:1:11', season: 1, episode: 11, title: 'Double or Nothing' },
      { id: 'warmallet:hammer_and_bolter:1:12', season: 1, episode: 12, title: 'Monsters' },
      { id: 'warmallet:hammer_and_bolter:1:13', season: 1, episode: 13, title: 'Episode 13' },
      { id: 'warmallet:hammer_and_bolter:1:14', season: 1, episode: 14, title: 'Undercity' },
      { id: 'warmallet:hammer_and_bolter:1:15', season: 1, episode: 15, title: 'Episode 15' }
    ]
  },
  {
    id: 'warmallet:interrogator',
    target_id: 'tt19767638',
    type: 'series',
    name: 'Interrogator',
    description:
      'A grim, noir-style detective thriller set in the underbelly of a hive city in the 41st millennium, following an Inquisition agent.',
    year: 2022,
    poster: metahubPoster('tt19767638'),
    background: metahubBackground('tt19767638'),
    videos: [
      { id: 'warmallet:interrogator:1:1', season: 1, episode: 1, title: 'Always More Blood' },
      { id: 'warmallet:interrogator:1:2', season: 1, episode: 2, title: 'This is Going to Hurt' },
      { id: 'warmallet:interrogator:1:3', season: 1, episode: 3, title: "Someone Else's Nightmares" },
      { id: 'warmallet:interrogator:1:4', season: 1, episode: 4, title: "I'll Owe You A Favour" },
      { id: 'warmallet:interrogator:1:5', season: 1, episode: 5, title: 'One for the Road?' },
      { id: 'warmallet:interrogator:1:6', season: 1, episode: 6, title: 'The First Rule' },
      { id: 'warmallet:interrogator:1:7', season: 1, episode: 7, title: 'Everyone Dies' },
      { id: 'warmallet:interrogator:1:8', season: 1, episode: 8, title: 'Famous Last Words' },
      { id: 'warmallet:interrogator:1:9', season: 1, episode: 9, title: 'A Corpse Like All the Rest' }
    ]
  },
  {
    id: 'warmallet:blacktalon',
    target_id: 'tt27498107',
    type: 'series',
    name: 'Blacktalon',
    description:
      'Neave Blacktalon and her elite unit hunt down threats across the Mortal Realms in the name of the God-King.',
    year: 2023,
    poster: metahubPoster('tt27498107'),
    background: metahubBackground('tt27498107'),
    videos: [
      { id: 'warmallet:blacktalon:1:1', season: 1, episode: 1, title: 'Reforged' },
      { id: 'warmallet:blacktalon:1:2', season: 1, episode: 2, title: 'Undying' },
      { id: 'warmallet:blacktalon:1:3', season: 1, episode: 3, title: 'Murder' },
      { id: 'warmallet:blacktalon:1:4', season: 1, episode: 4, title: 'Scourge' },
      { id: 'warmallet:blacktalon:1:5', season: 1, episode: 5, title: 'Sorrow' },
      { id: 'warmallet:blacktalon:1:6', season: 1, episode: 6, title: 'Returned' }
    ]
  },
  {
    id: 'warmallet:adepta_sororitas_penitence',
    target_id: 'tt40417182',
    type: 'series',
    name: 'Adepta Sororitas: Penitence',
    description:
      'A small team of Adepta Sororitas must retrieve a crucial artifact for their temple, fighting off Ork hunting parties to survive.',
    year: 2026,
    poster: metahubPoster('tt40417182'),
    background: metahubBackground('tt40417182'),
    videos: [
      { id: 'warmallet:adepta_sororitas_penitence:1:1', season: 1, episode: 1, title: 'Episode 1' },
      { id: 'warmallet:adepta_sororitas_penitence:1:2', season: 1, episode: 2, title: 'Episode 2' },
      { id: 'warmallet:adepta_sororitas_penitence:1:3', season: 1, episode: 3, title: 'Episode 3' }
    ]
  },
  {
    id: 'warmallet:aeronautica_imperialis',
    target_id: 'tt43490607',
    type: 'series',
    name: 'Aeronautica Imperialis',
    description:
      'Imperial Navy pilot Kae and her wingmen are tasked with securing a vital mining complex when unfamiliar fighters tear through their formation.',
    year: 2026,
    poster: metahubPoster('tt43490607'),
    background: metahubBackground('tt43490607'),
    videos: [
      { id: 'warmallet:aeronautica_imperialis:1:1', season: 1, episode: 1, title: 'Episode 1' },
      { id: 'warmallet:aeronautica_imperialis:1:2', season: 1, episode: 2, title: 'Episode 2' },
      { id: 'warmallet:aeronautica_imperialis:1:3', season: 1, episode: 3, title: 'Episode 3' }
    ]
  },
  {
    id: 'warmallet:the_exodite',
    target_id: 'tt15318952',
    type: 'series',
    name: 'The Exodite',
    description:
      "A T'au Empire expeditionary force struggles to bring the Greater Good to a new planet, facing opposition from the Imperium and Eldar.",
    year: 2022,
    poster: metahubPoster('tt15318952'),
    background: metahubBackground('tt15318952'),
    videos: [
      { id: 'warmallet:the_exodite:1:1', season: 1, episode: 1, title: 'Episode 1' },
      { id: 'warmallet:the_exodite:1:2', season: 1, episode: 2, title: 'Episode 2' },
      { id: 'warmallet:the_exodite:1:3', season: 1, episode: 3, title: 'Episode 3' }
    ]
  }
];

const films = [
 {
  id: 'warmallet:astartes',
  target_id: 'tt10709628',
  ytId: 'DVXEYksoE6c',
  type: 'movie',
  name: 'Astartes',
  description:
    'The mysterious Retributors chapter of the Adeptus Astartes prepares for boarding action in this acclaimed fan-made animated series, presented here as a single full movie.',
  year: 2018,
  ytLinks: [
    {
      id: 'DVXEYksoE6c',
      label: 'Astartes 1–5 — Full Film (1080p)'
    },
    {
      id: 'tST30DNvxAo',
      label: 'Astartes II — Official Teaser Trailer (2025)'
    },
    {
      id: '5dKjhi90afk',
      label: 'Astartes II — Teaser Trailer September 2026'
    }
  ]
},
{
  id: 'warmallet:helsreach',
  target_id: 'tt9454344',
  ytId: 's2WGE1L6WKs',
  type: 'movie',
  name: 'Helsreach',
  description:
    'Chaplain Grimaldus and the Black Templars defend Hive Helsreach against a massive Ork invasion during the Third War for Armageddon, presented as a single full movie.',
  year: 2017,
  ytLinks: [
    {
      id: 's2WGE1L6WKs',
      label: 'Helsreach: The Movie (2019) — Full Film (1080p)'
    },
    {
      id: 'SUplioG2DC4',
      label: 'Helsreach: The Movie — Vol. 1 (Episodes 1–10)'
    },
    {
      id: '1D4jr-0_COg',
      label: 'Original 13-Part Series — Part 1 (Prologue)'
    }
  ]
},
  {
    id: 'warmallet:iron_within',
    target_id: 'tt27559902',
    type: 'movie',
    name: 'Iron Within',
    description:
      'As Drukhari raiders plague an Imperial planet, the Astra Militarum send a desperate cry for help. Salvation arrives in the form of Space Marines.',
    year: 2023,
    poster: metahubPoster('tt27559902'),
    background: metahubBackground('tt27559902')
  },
  {
    id: 'warmallet:broken_lance',
    target_id: 'tt31720896',
    type: 'movie',
    name: 'Broken Lance',
    description:
      'The remnants of Knight House Corvec fight for survival against the forces of Chaos while dealing with a power struggle between their High Queen and her niece.',
    year: 2024,
    poster: metahubPoster('tt31720896'),
    background: metahubBackground('tt31720896')
  }
];

module.exports = { series, films };