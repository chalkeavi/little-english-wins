const rows = `She go to school every day.|She goes to school every day.|Use goes with he, she, or it for a habit.
I is happy.|I am happy.|Use am with I.
They was at home.|They were at home.|Use were with they.
We has two bags.|We have two bags.|Use have with we.
Does she cooks?|Does she cook?|Use the plain form cook after does.
Did you went there?|Did you go there?|Use the plain form go after did.
I didn't saw it.|I didn't see it.|Use see after didn't.
He can sings.|He can sing.|Use sing after can.
You should to rest.|You should rest.|Put the plain action word directly after should.
I would likes tea.|I would like tea.|Use like after would.
She is cook now.|She is cooking now.|Use is plus the ing form for an action happening now.
We will walks home.|We will walk home.|Use walk after will.
I am going to went.|I am going to go.|Use the plain form go after going to.
She buyed a coat.|She bought a coat.|Bought is the past form of buy.
He taked the bus.|He took the bus.|Took is the past form of take.
I have a apple.|I have an apple.|Use an before the vowel sound at the start of apple.
He waited an minute.|He waited a minute.|Minute starts with a consonant sound.
She is teacher.|She is a teacher.|Use a before a singular job name like teacher.
I gave dog its food.|I gave the dog its food.|Use the when you mean a particular dog the listener knows.
The keys are on my bag inside.|The keys are inside my bag.|Use inside my bag to say the keys are in it.
Meet me in seven.|Meet me at seven.|Use at before a clock time.
We work at Monday.|We work on Monday.|Use on before a day of the week.
I was born on July.|I was born in July.|Use in before the name of a month.
The cup is in the table.|The cup is on the table.|Use on for something resting on a surface.
Where the station is?|Where is the station?|Put is before the station in this direct question.
What time she leaves?|What time does she leave?|Use does before she and follow with the plain form leave.
Do you are ready?|Are you ready?|Move are before you to ask this question.
I have two child.|I have two children.|Children is the plural of child.
Three woman came.|Three women came.|Women is the plural of woman.
The informations are useful.|The information is useful.|Use information without s and pair it with is.
I need an advice.|I need some advice.|Use some advice or a piece of advice.
How many money do you need?|How much money do you need?|Use much with money when you mean an amount.
There is two chairs.|There are two chairs.|Use there are for more than one chair.
This bags are heavy.|These bags are heavy.|Use these for multiple things close to you.
That are my shoes over there.|Those are my shoes over there.|Use those for multiple things farther away.
She gave I a pen.|She gave me a pen.|Use me when the action is directed to you.
This is hers book.|This is her book.|Use her before a thing that belongs to her.
This coat is my.|This coat is mine.|Use mine when the item is already named.
I live here since May.|I have lived here since May.|Use have lived when the situation started in the past and continues.
I've waited since two hours.|I've waited for two hours.|Use for with an amount of time.
He is more taller than me.|He is taller than me.|Taller already makes the comparison.
This is the most cheap bag.|This is the cheapest bag.|Add est to cheap for the lowest price in a group.
I very like this song.|I really like this song.|Put really before like to show a strong feeling.
I go often there.|I often go there.|Often usually comes before the main action word go.
Let's to eat.|Let's eat.|Use eat directly after let's.
Please explain me the form.|Please explain the form to me.|Say what is explained first, then use to for the person.
I am agree with you.|I agree with you.|Agree is an action word and works on its own here.
Can you borrow me your pen?|Can you lend me your pen?|The person who gives the pen lends it. The person who takes it borrows it.
I missed the bus because I was late, so I missed it.|I missed the bus because I was late.|Say the result once, then use because to give its reason.
She doesn't have no time.|She doesn't have any time.|Use any after doesn't have in standard English.`;
export const mistakes = rows.split('\n').map((row,index) => {
  const [incorrect, correct, explanation] = row.split('|');
  return {id: `mistake-${index+1}`, incorrect, correct, explanation};
});
