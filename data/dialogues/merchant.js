// What merchants say (game/merchants.js, game/trade.js). One child for each of them, id = that of data/merchants.js. lines: one is said at random, asks: what the player can ask, to any depth, do: what the game does after the answer. Ids must not change.
// <id>-hail: heard when one arrives, <id>-idle: said by themselves, <id>-talk: the talk, -thanks: something was bought, -poor: the player cannot pay, -bye: the end.
// The game fills in {where} (north-east…), {far} (as in the HUD) and {what} (a material). <id>-ore is offered only with something to mine nearby and <id>-home only when the base stands
export default { id: 'merchant', name: 'Merchants', kids: [
  { id: 'osso', name: 'Osso', kids: [
    { id: 'osso-hail', name: 'Arriving', note: 'Heard when they come out of light speed. {where} = the direction, such as north-east', lines: [
      'Osso\'s Caravan, passing {where} of you. Everything festive, nothing stolen. Mostly.',
      'Hello, small ship! Big ship here, {where}. Come closer and hail me, I have baubles.',
      'Trader Osso, {where} of you. I brake for customers.'
    ] },
    { id: 'osso-idle', name: 'On the radio', lines: [
      'Somebody out here says I owe him a fuel pump. Lies. I owe him two.',
      'I came through the hole with four hundred crates of Christmas. Nobody here had heard of it. A clean market!',
      'In my galaxy it is snowing now. Here nothing falls. Everything just floats and looks at you.',
      'A container of candles is still a container of fire, my mother used to say.',
      'I sold a snowman to a mining colony. They tried to refine it.',
      'Third crate on the left is humming carols again. I do not sell that crate.',
      'You know what a pilot needs? Guns, yes. But also a hat.',
      'I am only passing through. I have been only passing through for eleven years.',
      'If the lights blink twice, that is normal. If they blink three times, throw them at somebody.',
      'The Hive Queen bought a wreath once. Very polite. Ate the invoice.'
    ] },
    { id: 'osso-thanks', name: 'Something was bought', lines: [
      'Sold! Wear it in good health. Or crash in it with style.',
      'Excellent taste. Terrible bargaining. My favourite kind of customer.',
      'Yours! Your dock can put it on. I only sell, I do not climb on wings.'
    ] },
    { id: 'osso-poor', name: 'The player cannot pay', lines: [
      'Your pockets echo, friend. Dig a little and come back.',
      'For that I could sell you the empty box.'
    ] },
    { id: 'osso-bye', name: 'Goodbye', lines: [
      'Safe skies! Tell the others Osso has baubles!',
      'Go, go. And mind my crates.'
    ] },
    { id: 'osso-talk', name: 'Talk', lines: [
      'Ah, a customer! Or a pirate. You have a customer\'s face. Come, look.',
      'Welcome, welcome! Touch anything. If it falls off, it was already loose.',
      'You again? Or somebody who looks like you. In this galaxy one never knows. Discount for both!'
    ], asks: [
      { id: 'osso-ore', ask: 'Seen any good ore?', note: 'Offered with something to mine nearby. {what} = the material, {where} = the direction, {far} = how far', lines: ['{what}, {where} of here, {far} or so. I would dig it myself, but look at these hands.', 'My scale twitched when I passed {where}. {what}, distance {far}. No charge. This time.'] },
      { id: 'osso-home', ask: 'Which way is my base?', note: 'Offered when the base stands. {where} = the direction, {far} = how far', lines: ['That little lamp {where}, {far} away? Yours, I think. It could use a garland.', '{where}, {far}. I nearly parked on it.'] },
      { id: 'osso-from', ask: 'Where are you from?', lines: ['Port Lanterna. Two moons, one market, no parking. You will not find it on these maps. I tried.', 'From the other side of the hole. Same as you, I think. You have the same tired eyes.'] },
      { id: 'osso-back', ask: 'Is there a way home?', lines: ['If there was a road back, I would be charging toll on it.', 'The hole takes, friend. I have never seen it give change.'] },
      { id: 'osso-doubles', ask: 'Have you met my double?', lines: ['Met him last week. Better manners, worse ship. He did not buy anything.', 'There is one of everybody here. Mine sells umbrellas. In space! The shame.'] },
      { id: 'osso-christmas', ask: 'What is Christmas?', lines: ['You hang lights on things and are kind to people for three days. Then you sell the lights.', 'A holiday. You give away things you wanted to keep. Terrible for business, wonderful for trade.'] },
      { id: 'osso-danger', ask: 'Who should I avoid?', lines: ['Red ships. If it is red and not a bauble, turn around.', 'Foundry Zero does not haggle. Avoid anybody who does not haggle.'] },
      { id: 'osso-alone', ask: 'Do you not get lonely?', lines: ['Lonely? I have forty snowmen in the hold. They are excellent listeners.', 'Sometimes. Then I put the lights on and it passes. Mostly.'] },
      { id: 'osso-ship', ask: 'What do you fly?', lines: ['The Caravan! Half of it is ship and half is stock. Please do not ask which half.', 'A barge. She has two speeds: slow, and discount.'] },
      { id: 'osso-advice', ask: 'Any advice?', lines: ['Never buy a compass from me. The rest is fine.', 'Unload before you fight. Dead men carry no iron.'] }
    ] }
  ] },
  { id: 'quill', name: 'Auntie Quill', kids: [
    { id: 'quill-hail', name: 'Arriving', note: 'Heard when they come out of light speed. {where} = the direction, such as north-east', lines: [
      'Kettle is on, dear. I am {where} of you, the round one with the dome.',
      'Auntie Quill here, {where} of you. You look cold. Come and see something nice.',
      'Yoo-hoo! {where}, dear. Do not shoot, I have just dusted.'
    ] },
    { id: 'quill-idle', name: 'On the radio', lines: [
      'I knit in the asteroid belts. It keeps the hands warm and the pirates confused.',
      'They all come in shouting and shooting, and they all leave with a little bell.',
      'My tea house used to be on a planet, dear. The planet was moved. Nobody left a note.',
      'I put a wreath on the airlock and the airlock stopped squeaking. Make of that what you will.',
      'You are too thin. Is there no soup in your hold? There is only iron in your hold, is there not.',
      'When I was a girl we decorated comets. They came back every seventy years, still wearing it.',
      'The Cathedral sings slightly flat this time of the year. I wrote to them.',
      'Do be careful with the red ones, dear. Nobody ever knitted them anything.',
      'I do like it here. The stars are strange, but the sugar is the same.',
      'A light in the window, that is all a home is. You can put a window on anything.'
    ] },
    { id: 'quill-thanks', name: 'Something was bought', lines: [
      'Oh, that will suit you beautifully. Have your dock hang it up properly.',
      'Lovely choice, dear. I packed a biscuit with it.',
      'There. Now somebody will be happy to see you coming.'
    ] },
    { id: 'quill-poor', name: 'The player cannot pay', lines: [
      'Not to worry, dear. I will keep it behind the counter for you.',
      'A little short? Dig, dear, then come back. The tea stays warm.'
    ] },
    { id: 'quill-bye', name: 'Goodbye', lines: [
      'Fly safely, dear. Wear the hat.',
      'Off you go. Write to somebody!'
    ] },
    { id: 'quill-talk', name: 'Talk', lines: [
      'There you are! Sit down. Well, float down. Tea?',
      'Oh, look at your poor bare ship. Let us find it something to wear.',
      'Hello, dear. Mind the step, there is no step.'
    ], asks: [
      { id: 'quill-ore', ask: 'Seen any good ore?', note: 'Offered with something to mine nearby. {what} = the material, {where} = the direction, {far} = how far', lines: ['There is something shiny {where}, dear. {what}, about {far}. I go around it, it snags the wool.', '{what}, I believe. {where}, {far} away. Do wear gloves.'] },
      { id: 'quill-home', ask: 'Which way is my base?', note: 'Offered when the base stands. {where} = the direction, {far} = how far', lines: ['{where}, dear, {far}. I waved, but nobody was in.', 'Yours is the one {where}, {far} from here. Sweet little thing. It needs a tree.'] },
      { id: 'quill-from', ask: 'Where are you from?', lines: ['A town with a clock that was always late. I left on time and here I am.', 'Oh, from the old side of the sky. One day I flew round a corner and there was no corner.'] },
      { id: 'quill-back', ask: 'Is there a way home?', lines: ['I looked for it for years, dear. Then I put up curtains.', 'Perhaps. But one should always leave a light on, in case the way finds you.'] },
      { id: 'quill-doubles', ask: 'Have you met my double?', lines: ['I met mine. She takes sugar. We do not speak.', 'A young thing just like you, but frowning. I gave them a bell. It did not help.'] },
      { id: 'quill-christmas', ask: 'What is Christmas?', lines: ['It is when it is darkest, dear, and everybody agrees to do something about it.', 'You put a tree indoors and nobody asks why. It is the best day there is.'] },
      { id: 'quill-danger', ask: 'Who should I avoid?', lines: ['The Leviathan, dear. It does not mean any harm. That is what makes it so heavy.', 'Anybody who says they are only following orders.'] },
      { id: 'quill-alone', ask: 'Do you not get lonely?', lines: ['I have customers, dear. Some of them even come back.', 'In the evenings. But where is evening here? So hardly ever.'] },
      { id: 'quill-ship', ask: 'What do you fly?', lines: ['A tea house with engines. The engines are the less reliable part.', 'She was a dome on a hotel once. She still thinks she has guests.'] },
      { id: 'quill-advice', ask: 'Any advice?', lines: ['Dock before you are tired, dear, not after.', 'Be kind to your pilots. I have heard what some people do with theirs.'] }
    ] }
  ] },
  { id: 'tamm', name: 'Brother Tamm', kids: [
    { id: 'tamm-hail', name: 'Arriving', note: 'Heard when they come out of light speed. {where} = the direction, such as north-east', lines: [
      'Peace, traveller. The Pilgrim drifts {where} of you, with lights for the dark.',
      'I am {where} of you. I am in no hurry. I have never been in a hurry.',
      'Brother Tamm, {where}. I carry candles, bells and a very old joke.'
    ] },
    { id: 'tamm-idle', name: 'On the radio', lines: [
      'I took a vow of silence once. It lasted until the radio broke and I missed it.',
      'Two spheres. One holds water, the other holds snow. I will not tell you which one is leaking.',
      'Every bell I sell has been rung once, to be sure it is honest.',
      'I asked the black hole why. It is still thinking.',
      'There is a monastery on a comet. We pass through the same prayer every ninety years.',
      'I met a pilot who wanted to go home. I sold them a star. They seemed to understand.',
      'The dark is not empty. It is only unlit. This is, I admit, good for my business.',
      'They say this galaxy is the wrong one. It does not know that. Be gentle with it.',
      'I have counted the stars here. There is one too many.',
      'The old joke? A robot, a monk and a snowman dock at a station. I have forgotten the rest. I still laugh.'
    ] },
    { id: 'tamm-thanks', name: 'Something was bought', lines: [
      'May it shine longer than you need it.',
      'It is yours. It was perhaps always yours, I only carried it.',
      'Good. Somebody lost out there will see it.'
    ] },
    { id: 'tamm-poor', name: 'The player cannot pay', lines: [
      'You have less than it costs. This is no failing, only a number.',
      'Patience. The rocks are full, and I am slow.'
    ] },
    { id: 'tamm-bye', name: 'Goodbye', lines: [
      'Go gently.',
      'We will meet again. The sky is round, I think.'
    ] },
    { id: 'tamm-talk', name: 'Talk', lines: [
      'Peace to your engines. Look around. Nothing here is urgent.',
      'You came. Or I came. It is hard to say, with everything moving.',
      'Welcome. I sell small joys at a fair price.'
    ], asks: [
      { id: 'tamm-ore', ask: 'Seen any good ore?', note: 'Offered with something to mine nearby. {what} = the material, {where} = the direction, {far} = how far', lines: ['Something waits in the rock {where}, {far} from us. {what}. It has waited longer than you.', 'I heard {what} sing {where}. {far}. Listen for it.'] },
      { id: 'tamm-home', ask: 'Which way is my base?', note: 'Offered when the base stands. {where} = the direction, {far} = how far', lines: ['{where}, {far}. You knew this. You wanted to hear somebody say it.', 'Your light is {where}, {far} away. It is a good light. Small, but on.'] },
      { id: 'tamm-from', ask: 'Where are you from?', lines: ['From a quiet world. It became too loud when I started to snore.', 'I was sent out to find silence. I found this place. It is close enough.'] },
      { id: 'tamm-back', ask: 'Is there a way home?', lines: ['Every way is a way home, if one is stubborn. Yours may need a very large engine.', 'The hole split what fell in. Perhaps what is split can be joined. I only sell candles.'] },
      { id: 'tamm-doubles', ask: 'Have you met my double?', lines: ['Yes. They asked me the same question about you.', 'I met myself. We sat for a day and said nothing. It was the best talk I ever had.'] },
      { id: 'tamm-christmas', ask: 'What is Christmas?', lines: ['A candle lit by somebody who could have stayed in bed.', 'We remember that small things arrive in the cold, and that they matter.'] },
      { id: 'tamm-danger', ask: 'Who should I avoid?', lines: ['The one with your face. The others only want your ship.', 'Fear the quiet ones. Except me. I am only slow.'] },
      { id: 'tamm-alone', ask: 'Do you not get lonely?', lines: ['Alone, often. Lonely, on Tuesdays.', 'I have the bells. When I ring one, somebody always answers. Even if it is only the hull.'] },
      { id: 'tamm-ship', ask: 'What do you fly?', lines: ['The Pilgrim. She was a tanker. She gave up fuel, as I gave up shoes.', 'An old ship. She creaks in prayer.'] },
      { id: 'tamm-advice', ask: 'Any advice?', lines: ['Leave before you are asked to, and stay a little after you are.', 'When the power goes out, breathe slowly. There is more air than fear.'] }
    ] }
  ] }
] };
