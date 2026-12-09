const rows = `Tea in the morning|Mira|Sam|Would you like tea?|Yes, please. Is there any milk?|There is some in the fridge.|Thank you. I will get it.
Getting ready|Rina|Dev|Did you pack your lunch?|No, it is still on the table.|Put it in your backpack.|I am ready now.
In the kitchen|Asha|Lina|Could you wash the tomatoes?|Yes. Do you want me to cut them too?|Please cut them in half.|I will put them in this bowl.
A load of laundry|Arun|Nila|Is the laundry dry?|The shirts are still wet.|I will hang them outside.|Hang the towels there too, please.
At the fruit stall|Buyer|Seller|How much are the mangoes?|They are three dollars a kilo.|I will take half a kilo, please.|Here you are.
Paying for groceries|Cashier|Omar|Do you need a bag?|No, I brought one. Can I pay by card?|Yes. Tap your card here.|Could I have a receipt, please?
Calling the school|Parent|Office|My daughter will be absent today.|May I have her name, please?|Her name is Tara Patel.|Thank you. I will tell her teacher.
A school form|Parent|Teacher|Where should I sign this form?|Please sign at the bottom.|Do you need it today?|You can bring it tomorrow.
Making an appointment|Caller|Receptionist|I would like to make an appointment.|We have a time at two today.|Two is fine. What should I bring?|Please bring your appointment card.
At the clinic desk|Patient|Receptionist|I am here to see Dr. Shah.|What time is your appointment?|It is at ten thirty.|Thank you. Please take a seat.
Meeting a neighbor|Salma|Jon|Hello. I just moved in next door.|Welcome. My name is Jon.|Nice to meet you. I am Salma.|Let me know if you need anything.
A parcel at the gate|Mei|Ravi|Did a parcel arrive for me?|Yes. I put it by the gate.|Thank you for keeping it.|You are welcome.
Taking a message|Caller|Sofia|Hello, is Rosa there?|She is out. Can I take a message?|Please ask her to call me after six.|Of course. May I have your name?
At the library|Ravi|Librarian|Where do I return this book?|You can leave it on this desk.|Can I borrow another one today?|Yes. Please show me your card.
A new classmate|Eva|Leo|May I sit here?|Yes. Are you new to this class?|Yes. My name is Eva.|I am Leo. Nice to meet you.
At a café|Server|Noor|Are you ready to order?|I would like soup and bread.|Would you like any water?|Yes, please.
Finding the station|Visitor|Local|Where is the station?|Go straight and turn left at the corner.|Is it far from here?|It is about five minutes on foot.
On the bus|Nila|Driver|Does this bus stop at the library?|Yes. It is the next stop.|Can I pay with this card?|Yes. Tap it here.
Exchanging a jacket|Customer|Assistant|I bought this jacket yesterday, but it is too small. Could I exchange it?|Certainly. Do you still have the receipt?|Yes. Do you have the same jacket one size larger?|Let me check what we have in stock.
A change of plans|Rina|Mira|I cannot meet at noon because my shift changed.|Would later in the afternoon work for you?|I should be free after three. Shall we meet at the library?|That works. I will wait by the entrance.
A noisy evening|Jon|Neighbor|Would you mind keeping the music down after ten?|Of course. Is it carrying through the wall?|Yes, I can hear it in my bedroom.|Thanks for telling me. I will turn it down.
An interrupted call|Caller|Faisal|Sorry, the line went quiet. Did you say Thursday?|Yes. I can meet Thursday, but only after my shift.|Could you text me the exact time when you know it?|I will send it this evening.
Explaining a school notice|Parent|Teacher|I received the notice, but I am not sure what my son should bring.|He needs a packed lunch and a bottle of water.|Does that change if the trip is cancelled?|Yes. If we stay at school, lunch will be provided.
Ordering with an allergy|Diner|Server|Does the soup contain peanuts? I have a peanut allergy.|I am not sure. Let me ask the kitchen.|Thank you. Could you also check whether it is made with peanut oil?|Yes. I will check both before you order.
A delayed train|Traveler|Staff|The board says my train is delayed. Do you know when it will leave?|We expect it in twenty minutes, but the platform might change.|Where can I check for the latest update?|Look at the board by the entrance or listen for announcements.
Borrowing a tool|Amit|Tara|Do you have a screwdriver I could borrow?|Yes. Will you need it for long?|Just until this evening. The handle on my cupboard is loose.|No problem. Please leave it by my door when you finish.
A repair request|Tenant|Caretaker|The socket in the kitchen has stopped working.|When did you first notice the problem?|Yesterday, when I tried to charge my phone.|I will arrange a visit. What time are you usually home?
Joining a walking group|Salma|Organizer|I would like to join the group, but I have never walked this route.|We take a short route the first Saturday of each month.|That sounds good. What should I bring?|Water and comfortable shoes are enough.
Talking about progress|Eva|Leo|I used to avoid making calls in English.|What helped you feel more comfortable?|I started writing down two questions before each call.|I might try that for my next appointment.
Switching a shift|Karim|Coworker|Could you cover the first hour of my shift tomorrow?|I can, as long as someone takes my break at two.|I can do that. Shall I let the manager know?|Yes, please ask before we change the schedule.`;
export const conversations = rows.split('\n').map((row,index) => {
  const [title, first, second, ...lines] = row.split('|');
  return {id:`conversation-${index+1}`, title, level: index < 18 ? 'Beginner' : 'Intermediate',
    lines: lines.map((text, line) => ({speaker: line % 2 === 0 ? first : second, text})) };
});
