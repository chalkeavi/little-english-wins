const rows = `I am, you are, she is|Use am with I, is with one other person or thing, and are with you, we, or they.|I am ready. She is at home. They are busy.|I ___ ready.|am|is|are
Was and were|Use was with I, he, she, or it. Use were with you, we, or they.|I was early. We were at the station.|We ___ at home yesterday.|were|was|are
Have and has|Use has with he, she, and it. Use have with I, you, we, and they.|She has a key. They have a plan.|My sister ___ a bicycle.|has|have|having
Had|Use had for something someone owned or experienced in the past.|I had a cold last week. They had a short break.|Yesterday I ___ a headache.|had|has|have
Do and does|Use does for he, she, or it in a present question. Use do with I, you, we, or they.|Do you walk to work? Does he walk to work?|___ she cook dinner on Fridays?|Does|Do|Are
Did|Begin a past question with did and use the simple form of the action word.|Did you call? Did they buy rice?|Did you ___ the teacher yesterday?|call|called|calls
Can and could|Use can for an ability now. Use could for an ability in the past or for a polite request.|I can swim. At ten I could swim. Could you speak slowly?|When I was five, I ___ read short books.|could|can|am
Should|Use should to give advice. Follow it with the plain action word.|You should rest. We should leave early.|You should ___ the schedule.|check|checks|checked
Would|Use would like to ask for something politely.|I would like a glass of water. Would you like a seat?|I would ___ some tea, please.|like|likes|liked
Everyday habits|Use the simple present to talk about habits. Often add s to the action with he, she, or it.|I walk to work. She walks to work.|He ___ tea every morning.|drinks|drink|drinking
Happening now|Use am, is, or are plus an action ending in ing.|I am reading. We are cooking.|They are ___ dinner now.|cooking|cook|cooked
Finished actions|Use the past form when something finished. Many words end in ed, but some change in other ways.|I cleaned the shelf. She went home.|Yesterday she ___ to the clinic.|went|goes|go
Future with will|Use will with the plain action word to talk about a future decision or promise.|I will call tonight. We will help.|I will ___ you tomorrow.|call|called|calls
Plans with going to|Use am, is, or are plus going to for a plan you already have.|I am going to visit my aunt. They are going to cook.|We ___ going to leave at seven.|are|is|be
A and an|Use a before a consonant sound and an before a vowel sound.|a chair, an apple, an hour, a uniform|She has ___ umbrella.|an|a|some
The|Use the when the listener knows which person or thing you mean.|I saw a dog. The dog had a red collar.|Please close ___ door beside you.|the|an|some
Where things are|Use in for inside, on for a surface, and under for a lower position.|The keys are in the bag. The bag is on the chair.|You can put the cup ___ the table.|on|at|to
When things happen|Use at for clock times, on for days, and in for months.|at seven, on Friday, in May|We meet ___ Monday.|on|at|to
Question words|Use who for a person, where for a place, and when for a time.|Who called? Where is the shop? When does it open?|___ is the nearest bus stop?|Where|Who|When
Sentence order|A basic sentence often starts with the person or thing, then the action, then what the action affects.|Mira reads books. Sam washes cups.|Pick the natural sentence.|Mira reads books.|Reads Mira books.|Books Mira reads.
There is and there are|Use there is for one thing and there are for more than one.|There is a cup here. There are two cups there.|There ___ three books on the shelf.|are|is|am
Some and any|Use some in many positive statements and any in many ordinary questions and negative statements.|We have some rice. Do we have any milk? We do not have any bread.|We do not have ___ milk.|any|a|an
Countable and uncountable|Use many for things you can count one by one. Use much for things you normally measure, such as water.|How many apples? How much water?|How ___ chairs do we need?|many|much|little
Making comparisons|For many short words, add er and use than. For many longer words, use more and than.|This bag is lighter than mine. That seat is more comfortable than this one.|This box is ___ than that one.|heavier|heaviest|heavy
Present perfect with since|Use have or has plus a past form to describe something that started earlier and is still true. Since names its starting point.|We have lived here since May. She has worked here since 2020.|I have lived here ___ 2020.|since|for|at
Polite requests|Could you and would you are useful ways to ask for help politely.|Could you carry this? Would you close the window?|Could you ___ the address for me?|write|writes|wrote
Connecting ideas|Use and to add, but to show a difference, and because to give a reason.|I brought tea and bread. I walked because the bus was late.|I took an umbrella ___ it was raining.|because|but|or
Possessives|Use my, your, his, her, our, and their before something that belongs to someone.|This is my bag. That is their house.|Mina is looking for ___ keys.|her|she|hers
Adverbs of frequency|Put words like usually or often before most action words. Put them after am, is, or are.|I usually walk. She is often early.|Pick the natural sentence.|I usually cook dinner.|I cook usually dinner.|Usually I dinner cook.
Making suggestions|Use let's plus the plain action word to suggest doing something together.|Let's meet at noon. Let's take the bus.|Let's ___ a short break.|take|takes|taking`;
export const grammar = rows.split('\n').map((row,index) => {
  const [title, explanation, examples, prompt, correct, a, b] = row.split('|');
  const options = [correct, a, b];
  const shift = index % 3;
  return { id: `grammar-${index + 1}`, title, explanation, examples, prompt, correct, options: [...options.slice(shift), ...options.slice(0, shift)] };
});
