// Everything the living room says, except for the panel. The places behind the keepsakes are
// never named: Dad is supposed to recognise them.
export const worlds=['The Snow Globe','The Toy Railway','The Christmas Flight']
// One useful idea from every guide, short enough to remember.
export const ideas=[
 ['The app and the model are two different things, and a fluent answer can still be wrong.',
  'AI reads in small pieces called tokens, so a short question about a long PDF is still a big request.',
  'It can only use what is on the desk right now, so give it the two papers that matter instead of the whole folder.',
  'An open model is only as private as the computer it runs on, so ask where that is.',
  'Start free, and pay by the month only when you keep running into the limits.',
  'The model suggests and the software around it acts, so choose a tool that shows you every change.'],
 ['You don’t need the syntax, but you do need to say clearly what the program should do, odd cases included.',
  'A source only helps if it exists and really says what you were told. Open the link and look.',
  'A scan is just a picture of the words, so check faint numbers and minus signs yourself.',
  'Ask for the formula instead of the total, and you can see where the number came from.',
  'Let AI prepare the draft, and keep the send button for yourself.',
  'Compare assistants on one task you actually do, with the same files and the same question.'],
 ['Use Search for one current fact, and save Deep Research for comparing several sources.',
  'An Artifact shows the thing you are making beside the chat, so you can try it while you talk.',
  'Access to the right email or document can matter more than a slightly better model.',
  'If your day happens in Word and Excel, try the assistant that is already in there first.',
  'After one download, a small model can chat on your own computer without any internet.',
  'Give two models the same short document, and see which one admits that something is missing.']
]
// [name, what it reminds you of]
export const keepsakes=[
 ['A tiger on skis','Down the white roof you are allowed to walk on, straight towards the fjord.'],
 ['Two red gates','They stand on the old bridge below the green spire. Lean forward on the bicycle lift and you fall off.'],
 ['Three gingerbread houses','One corner is missing. The mouse has no comment.'],
 ['A stag with a red nose','He leaps over the rooftops all year, but the nose is only for Christmas.'],
 ['A saucer on three legs','It was drawn to look as if it had just landed. It has not left yet.'],
 ['A goat made of straw','Small enough to keep indoors, and well away from the fireplace.'],
 ['A clock and twelve grapes','One grape for each stroke of midnight. Never start on the quarter bells.'],
 ['A church in one piece','Nobody built it. They carved away everything that was not a church.'],
 ['A lantern full of colours','The real ones are taller than a house and dance in time to the music.'],
 ['White sails by the harbour','All of them were cut from one and the same ball. The ball is still here.'],
 ['A little red cabin','It goes up the hill in the evening sun, with snow on the mountains behind.'],
 ['A radish in her best skirt','Carved by hand. The real dancers wilt in a few hours, but this one has been told to stay.']
]
export const carols=[['silent','Silent Night'],['tannenbaum','O Christmas Tree'],['deck','Deck the Halls'],['jingle','Jingle Bells'],['wish','We Wish You a Merry Christmas']]
export const biscuits=['A gingerbread heart. Crisp, with a hint of clove.','A jam biscuit. Always the first to go.','Another heart. Nobody is counting.','A pretzel-shaped one with pearl sugar.','A star. It was a little burnt, which is the best kind.','The last biscuit. There is no shame in it.']
export function greeting(now){
 const d=now.getDate(),m=now.getMonth()
 if(m===11&&d<24)return d===23?'Tomorrow is Christmas Eve.':24-d+' sleeps until Christmas Eve.'
 if(m===11&&d===24)return 'It is Christmas Eve.'
 if(m===11&&d<27)return 'Merry Christmas, Dad!'
 if(m===11||m===0&&d<7)return 'Christmas is still in the air.'
 return 'It is always Christmas Eve in here.'
}
// How many Sundays of Advent have passed: that many candles are lit in the window.
export function advent(now){
 if(now.getMonth()<10)return 4
 const eve=new Date(now.getFullYear(),11,24),fourth=new Date(eve);fourth.setDate(24-eve.getDay())
 let n=0;for(let k=0;k<4;k++){const s=new Date(fourth);s.setDate(fourth.getDate()-7*k);if(now>=s)n++}return n
}
