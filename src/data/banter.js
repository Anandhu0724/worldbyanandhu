// Original fictional village dialogue; portfolio facts are imported separately.
export const regulars = [
  { id: 'master', name: 'Chaya Master', role: 'Tea, snacks and everyone\'s stories', pitch: 0.85, seat: [55, 51] },
  { id: 'teacher', name: 'Retired Teacher', role: 'Books and the morning paper', pitch: 0.7, seat: [53, 53] },
  { id: 'driver', name: 'Auto Driver', role: 'Roads, football and shortcuts', pitch: 1.1, seat: [55, 53] },
  { id: 'student', name: 'College Student', role: 'Exams, films and headphones', pitch: 1.4, seat: [57, 53] },
  { id: 'conductor', name: 'Bus Conductor', role: 'Timetables and tall tales', pitch: 0.95, seat: [59, 53] },
  { id: 'fisher', name: 'Fisherman', role: 'The lake and the weather', pitch: 0.8, seat: [53, 51] },
  { id: 'elder', name: 'Village Elder', role: 'Old stories and an umbrella', pitch: 0.65, seat: [59, 51] },
  { id: 'youngster', name: 'Tech Youngster', role: 'Open source and big questions', pitch: 1.5, seat: [61, 53] },
];
export const topics = {
  weather: ['{hello} The {weather} has given my umbrella a promotion.', 'Today is {weather}; the kettle forecasts more chaya.', 'Even the clouds stop here for a refill.'],
  sports: ['Our village cricket team needs {number} runs and one more snack.', 'The football referee has borrowed the school bell again.', 'The best match is chaya with {snack}.'],
  films: ['The cinema queue was longer than the river!', 'A film about a missing umbrella? I would watch it twice.', 'The hero saved the village, but who washed the tumblers?'],
  daily: ['The {place} bus is due in {number} minutes. According to the cat.', 'Vegetable prices climbed the mountain before we did.', 'Exam results are out; the tea is still brewing.', '{hello} {snack} is the real fuel of this village.'],
  politics: ['In fictional Kettlenadu, the Minister of Potholes opened another hole.', 'The fictional Bridge Committee has met {number} times. Still no bridge.', 'The fictional Steam Party promised Wi-Fi to every kettle.', 'President Cupan of fictional Kettlenadu promised a bus stop for the buses.'],
  rumours: ['The waterfall cave has a chest that only patient explorers find.', 'A squirrel hid a flower behind the old library.', 'The mountain telescope once spotted a flying kettle.', 'The bus driver counts potholes instead of sheep.', 'A fish in the lake knows all twelve skill gems.', 'The ruin blocks move only when nobody is rushing.', 'The cat has been elected honorary snack inspector.', 'The library clock is secretly a tea timer.', 'A boat captain maps the lake using banana chips.', 'The garden flowers are rehearsing for Onam.', 'The village kite carries an unsigned love letter.', 'A frog at the dock predicts rain by ordering soup.'],
  replies: ['Athu sheriya. Anyway, chaya?', 'Wait, wait! First pass the snacks.', 'Entha vishesham? That sounds like another committee!', 'Ha! Put that in The Daily Chaya.', 'Chetta, oru chaya! Then we can debate.'],
};
export const swaps = { hello: ['Chetta, oru chaya!', 'Entha vishesham?', 'Athu sheriya.'], place: ['Tea Hills', 'Campus Quarter', 'Friends Village', 'Lake Dock'], snack: ['parippu vada', 'pazham pori', 'uzhunnu vada', 'banana chips'] };
export const headlines = ['Minister of Potholes inaugurates a puddle in fictional Kettlenadu', 'Village cat appoints itself Chief Snack Inspector', 'Bridge Committee postpones meeting to discuss postponements', 'Library discovers book overdue by three monsoons'];
export const thoughts = ['Small steps still take you to the summit.', 'Share a bench. Share a story.', 'A good question is worth another cup.'];
