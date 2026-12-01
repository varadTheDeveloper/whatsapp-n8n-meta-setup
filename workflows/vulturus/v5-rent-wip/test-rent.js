// Rent + buy/rent-button conversations for the v5 work-in-progress Brain.
// Run from workflows/vulturus/v4:   node build.js ../v5-rent-wip && BRAIN=../v5-rent-wip/brain.js node ../v5-rent-wip/test-rent.js
const path = require('path');
const { step, reset } = require(path.join(__dirname, '..', 'v4', 'test', 'harness'));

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
