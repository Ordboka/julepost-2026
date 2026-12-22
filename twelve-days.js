// The words of the Twelve Days. Everything in [brackets] is an example for him to replace.
// habit: what the day teaches · task: one line for the calendar · check: one line for the printed sheet · book: a line from one of the guides
const TWELVE=[
{
 title:'A game for tonight',habit:'Give it the background',mins:5,need:'Just an assistant',
 task:'Ask for a game that suits exactly the people around your table.',
 why:'Ask for “a good party game” and you get the same list as everyone else. Tell it who is in the room and what is on the table, and the answer starts to fit.',
 prompt:'We are [four adults between 30 and 70] at home on [Christmas Day]. We have [a deck of cards, paper and pens] and about [45 minutes]. [One of us does not like charades or acting.]\n\nSuggest three games we could play tonight. For each one, give the rules in at most five sentences and say why it suits us.',
 check:'Does each game fit what you told it?',
 look:'Check each game against what you told it. Can you play it with what you have? Did it remember the person who dislikes charades? If a game ignores something, say so in the same chat. You do not have to start again.',
 next:'Let’s play [the second one]. Write the rules as a short card I can read aloud, and play through one example round so everyone understands. What do new players usually get wrong?',
 book:['Cora','Context is what the model has in front of it when it answers.']
},
{
 title:'Dinner from the fridge',habit:'Show it a picture',mins:10,need:'A phone with a camera',
 task:'Photograph the fridge and turn the leftovers into dinner.',
 why:'Most shops are closed on 26 December and the fridge is full. A photo is quicker than typing a list, and it shows you how well an assistant can see.',
 prompt:'Here is a photo of [my fridge]. First, list the food you can see and mark anything you are unsure about.\n\nThen suggest two dinners for [two people] that use up [the ham and the cooked potatoes] first. I also have [butter, flour, onions and ordinary spices]. It should take less than [40 minutes]. We do not eat [shellfish].',
 check:'Is the list of food right? Read it before the recipes.',
 look:'Read the list before the recipes. If it has taken a jar for something else, the dinner will be wrong too. It cannot smell the food or know how long it has been open. That part is still your job.',
 next:'You got one thing wrong: [the jar is lingonberry jam, not beetroot]. Change the first dinner to match, then give me the recipe in numbered steps, with metric measures and the oven temperature in Celsius.',
 care:'Look at the photo before you send it. Medicines, letters on the counter and people in the background do not need to come along.',
 book:['Iris','If it reads one digit of the model number wrong, though, you may get the wrong page.']
},
{
 title:'Let it ask first',habit:'Let it interview you',mins:10,need:'Something you have not decided yet',
 task:'Bring one undecided thing and let the assistant ask the questions.',
 why:'Sometimes you do not know what to tell it. Then turn it around. A few good questions can be worth more than a quick answer, and they often show you what you want.',
 prompt:'I am trying to decide [whether to repair my old bicycle or buy a new one].\n\nDo not give me advice yet. Ask me one question at a time, at most five, and wait for my answer each time. If I say I do not know, help me work out what matters.\n\nWhen you have enough, sum up what I told you in three lines. Then give me your recommendation, its biggest drawback, and the best argument for choosing the opposite.',
 check:'Do its questions build on your answers?',
 look:'Do the questions build on your answers, or could they have been sent to anyone? If it asks five things at once, write “one at a time, please”. Read the summary closely. That is where a misunderstanding is easiest to spot.',
 next:'What did you assume that I never told you? And which of my answers would change your recommendation if it were different?',
 book:['Sam','What you still need is a clear idea of what it should do.']
},
{
 title:'Ask the manual',habit:'Ask for the exact words',mins:10,need:'A manual as a PDF, or photos of its pages',
 task:'Give the assistant a long manual, ask one question and find the quote yourself.',
 why:'Nobody reads all 84 pages. An assistant can go through them in a moment, but it can also fill a gap with a guess. Ask for the exact words and you can check it in seconds.',
 prompt:'I have attached [the manual for our heat pump].\n\nAnswer only from this document: [How do I clean the filter, and how often?]\n\nGive me the steps in plain language. Then quote the exact sentences you used, with the page number. If the document does not answer the question, say so instead of guessing.',
 check:'Can you find the quote in the manual?',
 look:'Open the manual and search for the quote. Is it there, word for word? The page number may be a little off, because the page printed on the paper and the page in the file are not always the same. A quote you cannot find does not count.',
 next:'What else in this document should I know about [using it in very cold weather] that I did not think to ask? Give me at most three points, each with a quote and a page number.',
 care:'A manual is safe to share. Before you upload a contract or anything from the health service, look for names, addresses and national ID numbers, and cover them or leave the document out. If a file is too large, send only the pages you need.',
 book:['Ada','If an assistant says a warranty lasts five years, ask for the exact sentence and find it in the document yourself.']
},
{
 title:'Trace a claim',habit:'Follow it back to the source',mins:10,need:'A headline or a post that made you wonder',
 task:'Follow one claim from the news back to where it started.',
 why:'Numbers change a little each time they are retold. An assistant that can search the web is good at finding the trail, as long as you walk the last few steps yourself.',
 prompt:'I read this: “[paste the claim here, for example that one glass of red wine a day is good for the heart]”\n\nSearch the web and find out where it comes from. Tell me:\n1. Who said it first, with a link and a date\n2. What the original actually says, in a short quote\n3. Whether the version I read matches it, goes further or leaves something out\n\nKeep what you found separate from what you think. If you cannot search, or cannot find the original, tell me.',
 check:'Does the link open, and does it say that?',
 look:'Open the link. Does the page exist, and does it say what the assistant says it does? An article about a study is not the study. If the link is dead or the quote is missing, you still do not know, and that is worth knowing.',
 next:'Now look for a source that does not build on the first one, such as a public record or a separate study. If they disagree, show me where. If you find none, say so plainly.',
 book:['Liv','A realistic title and author can be invented, and a real page can be misread.']
},
{
 title:'A budget that adds up',habit:'Ask for the formula',mins:15,need:'A spreadsheet and some rounded numbers',
 task:'Build a small household budget with formulas you can check.',
 why:'A finished total is hard to check. A formula shows its working, and it keeps working when the price of electricity changes.',
 prompt:'Help me make a simple household budget in [Excel in Norwegian]. Use function names and separators that work in that version.\n\nPer month, in kroner: [income after tax 40 000, housing 12 000, food 7 000, electricity 2 000, car 3 500, subscriptions 900].\nOnce a year: [insurance 14 000, holidays 30 000].\n\nMake a table I can paste into the sheet. Spread the yearly costs over twelve months. Use formulas for the total and for what is left each month, and explain each formula in one sentence.',
 check:'Change one number. Does the total move?',
 look:'Do one sum by hand. With the example numbers, about 10 933 kroner should be left each month. Then change one number in the sheet. If the total does not move, you were given a number instead of a formula.',
 next:'Add a column for an expensive winter month where [electricity costs twice as much]. Keep it all as formulas, and tell me which cells I can safely change to try other numbers.',
 care:'Rounded amounts are enough. Leave out account numbers and your national ID number, and never give an assistant a password or a BankID code.',
 book:['Max','If the total looks strange, you can click the cell and see which rows it counted.']
},
{
 title:'Explain it back',habit:'Learn it in your own words',mins:10,need:'Something you have always wondered about',
 task:'Learn one thing properly by explaining it back.',
 why:'Reading a clear explanation feels like understanding. Saying it back in your own words shows whether you do. New Year’s Eve comes with a good question of its own.',
 prompt:'I am curious about [why fireworks have different colours]. I know [a little chemistry from school, most of it forgotten].\n\nExplain it in about 200 words, with one comparison from everyday life. Then ask me to explain it back to you in my own words, and wait.\n\nWhen I have tried, tell me what I got right, what I missed, and where your comparison stops being accurate.',
 check:'Did it correct something you actually wrote?',
 look:'Answer without scrolling up. A useful reply points at something you actually wrote. If all you get is praise, ask what a teacher in the subject would have corrected.',
 next:'Take me one step further: [why is blue the hardest colour to make?] Tell me which part of your explanation was simplified, and what I could look up to check it.',
 book:['Ada','The model is good at likely text, and an invented fact can sound very likely.']
},
{
 title:'The story behind a photo',habit:'You remember, it writes',mins:15,need:'One old photo and what you remember',
 task:'Get the story behind one old photo written down.',
 why:'Old photos lose their stories when nobody writes them down. You have the memories. An assistant can put them in order, as long as it does not make up the rest.',
 prompt:'I want to write down the story behind an old photo. This is what I remember, in no particular order: [who is in it, where it was, roughly which year, what happened just before, what we said, what I am unsure about].\n\nWrite about 150 words to keep with the photo. Stay close to my own words. Do not add anything I have not told you, and write “not certain” where I am unsure.\n\nThen ask me three questions that might help me remember more.',
 check:'Is there anything in it you never said?',
 look:'Read it for things you never said. A sunny day or a happy smile slips in easily. Take it out if it was not so. Does it still sound like you? If not, ask for plainer words.',
 next:'Here are my answers: [what I remembered]. Work them in and leave the rest as it is. Then suggest a file name for the photo that begins with the year, so my photos sort themselves by date.',
 care:'You do not need to upload the photo. The story is enough. Leave out health and other private matters about people who are still with us.',
 tip:'Tell it in Norwegian if that is how you remember it. You can talk instead of typing, too. Most phone keyboards have a microphone.',
 book:['Iris','Cover or remove what the question doesn’t need, such as your national identity number, signature or account number.']
},
{
 title:'The difficult letter',habit:'Keep the last word',mins:10,need:'A message you have been putting off',
 task:'Draft the message you have been putting off. You decide whether to send it.',
 why:'The hard part of a complaint or a refusal is often the first sentence. Let the assistant write a draft, and keep the facts, the tone and the send button for yourself.',
 prompt:'Help me write to [the company that delivered our sofa].\nWhat happened: [it was ordered in October, arrived on 12 December and has a tear in one arm].\nWhat I want: [a new cover, at no cost] by [31 January].\n\nWrite it in [Norwegian bokmål], friendly but firm, in at most 150 words. Do not add facts, threats or legal claims I have not given you. Below the letter, list anything important that I have left out.',
 check:'Is every sentence true?',
 look:'Go through it one sentence at a time. Is it true? Would you say it out loud to this person? Assistants like to apologise and exaggerate on your behalf. Cross that out.',
 next:'Now read it as the person who will receive it. What might annoy you, and what could be misunderstood? Change only those sentences, and show me the old and new versions side by side.',
 care:'“A neighbour” or “my doctor” works as well as a real name. You can fill in names and customer numbers yourself before you send it.',
 book:['Alex','A draft is easy to change, but a sent message isn’t.']
},
{
 title:'One trip, two assistants',habit:'Compare on something real',mins:15,need:'Two different assistants. Free versions are fine',
 task:'Send the same trip to two assistants and compare the plans.',
 why:'You learn more from one real task than from any test in a newspaper. A trip works well, because you can check a good deal of it yourself.',
 prompt:'Plan [a long weekend] in [Copenhagen] in [late February] for [two people] travelling from [Oslo]. Our budget is about [8 000 kroner] including travel. We like [good food, old buildings and slow mornings]. We would rather avoid [long queues].\n\nMake a table with morning, afternoon and evening for each day, and a rough cost in kroner. Below it, list everything I must check before I book, such as opening hours, prices and timetables, and where to check it.',
 check:'Look up two details from each plan.',
 look:'Send exactly the same words to both, each in a new chat. Then pick two details from each plan, such as an opening hour and a travel time, and look them up. Which plan holds up? Which one was more open about what it did not know?',
 next:'Another assistant made this plan for the same trip: [paste the other plan]. Where do the two disagree on facts, and what should I check? Then take the best from both and make a version for a day of heavy rain.',
 care:'Planning does not need passport numbers, card details or booking codes.',
 book:['Eve','The best test is a task you actually have.']
},
{
 title:'Build a scorekeeper',habit:'Try to break it',mins:15,need:'A computer is easiest',
 task:'Have a small scorekeeping app built, then try to break it.',
 why:'You can describe a small tool and have it a few minutes later. The skill is saying what it should do, and then testing whether it does.',
 prompt:'Make a scorekeeper for [a card game with 2 to 6 players] as one complete HTML file that works without internet.\n\nI want to type in the names, add each player’s points for a round and see the running totals. An Undo button should remove the whole last round. “New game” should ask before it clears anything. [The lowest total wins.]\n\nUse large buttons that work on a phone, and write the text in [Norwegian]. If any rule is unclear, ask me before you start.',
 check:'Does Undo take away the whole round?',
 look:'If you can see the app beside the chat, try it there. If you only get code, ask how to save it and open it in your browser. Play two rounds with easy numbers, then press Undo. Did the whole round disappear? What happens if you leave a score empty?',
 next:'I tested it. I did this: [pressed Undo after round two]. I expected [both players to lose their points from that round]. Instead [only one of them did]. Fix that and nothing else, give me the whole file again, and tell me two more things to test.',
 book:['Sam','A test pairs something you put in with the result you expect.']
},
{
 title:'How I like to be helped',habit:'Write down what works',mins:15,need:'Your notes from the other days',
 task:'Write your own instructions for the assistant, and plan an evening of getting it all in order.',
 why:'By now you know what annoys you and what helps. Write it down once, and you do not have to explain it in every new chat.',
 prompt:'Help me write a short note about how I like to be helped by an AI assistant, so I can reuse it in new chats. I already know this much: [I want the short answer first, and I want to know when you are unsure].\n\nInterview me, one question at a time, at most six. Ask what I will use you for, what I know well, what is new to me, which language I prefer and what I find irritating.\n\nThen write the note in my voice, in at most 120 words. Leave out anything private that you do not need.',
 check:'Do you recognise yourself in it?',
 look:'Would you recognise yourself in it? Cut what is only polite. Then try it: start a new chat, paste the note at the top and ask something from an earlier day. Is the answer better?',
 next:'I am going to spend an evening getting set up with an AI assistant, together with someone who can help. These are my notes from twelve days of trying things: [paste your notes here]. I got stuck on [reading long answers on my phone].\n\nSuggest a plan for the evening with at most four things, the most useful first, and a short list of what we should have ready.',
 care:'Some assistants can save standing instructions in their settings. A note on your phone works just as well. Keep addresses, health and ID numbers out of it.',
 book:['Cora','Many assistants can carry details from one chat to the next, such as your hobbies or your allergies.']
}
]
