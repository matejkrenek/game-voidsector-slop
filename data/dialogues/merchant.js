// What merchants say (game/merchants.js, game/trade.js). One child for each of them, id = that of data/merchants.js. lines: one is said at random, asks: what the player can ask, to any depth, do: what the game does after the answer. Ids must not change.
// <id>-hail: heard when one arrives, <id>-idle: said by themselves, <id>-talk: the talk, -thanks: something was bought, -poor: the player cannot pay, -bye: the end.
// The game fills in {where} (north-east…), {far} (as in the HUD) and {what} (a material). <id>-ore is offered only with something to mine nearby and <id>-home only when the base stands
export default { id: 'merchant', name: 'Merchants', kids: [
  { id: 'zib', name: 'Zib', kids: [
    { id: 'zib-hail', name: 'Arriving', note: 'Heard when they come out of light speed. {where} = the direction, such as north-east', lines: [
      'Greetings, local lifeform. Zib is {where} of you with perfectly normal goods.',
      'This is a standard merchant, {where} of you. Please remain standard.',
      'Zib here, {where}. I bring garden gnomes from nine galaxies. Eight of them approved the export.'
    ] },
    { id: 'zib-idle', name: 'On the radio', lines: [
      'In my galaxy everybody has a flamingo by the door. It keeps the other flamingos away.',
      'A customer asked if the black hole is real. I said yes. He asked for a bag. There is no more bag.',
      'I am a very ordinary merchant. My mother is ordinary. All four of her.',
      'The gnome does not move when you look at it. This is a feature.',
      'I tried your human tea. I have now seen the number seven.',
      'Lava lamps are illegal in two galaxies. I sell them only in the rest.',
      'My saucer has no front. I have chosen one, to be polite.',
      'I counted my eyes this morning. Same as yesterday. A good day.',
      'Please do not feed the tentacle. It has a job.',
      'Everything here is mass produced. The mass was very surprised.'
    ] },
    { id: 'zib-thanks', name: 'Something was bought', lines: [
      'A classic! Every home has one. Every home where I come from.',
      'Sold. The warranty covers this dimension only.',
      'Wonderful. Your dock can attach it. If it hums, hum back.'
    ] },
    { id: 'zib-poor', name: 'The player cannot pay', lines: [
      'You are missing matter. This is common among small lifeforms.',
      'The price is fixed by the laws of physics. I asked. They would not move.'
    ] },
    { id: 'zib-bye', name: 'Goodbye', lines: [
      'Farewell. Water the gnome.',
      'Goodbye, local lifeform. Stay ordinary.'
    ] },
    { id: 'zib-talk', name: 'Talk', lines: [
      'Welcome to a normal shop. I have practised this sentence.',
      'Come in, come in. All sizes shown are approximate, and so am I.',
      'Ah, a customer with two eyes. Classic. I like classic.'
    ], asks: [
      { id: 'zib-ore', ask: 'Seen any good ore?', note: 'Offered with something to mine nearby. {what} = the material, {where} = the direction, {far} = how far', lines: ['My antennae say {what}, {where}, about {far}. They also say soup. Ignore the soup.', '{what} is resting {where} of here, {far} away. It does not know it is ore yet.'] },
      { id: 'zib-home', ask: 'Which way is my base?', note: 'Offered when the base stands. {where} = the direction, {far} = how far', lines: ['Your nest is {where}, {far} away. It has no flamingo. I worry.', '{where}, {far}. I scanned it. Structurally sound, decoratively empty.'] },
      { id: 'zib-from', ask: 'Where are you from?', lines: ['The ninth galaxy on the left. You cannot miss it. I did, on the way back.', 'A place with six suns and one shadow. We take turns with it.'] },
      { id: 'zib-back', ask: 'Is there a way home?', lines: ['Yes. It takes four billion years, but the view is nice.', 'I have a map. It is of a different universe, but a very good map.'] },
      { id: 'zib-doubles', ask: 'Have you met my double?', lines: ['All of you look the same to me. So, yes. Constantly.', 'I met mine. We merged for a weekend. It was too much Zib.'] },
      { id: 'zib-gnome', ask: 'What is a gnome for?', lines: ['It guards the garden. If you have no garden, it guards the idea of one.', 'Nobody knows. That is why every galaxy has them.'] },
      { id: 'zib-danger', ask: 'Who should I avoid?', lines: ['The Twin. It bought one mirror from me and has been angry since.', 'Anything larger than a moon that is moving towards you. This is general advice.'] },
      { id: 'zib-alone', ask: 'Do you not get lonely?', lines: ['I share my head with three opinions. It is quite busy.', 'I have the tentacle. We play cards. It cheats.'] },
      { id: 'zib-ship', ask: 'What do you fly?', lines: ['A family saucer. Good mileage, terrible corners. It has none.', 'The most common model there is. You really have never seen one? Look up more.'] },
      { id: 'zib-advice', ask: 'Any advice?', lines: ['Never turn your back on a pocket black hole. It has no back either, so it is rude.', 'When lost, fly in a circle. You will still be lost, but with confidence.'] }
    ] }
  ] },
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
  ] },
  { id: 'quasar', name: 'Big Quasar', kids: [
    { id: 'quasar-hail', name: 'Arriving', note: 'Heard when they come out of light speed. {where} = the direction, such as north-east', lines: [
      'Yo yo, Big Quasar in the sector! {where} of you, trunk full of bass, neck full of gold.',
      'That boom you feel is me, homie, {where} of you. Roll up and get shiny.',
      'Lowrider coming in slow, {where} of you. Your ship looks naked, fam. I can fix that.'
    ] },
    { id: 'quasar-idle', name: 'On the radio', lines: [
      'They say there is no sound in space. They never sat behind my subwoofers.',
      'I put chrome spinners on an asteroid once. Best looking rock in the belt.',
      'Rule one: get iron. Rule two: turn iron into gold. Rule three: hang it on the ship.',
      'I dropped a mixtape in the black hole. It is still dropping, homie.',
      'Somebody asked me to turn it down. I do not know that button.',
      'Diamonds are just rocks that believed in themselves.',
      'My chain is so heavy it has its own little moon. We named him Kevin.',
      'Pirates pulled up on me yesterday. They left with matching grills. Business is business.',
      'Keep it low, keep it slow, keep your shields up.',
      'My grandma flew this lowrider. She had more bass.'
    ] },
    { id: 'quasar-thanks', name: 'Something was bought', lines: [
      'Ayy, that is what I am talking about! Get that on the ship and roll slow.',
      'Drip secured. Your dock will hook it up, homie.',
      'Look at you! They will see that shine two sectors away.'
    ] },
    { id: 'quasar-poor', name: 'The player cannot pay', lines: [
      'Pockets looking light, homie. Go hit some rocks and come back.',
      'I got love for you, but the gold does not. Bring more.'
    ] },
    { id: 'quasar-bye', name: 'Goodbye', lines: [
      'Stay shiny, homie. One love.',
      'Peace! If anybody asks who iced you out, say Quasar.'
    ] },
    { id: 'quasar-talk', name: 'Talk', lines: [
      'What is good, homie! Step in, watch the speakers, do not touch the paint.',
      'Welcome to the trunk. Chains on the left, bass everywhere.',
      'There he is! Or she. Or it. Everybody is a homie here.'
    ], asks: [
      { id: 'quasar-ore', ask: 'Seen any good ore?', note: 'Offered with something to mine nearby. {what} = the material, {where} = the direction, {far} = how far', lines: ['Word is there is {what} {where}, like {far} out. Go get that bag.', '{what}, {where}, {far}. I would grab it, but I just did my nails.'] },
      { id: 'quasar-home', ask: 'Which way is my base?', note: 'Offered when the base stands. {where} = the direction, {far} = how far', lines: ['Your crib is {where}, {far} out. Nice spot. Needs a gold roof.', '{where}, {far}, homie. It is the quiet one. We should talk about that.'] },
      { id: 'quasar-from', ask: 'Where are you from?', lines: ['South side of the Quasar Belt. One street, forty speakers, no sleep.', 'Same hole as everybody, homie. I just came out of it with better rims.'] },
      { id: 'quasar-back', ask: 'Is there a way home?', lines: ['Home is where the bass hits. But no. I checked.', 'If you find it, call me. I left the oven on.'] },
      { id: 'quasar-doubles', ask: 'Have you met my double?', lines: ['Yeah, and no chain on them. I felt so bad I gave them a discount.', 'Met mine. He sells insurance. We both cried.'] },
      { id: 'quasar-drip', ask: 'How do I get more style?', lines: ['Start with the chain. Then a bigger chain. Then we talk.', 'Underglow, homie. If the void cannot see you, what are you even doing?'] },
      { id: 'quasar-danger', ask: 'Who should I avoid?', lines: ['Hive Queen. No taste, no manners, too many cousins.', 'Anybody in a red ship with no music on. That is a serious person.'] },
      { id: 'quasar-alone', ask: 'Do you not get lonely?', lines: ['With this much bass? Everybody within a light year is at my party.', 'Sometimes, homie. Then I polish Kevin and it is all good.'] },
      { id: 'quasar-ship', ask: 'What do you fly?', lines: ['A lowrider, custom. The hood is long because the story is long.', 'Six tons of ship, nine tons of speakers. Do the maths. I did not.'] },
      { id: 'quasar-advice', ask: 'Any advice?', lines: ['Pay your crew first, then your fuel, then your jeweller. Me. I am your jeweller.', 'Never dash with a drink in your hand.'] }
    ] }
  ] }
] };
