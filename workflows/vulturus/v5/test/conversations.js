// Example conversations (printed, read them like a chat). Run: node test/conversations.js
// Each step(text, ai) = customer message + what the "Understand Message (AI)" node would have returned.
const { step, reset } = require('./harness');

console.log('=== Buyer: search, photos, offer, unique question, booking ===');
reset();
step('Hi', { reply: 'Hello! Looking for a home in Pune?' });
step('3 BHK in Wakad under 90 lakh furnished', { intent: 'property_search', bhk: 3, locality: 'Wakad', budget_max: 9000000, furnishing: 'furnished' });
step('photos 2');
step('can you do 1 crore for 1?');
step('is there parking and which floor?', { reply: 'Let me check.' });
step('1', { pick: 1 });
step('tomorrow 5pm', { meeting_date: '2099-01-02', meeting_time: '17:00' });

console.log('\n=== Odd inputs: rent-sized budget, nearby areas, unknown area ===');
reset();
step('2 bhk kothrud', { intent: 'property_search', bhk: 2, locality: 'Kothrud' });
step('budget 40k', { intent: 'property_search' });
step('3bhk in kharadi 1.3 cr', { intent: 'property_search' });
step('flat in Lonavala 50 lakh', { intent: 'property_search', locality: 'Lonavala' });

console.log('\n=== Workplace mention must not change the search area ===');
reset({ shown: '1|VUL-TS010|A;2|VUL-TS011|B', last_intent: 'property_search', history: 'U: kothrud 2bhk | A: showed', locality: 'Kothrud', bhk: 2 });
step('is it close to a metro station? my office is in Hinjewadi', { intent: 'property_search', locality: 'Hinjewadi' });


console.log('=== New customer: greeting -> buy/rent buttons -> rent search ===');
reset();
step('Hi', { reply: 'Hello' });
step('🔑 Rent');
step('2 BHK in Kothrud under 25k', { intent: 'property_search' });
step('buy instead, 3 bhk kothrud 1.5 cr', { intent: 'property_search' });

console.log('\n=== Says rent directly: no buttons, straight to rentals ===');
reset({ history: 'x', last_message_id: 'y' });
step('2 bhk on rent in kothrud', { intent: 'property_search', bhk: 2, locality: 'Kothrud' });

console.log('\n=== Small budget with no buy/rent word = monthly rent ===');
reset({ history: 'x', last_message_id: 'y' });
step('2 bhk kothrud under 30k', { intent: 'property_search' });
