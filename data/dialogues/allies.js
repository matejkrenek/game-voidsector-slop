// What allies say. The game says it from here through the Story view: game/radio.js, game/talk.js, game/execution.js
import CHATTER from '../chatter.js';
import ORDERS from '../orders.js';
import { after, joins, ours, strangers } from '../last-words.js';

export default { id: 'ally', name: 'Allies', kids: [
  { id: 'ally-chatter', name: 'On the radio', note: 'Now and then in flight, and in the talk on F', lines: CHATTER },
  { id: 'ally-joins', name: 'Recruited', note: 'When a pilot joins the player', lines: joins },
  { id: 'ally-orders', name: 'Orders and work', kids: [
    { id: 'ally-free', name: 'Sent to roam', note: 'Answer to the order on G', lines: ORDERS.free },
    { id: 'ally-form', name: 'Called back', note: 'Answer to the order on G', lines: ORDERS.form },
    { id: 'ally-fight', name: 'Attacks an enemy', lines: ORDERS.fight },
    { id: 'ally-mine', name: 'Starts mining', lines: ORDERS.mine },
    { id: 'ally-bring', name: 'Brings ore', lines: ORDERS.bring }
  ] },
  { id: 'ally-execution', name: 'Execution', kids: [
    { id: 'ally-last-ours', name: 'Last words of an ally', lines: ours },
    { id: 'ally-last-strangers', name: 'Last words of a stranger', lines: strangers },
    { id: 'ally-after', name: 'When it is done', note: 'One of the others', lines: after }
  ] }
] };
