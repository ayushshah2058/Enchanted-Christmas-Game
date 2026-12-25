/* ==========================================================================
   levels.js – Five Handcrafted Enchanted Christmas Realms
   Coordinates live in world space (origin top-left). All objects Y-sorted!
   ========================================================================== */
export const LEVELS = [
    // ========================================================================
    // REALM 1: MISTLETOE VILLAGE
    // ========================================================================
    {
      id: 0,
      badge: 'Realm I',
      name: 'Mistletoe Village',
      icon: '🏘️',
      clockStart: '11:10 PM',
      miniGameLabel: 'Ornament Match',
      miniGameId: 'ornament',
      mapPos: { x: 16, y: 74 },
      worldW: 1680,
      worldH: 1080,
      spawn: { x: 840, y: 690 },
      theme: {
        snowTop: '#d7e6f5',
        snowBot: '#9ab7d9',
        pathColor: 'rgba(130, 126, 138, 0.38)',
        darkness: 0.48,
        aurora: ['rgba(100, 240, 195, 0.22)', 'rgba(120, 185, 255, 0.2)', 'rgba(255, 195, 120, 0.14)']
      },
      desc: 'Snow-covered cottages lie quiet under the Frost Whisper Spell. Awaken the village lanterns, gather lost gifts, and help Pip light the Great Pine.',
      paths: [
        { x: 840, y: 540, rx: 190, ry: 120, type: 'plaza' },
        { x: 240, y: 540, w: 1200, h: 74, type: 'road' },
        { x: 804, y: 220, w: 72, h: 680, type: 'road' }
      ],
      icePatches: [],
      rivers: [],
      grandTree: { x: 840, y: 500 },
      cottages: [
        { x: 460, y: 390, scale: 1.02, kind: 'cottage' },
        { x: 1220, y: 390, scale: 1.0, kind: 'cottage' },
        { x: 470, y: 805, scale: 0.94, kind: 'cottage' },
        { x: 1220, y: 810, scale: 0.96, kind: 'cottage' }
      ],
      trees: [
        { x: 190, y: 250, s: 1.15 }, { x: 300, y: 220, s: 1.0 }, { x: 650, y: 210, s: 1.05 },
        { x: 1030, y: 210, s: 1.1 }, { x: 1380, y: 240, s: 1.2 }, { x: 1490, y: 330, s: 0.95 },
        { x: 170, y: 450, s: 1.0 }, { x: 190, y: 740, s: 1.15 }, { x: 280, y: 890, s: 1.05 },
        { x: 680, y: 920, s: 1.1 }, { x: 1010, y: 920, s: 1.0 }, { x: 1440, y: 760, s: 1.2 },
        { x: 1510, y: 560, s: 1.05 }, { x: 1380, y: 900, s: 1.0 }
      ],
      lanterns: [
        { id: 'v_l1', x: 650, y: 520, label: 'West Square Lantern' },
        { id: 'v_l2', x: 1030, y: 520, label: 'East Square Lantern' },
        { id: 'v_l3', x: 840, y: 310, label: 'North Arch Lantern' }
      ],
      gifts: [
        { id: 'v_g1', x: 340, y: 485, colorIdx: 0 },
        { id: 'v_g2', x: 1340, y: 485, colorIdx: 1 },
        { id: 'v_g3', x: 580, y: 845, colorIdx: 2 },
        { id: 'v_g4', x: 1090, y: 845, colorIdx: 3 }
      ],
      stars: [
        // 1 hidden in the northwest grove, 1 awarded by lanterns, 1 awarded by Ornament Match
        { id: 'v_s1', x: 230, y: 340, source: 'explore' },
        { id: 'v_s2', x: 840, y: 260, source: 'lanterns', hiddenUntil: 'lanterns' },
        { id: 'v_s3', x: 920, y: 560, source: 'minigame', hiddenUntil: 'minigame' }
      ],
      station: {
        x: 740, y: 570,
        icon: '🎄',
        label: 'Ornament Match Board',
        miniGameId: 'ornament'
      },
      npcs: [
        {
          id: 'pip',
          type: 'elf',
          name: 'Pip the Elf',
          role: 'Village Toymaker',
          portrait: '🧝',
          x: 715, y: 635,
          miniGame: 'ornament',
          miniGameLabel: 'Play Ornament Match',
          lines: [
            'Oh, Noelle! Thank the northern stars you’re here! The Frost Whisper Spell dimmed every lantern in Mistletoe Village.',
            'Walk close to the 3 dormant lanterns and press E (or tap) to awaken them with your golden lantern. Watch for 4 lost gifts too!',
            'And when you’re ready, match the shimmering ornaments on my board to relight the Great Village Tree!'
          ]
        },
        {
          id: 'bramble',
          type: 'snowman',
          name: 'Bramble',
          role: 'Cheerful Snowman',
          portrait: '⛄',
          x: 1005, y: 650,
          lines: [
            'Brrr-illiant to see you! Did you know there’s a twinkling Christmas Star tucked quietly behind the snowy pines to the northwest?',
            'Once the lanterns glow, my carrot nose feels positively toasty!'
          ]
        }
      ],
      objectives: [
        { id: 'gifts', type: 'gifts', target: 4, label: 'Collect lost gifts' },
        { id: 'lights', type: 'lights', target: 3, label: 'Awaken village lanterns' },
        { id: 'mini', type: 'minigame', label: 'Complete Ornament Match' }
      ],
      completionSubtitle: 'Warm amber windows and fairy lights glow across Mistletoe Village once more!'
    },

    // ========================================================================
    // REALM 2: WHISPERING PINE FOREST
    // ========================================================================
    {
      id: 1,
      badge: 'Realm II',
      name: 'Whispering Pine Forest',
      icon: '🌲',
      clockStart: '11:22 PM',
      miniGameLabel: 'Snowball Challenge I',
      miniGameId: 'snowball1',
      mapPos: { x: 35, y: 50 },
      worldW: 1760,
      worldH: 1120,
      spawn: { x: 880, y: 880 },
      theme: {
        snowTop: '#cfe4f2',
        snowBot: '#80a8cc',
        pathColor: 'rgba(92, 130, 152, 0.34)',
        darkness: 0.56,
        aurora: ['rgba(60, 240, 180, 0.28)', 'rgba(100, 195, 255, 0.24)', 'rgba(180, 120, 255, 0.18)']
      },
      desc: 'Ancient snow-laden evergreens whisper beneath violet-green auroras. Awaken four woodland runestones and prove your aim in Dasher’s snowball clearing.',
      paths: [
        { x: 880, y: 560, rx: 180, ry: 110, type: 'plaza' },
        { x: 845, y: 180, w: 70, h: 780, type: 'road' },
        { x: 260, y: 525, w: 1240, h: 70, type: 'road' }
      ],
      rivers: [
        { y: 740, h: 64, color: 'rgba(120, 200, 240, 0.65)', bridges: [{ x: 880, w: 110 }] }
      ],
      icePatches: [],
      cottages: [
        { x: 1320, y: 310, scale: 0.88, kind: 'cottage' }
      ],
      trees: [
        { x: 180, y: 210, s: 1.3 }, { x: 340, y: 190, s: 1.2 }, { x: 540, y: 230, s: 1.15 },
        { x: 700, y: 180, s: 1.1 }, { x: 1060, y: 190, s: 1.15 }, { x: 1490, y: 220, s: 1.3 },
        { x: 160, y: 410, s: 1.25 }, { x: 280, y: 380, s: 1.0 }, { x: 1540, y: 460, s: 1.2 },
        { x: 160, y: 660, s: 1.15 }, { x: 390, y: 650, s: 0.95 }, { x: 1410, y: 650, s: 1.05 },
        { x: 1570, y: 680, s: 1.25 }, { x: 230, y: 920, s: 1.3 }, { x: 520, y: 940, s: 1.1 },
        { x: 1240, y: 950, s: 1.15 }, { x: 1490, y: 920, s: 1.25 }
      ],
      runestones: [
        { id: 'f_r1', x: 500, y: 380, color: 'ice', label: 'Frost Runestone' },
        { id: 'f_r2', x: 1240, y: 440, color: 'emerald', label: 'Pine Runestone' },
        { id: 'f_r3', x: 500, y: 650, color: 'pink', label: 'Dawn Runestone' },
        { id: 'f_r4', x: 1220, y: 650, color: 'gold', label: 'Star Runestone' }
      ],
      gifts: [
        { id: 'f_g1', x: 340, y: 280, colorIdx: 1 },
        { id: 'f_g2', x: 1420, y: 540, colorIdx: 0 },
        { id: 'f_g3', x: 380, y: 890, colorIdx: 3 },
        { id: 'f_g4', x: 1360, y: 880, colorIdx: 2 },
        { id: 'f_g5', x: 880, y: 260, colorIdx: 1 }
      ],
      stars: [
        { id: 'f_s1', x: 260, y: 550, source: 'explore' },
        { id: 'f_s2', x: 880, y: 440, source: 'lanterns', hiddenUntil: 'lanterns' },
        { id: 'f_s3', x: 960, y: 560, source: 'minigame', hiddenUntil: 'minigame' }
      ],
      station: {
        x: 780, y: 540,
        icon: '🎯',
        label: 'Snowball Clearing',
        miniGameId: 'snowball1'
      },
      npcs: [
        {
          id: 'dasher',
          type: 'reindeer',
          name: 'Dasher',
          role: 'Lead Sleigh Reindeer',
          portrait: '🦌',
          x: 740, y: 615,
          miniGame: 'snowball1',
          miniGameLabel: 'Start Snowball Challenge',
          lines: [
            'Hoof-bump, Noelle! The frost-sprites stole our magic jingle bells and hid them in the whispering clearing.',
            'Awaken the 4 Woodland Runestones to calm the forest winds, and toss a few playful snowballs at the targets to win back our bells!'
          ]
        },
        {
          id: 'lumi_f',
          type: 'fairy',
          name: 'Lumi',
          role: 'Frost Fairy',
          portrait: '🧚',
          x: 1030, y: 495,
          lines: [
            'Follow the frozen brook bridge south and peek far to the west — a hidden star rests among the tall emerald pines.',
            'Every runestone you awaken fills the night sky with brighter aurora songs!'
          ]
        }
      ],
      objectives: [
        { id: 'gifts', type: 'gifts', target: 5, label: 'Find forest gifts' },
        { id: 'lights', type: 'lights', target: 4, label: 'Awaken woodland runestones' },
        { id: 'mini', type: 'minigame', label: 'Win Snowball Challenge I' }
      ],
      completionSubtitle: 'The Whispering Pines shimmer with glowing fireflies and joyful aurora ribbons!'
    },

    // ========================================================================
    // REALM 3: CANDY CANE CROSSING
    // ========================================================================
    {
      id: 2,
      badge: 'Realm III',
      name: 'Candy Cane Crossing',
      icon: '🍬',
      clockStart: '11:34 PM',
      miniGameLabel: 'Gingerbread Pipes',
      miniGameId: 'gingerbread',
      mapPos: { x: 56, y: 68 },
      worldW: 1760,
      worldH: 1120,
      spawn: { x: 320, y: 620 },
      theme: {
        snowTop: '#fcebf2',
        snowBot: '#d9b5ca',
        pathColor: 'rgba(220, 120, 150, 0.28)',
        darkness: 0.42,
        aurora: ['rgba(255, 160, 200, 0.26)', 'rgba(255, 215, 145, 0.22)', 'rgba(130, 225, 255, 0.16)']
      },
      desc: 'Frosted gingerbread houses line a sparkling cocoa brook crossed by candy cane bridges. Activate three peppermint switches and mend Clara’s syrup pipeline!',
      paths: [
        { x: 240, y: 560, w: 1320, h: 74, type: 'road' },
        { x: 910, y: 560, rx: 185, ry: 125, type: 'plaza' }
      ],
      rivers: [
        { y: 740, h: 68, color: 'rgba(116, 68, 56, 0.72)', style: 'cocoa', bridges: [{ x: 540, w: 115 }, { x: 1240, w: 115 }] }
      ],
      icePatches: [],
      cottages: [
        { x: 520, y: 365, scale: 1.0, kind: 'gingerbread' },
        { x: 1240, y: 365, scale: 1.0, kind: 'gingerbread' },
        { x: 900, y: 925, scale: 0.94, kind: 'gingerbread' }
      ],
      trees: [
        { x: 160, y: 230, s: 1.1 }, { x: 280, y: 210, s: 0.95 }, { x: 750, y: 205, s: 1.05 },
        { x: 1050, y: 205, s: 1.05 }, { x: 1520, y: 230, s: 1.15 }, { x: 1590, y: 420, s: 1.0 },
        { x: 160, y: 440, s: 1.0 }, { x: 210, y: 920, s: 1.1 }, { x: 1520, y: 910, s: 1.15 }
      ],
      lollipopLamps: [
        { x: 460, y: 520 }, { x: 720, y: 520 }, { x: 1100, y: 520 }, { x: 1360, y: 520 }
      ],
      switches: [
        { id: 'c_sw1', x: 430, y: 630 },
        { id: 'c_sw2', x: 910, y: 380 },
        { id: 'c_sw3', x: 1370, y: 630 }
      ],
      gifts: [
        { id: 'c_g1', x: 350, y: 455, colorIdx: 3 },
        { id: 'c_g2', x: 910, y: 255, colorIdx: 2 },
        { id: 'c_g3', x: 1470, y: 465, colorIdx: 0 },
        { id: 'c_g4', x: 540, y: 930, colorIdx: 1 },
        { id: 'c_g5', x: 1240, y: 930, colorIdx: 3 }
      ],
      stars: [
        { id: 'c_s1', x: 1500, y: 890, source: 'explore' },
        { id: 'c_s2', x: 910, y: 495, source: 'lights', hiddenUntil: 'lights' },
        { id: 'c_s3', x: 1000, y: 590, source: 'minigame', hiddenUntil: 'minigame' }
      ],
      station: {
        x: 825, y: 560,
        icon: '🍪',
        label: 'Clara’s Icing Oven',
        miniGameId: 'gingerbread'
      },
      npcs: [
        {
          id: 'clara',
          type: 'baker',
          name: 'Clara the Baker',
          role: 'Royal Confectioner',
          portrait: '🧁',
          x: 760, y: 615,
          miniGame: 'gingerbread',
          miniGameLabel: 'Fix Syrup Pipes',
          lines: [
            'Sugarplums! The Frost Whisper chilled our golden icing pipes before the Grand Star Cookie finished baking!',
            'Step on all 3 glowing Peppermint Switches around the square to warm the ovens, then rotate the icing pipes to reconnect the syrup flow!'
          ]
        },
        {
          id: 'pepper',
          type: 'elf',
          name: 'Pepper',
          role: 'Bridge Keeper',
          portrait: '🧝',
          x: 1085, y: 625,
          lines: [
            'Both candy cane bridges cross our warm cocoa brook! Check the far southeast clearing for a sparkling sugar-star.'
          ]
        }
      ],
      objectives: [
        { id: 'gifts', type: 'gifts', target: 5, label: 'Collect candy gifts' },
        { id: 'lights', type: 'lights', target: 3, label: 'Activate peppermint switches' },
        { id: 'mini', type: 'minigame', label: 'Complete Gingerbread Pipes' }
      ],
      completionSubtitle: 'Warm vanilla steam and golden caramel light fill every corner of Candy Cane Crossing!'
    },

    // ========================================================================
    // REALM 4: MIRROR ICE LAKE
    // ========================================================================
    {
      id: 3,
      badge: 'Realm IV',
      name: 'Mirror Ice Lake',
      icon: '⛸️',
      clockStart: '11:46 PM',
      miniGameLabel: 'Snowball Challenge II',
      miniGameId: 'snowball2',
      mapPos: { x: 75, y: 44 },
      worldW: 1760,
      worldH: 1120,
      spawn: { x: 880, y: 920 },
      theme: {
        snowTop: '#dff4ff',
        snowBot: '#8bc3e6',
        pathColor: 'rgba(95, 175, 225, 0.25)',
        darkness: 0.46,
        aurora: ['rgba(120, 240, 255, 0.30)', 'rgba(255, 185, 220, 0.22)', 'rgba(135, 165, 255, 0.24)']
      },
      desc: 'Glide across mirror-clear frozen waters reflecting the northern lights. Push three enchanted snowballs into their star sockets and master the windy Snowball Challenge!',
      paths: [
        { x: 880, y: 530, rx: 460, ry: 280, type: 'ice' }
      ],
      icePatches: [
        { x: 880, y: 530, rx: 460, ry: 280 }
      ],
      rivers: [],
      iceArches: [
        { x: 880, y: 270, s: 1.15 },
        { x: 430, y: 530, s: 0.95 },
        { x: 1330, y: 530, s: 0.95 }
      ],
      cottages: [],
      trees: [
        { x: 190, y: 210, s: 1.2 }, { x: 380, y: 170, s: 1.05 }, { x: 1380, y: 170, s: 1.05 },
        { x: 1560, y: 220, s: 1.2 }, { x: 160, y: 520, s: 1.15 }, { x: 1600, y: 520, s: 1.15 },
        { x: 200, y: 860, s: 1.25 }, { x: 410, y: 940, s: 1.0 }, { x: 1360, y: 940, s: 1.0 },
        { x: 1560, y: 860, s: 1.25 }
      ],
      snowballs: [
        { id: 'i_sb1', x: 640, y: 520, r: 22 },
        { id: 'i_sb2', x: 1120, y: 520, r: 22 },
        { id: 'i_sb3', x: 880, y: 690, r: 22 }
      ],
      sockets: [
        { id: 'i_sk1', x: 640, y: 365 },
        { id: 'i_sk2', x: 1120, y: 365 },
        { id: 'i_sk3', x: 880, y: 345 }
      ],
      lanterns: [],
      gifts: [
        { id: 'i_g1', x: 500, y: 400, colorIdx: 0 },
        { id: 'i_g2', x: 1260, y: 400, colorIdx: 1 },
        { id: 'i_g3', x: 490, y: 660, colorIdx: 2 },
        { id: 'i_g4', x: 1270, y: 660, colorIdx: 3 },
        { id: 'i_g5', x: 880, y: 210, colorIdx: 0 },
        { id: 'i_g6', x: 290, y: 740, colorIdx: 2 }
      ],
      stars: [
        { id: 'i_s1', x: 1470, y: 350, source: 'explore' },
        { id: 'i_s2', x: 880, y: 455, source: 'lights', hiddenUntil: 'lights' },
        { id: 'i_s3', x: 965, y: 585, source: 'minigame', hiddenUntil: 'minigame' }
      ],
      station: {
        x: 785, y: 560,
        icon: '❄️',
        label: 'Aurora Snowball Arena',
        miniGameId: 'snowball2'
      },
      npcs: [
        {
          id: 'lumi_i',
          type: 'fairy',
          name: 'Lumi',
          role: 'Aurora Guardian',
          portrait: '🧚',
          x: 740, y: 625,
          miniGame: 'snowball2',
          miniGameLabel: 'Play Challenge II',
          lines: [
            'Listen to the crystal ice sing beneath your boots! Gently push each of the 3 Enchanted Snowballs into the glowing Star Sockets along the north rim.',
            'Then test your aim against the brisk lake winds in our second Snowball Challenge to unlock the road to Starlight Castle!'
          ]
        },
        {
          id: 'bramble_i',
          type: 'snowman',
          name: 'Bramble',
          role: 'Figure Skater',
          portrait: '⛄',
          x: 1050, y: 800,
          lines: [
            'Wheee! Notice how smoothly you glide on the frozen lake! Look past the eastern ice arch for a shining star.'
          ]
        }
      ],
      objectives: [
        { id: 'gifts', type: 'gifts', target: 6, label: 'Gather lake gifts' },
        { id: 'lights', type: 'lights', target: 3, label: 'Socket enchanted snowballs' },
        { id: 'mini', type: 'minigame', label: 'Win Snowball Challenge II' }
      ],
      completionSubtitle: 'Mirror Ice Lake sparkles like a giant sapphire beneath dancing rose-gold auroras!'
    },

    // ========================================================================
    // REALM 5: STARLIGHT CASTLE (GRAND FINALE)
    // ========================================================================
    {
      id: 4,
      badge: 'Final Realm',
      name: 'Starlight Castle',
      icon: '🏰',
      clockStart: '11:55 PM',
      miniGameLabel: 'Grand Star Spire',
      miniGameId: 'spire',
      mapPos: { x: 84, y: 19 },
      worldW: 1760,
      worldH: 1120,
      spawn: { x: 880, y: 900 },
      theme: {
        snowTop: '#e3ecfa',
        snowBot: '#94a8cf',
        pathColor: 'rgba(182, 38, 56, 0.72)',
        darkness: 0.54,
        aurora: ['rgba(255, 224, 130, 0.28)', 'rgba(140, 220, 255, 0.24)', 'rgba(240, 150, 220, 0.22)']
      },
      desc: 'Five minutes to midnight! All your friends have gathered at the royal courtyard. Awaken the four Realm Braziers and restore the Grand Christmas Star atop the Spire!',
      paths: [
        { x: 880, y: 500, rx: 250, ry: 150, type: 'royalPlaza' },
        { x: 830, y: 310, w: 100, h: 660, type: 'carpet' }
      ],
      rivers: [],
      icePatches: [],
      castleFront: { x: 880, y: 300 },
      grandTree: { x: 880, y: 485 },
      cottages: [],
      trees: [
        { x: 240, y: 260, s: 1.2 }, { x: 430, y: 260, s: 1.05 }, { x: 1330, y: 260, s: 1.05 },
        { x: 1520, y: 260, s: 1.2 }, { x: 210, y: 540, s: 1.15 }, { x: 1550, y: 540, s: 1.15 },
        { x: 230, y: 830, s: 1.25 }, { x: 430, y: 910, s: 1.0 }, { x: 1330, y: 910, s: 1.0 },
        { x: 1530, y: 830, s: 1.25 }
      ],
      braziers: [
        { id: 's_b1', x: 560, y: 420, color: 'gold', label: 'Village Brazier' },
        { id: 's_b2', x: 1200, y: 420, color: 'emerald', label: 'Forest Brazier' },
        { id: 's_b3', x: 560, y: 690, color: 'pink', label: 'Candy Brazier' },
        { id: 's_b4', x: 1200, y: 690, color: 'ice', label: 'Lake Brazier' }
      ],
      gifts: [
        { id: 's_g1', x: 350, y: 390, colorIdx: 2 },
        { id: 's_g2', x: 1410, y: 390, colorIdx: 0 },
        { id: 's_g3', x: 350, y: 740, colorIdx: 3 },
        { id: 's_g4', x: 1410, y: 740, colorIdx: 1 },
        { id: 's_g5', x: 690, y: 335, colorIdx: 2 },
        { id: 's_g6', x: 1070, y: 335, colorIdx: 0 }
      ],
      stars: [
        { id: 's_s1', x: 1460, y: 570, source: 'explore' },
        { id: 's_s2', x: 880, y: 360, source: 'lights', hiddenUntil: 'lights' },
        { id: 's_s3', x: 960, y: 590, source: 'minigame', hiddenUntil: 'minigame' }
      ],
      station: {
        x: 785, y: 570,
        icon: '🌟',
        label: 'Starlight Spire Altar',
        miniGameId: 'spire'
      },
      npcs: [
        {
          id: 'santa',
          type: 'santa',
          name: 'Santa Claus',
          role: 'Keeper of Christmas',
          portrait: '🎅',
          x: 880, y: 625,
          miniGame: 'spire',
          miniGameLabel: 'Restore the Grand Star',
          lines: [
            'Ho ho ho! My dear Noelle, you brought light back to every corner of the Enchanted Kingdom!',
            'Awaken the 4 Realm Braziers to unite the magic of Village, Forest, Crossing, and Lake — and gather the 6 royal gifts.',
            'Then step to the Starlight Spire Altar to align the celestial prisms and ring the Grand Melody before midnight!'
          ]
        },
        { id: 'pip_s', type: 'elf', name: 'Pip', role: 'Cheerleader', portrait: '🧝', x: 700, y: 735, lines: ['You’ve got this, Noelle! We’re all cheering for you!'] },
        { id: 'dasher_s', type: 'reindeer', name: 'Dasher', role: 'Ready for Takeoff', portrait: '🦌', x: 1060, y: 735, lines: ['The sleigh is waxed and shining — just say the word when the Grand Star rises!'] },
        { id: 'clara_s', type: 'baker', name: 'Clara', role: 'Royal Confectioner', portrait: '🧁', x: 645, y: 550, lines: ['Warm cocoa and star cookies await everyone the instant midnight strikes!'] },
        { id: 'lumi_s', type: 'fairy', name: 'Lumi', role: 'Aurora Guardian', portrait: '🧚', x: 1115, y: 550, lines: ['The castle prisms are listening for your song, brave lantern bearer!'] }
      ],
      objectives: [
        { id: 'gifts', type: 'gifts', target: 6, label: 'Collect royal gifts' },
        { id: 'lights', type: 'lights', target: 4, label: 'Awaken 4 Realm Braziers' },
        { id: 'mini', type: 'minigame', label: 'Restore the Grand Star' }
      ],
      completionSubtitle: 'The Frost Whisper Spell shatters into golden stardust — Christmas Magic is saved forever!'
    }
  ];

  export const STORY_PAGES = [
    {
      chapter: 'Chapter I',
      title: 'The Kingdom of Winterlight',
      text: 'High beyond the whispering clouds lay the Enchanted Christmas Kingdom—where candy cane bridges hummed with laughter, cottages glowed like honey, and the Grand Christmas Star crowned Starlight Castle.'
    },
    {
      chapter: 'Chapter II',
      title: 'The Frost Whisper Spell',
      text: 'On Christmas Eve, a lonely winter spell swept through the sky. With one icy sigh, it shattered the Grand Star, dimming every fairy light and scattering Santa’s gifts across the five snowy realms.'
    },
    {
      chapter: 'Chapter III',
      title: 'A Single Warm Lantern',
      text: 'Only one flame refused to fade: the golden lantern carried by Noelle, a young apprentice with a boundless heart. With her cloak wrapped tight, she stepped into the falling snow.'
    },
    {
      chapter: 'Chapter IV',
      title: 'Friends Along the Way',
      text: 'From Pip the Toymaker Elf and Dasher the Reindeer to Clara the Baker, Lumi the Frost Fairy, and Santa Claus himself—every friend holds a puzzle, a song, and a spark of hope.'
    },
    {
      chapter: 'Chapter V',
      title: 'Before the Midnight Bell',
      text: 'Collect the lost presents, awaken the sleeping lights, uncover the hidden Christmas Stars, and climb to Starlight Castle before midnight strikes!'
    }
  ];
