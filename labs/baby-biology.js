// From one cell to a baby, in numbers. Weeks are counted from the first day of the last period, as doctors do.
export const SIZE = [[4, .2], [6, .5], [8, 1.6], [12, 5.4], [16, 11.6], [20, 16.4], [24, 21], [28, 25], [32, 29], [36, 32.5], [40, 36]]; // cm from head to bottom, average
export const size = w => { const i = Math.max(1, SIZE.findIndex(q => q[0] >= w)), [a, x] = SIZE[i - 1], [b, y] = SIZE[i]; return x + (y - x) * Math.max(0, Math.min(1, (w - a) / (b - a))); };
export const FRUIT = [[4, 'poppy', 'A poppy seed'], [5.4, 'lentil', 'A lentil'], [8, 'berry', 'A raspberry'], [10, 'straw', 'A strawberry'], [12, 'lime', 'A lime'], [16, 'avocado', 'An avocado'], [20, 'banana', 'A banana'], [24, 'corn', 'An ear of corn'], [28, 'egg', 'An aubergine'], [40, 'melon', 'A watermelon']];
export const STEPS = [ // question, answers in weeks, right one, what we see there
  ['When does the heart begin to beat?', [6, 16, 30], 6, 'Week 6: a tiny tube starts to beat. The baby is as small as a lentil.'],
  ['When can you count fingers and toes?', [10, 24, 36], 10, 'Week 10: fingers and toes are there. All organs are laid out, now they grow.'],
  ['When does the mother usually feel the first kicks?', [8, 20, 38], 20, 'About week 20. The baby has moved for weeks, but only now it is strong enough to be felt.'],
  ['When can the baby hear voices?', [12, 25, 40], 25, 'About week 25. After birth it knows its mother’s voice.'],
  ['When is a baby ready to be born?', [28, 40, 52], 40, 'About week 40. That is nine months. Many come two weeks earlier or later.']];
export const DAYS = 28; // a school-book month; real ones differ
export const lining = d => d <= 5 ? 1 - .82 * (d / 5) : d <= 14 ? .18 + .52 * ((d - 5) / 9) : d <= 25 ? .70 + .30 * Math.min(1, (d - 14) / 7) : 1; // how thick the soft lining is
export const oest = d => .12 + .82 * Math.exp(-(((d - 12.5) / 2.6) ** 2)) + .42 * Math.exp(-(((d - 21.5) / 3.6) ** 2)), prog = d => .06 + .88 * Math.exp(-(((d - 21.5) / 3.7) ** 2)); // hormones, 0…1
export const TURN = [
  ['When does a ripe egg cell set off?', ['Day 1', 'About day 14', 'Day 28'], 1, 14, 'About day 14, in the middle. That is called ovulation.'],
  ['What happens to the soft lining if no baby starts?', ['It leaves the body', 'It stays for ever', 'It turns to bone'], 0, 2, 'It leaves with a little blood: that is the period. It is healthy, not an illness.'],
  ['Which messenger keeps the lining thick after day 14?', ['Progesterone', 'Insulin', 'Adrenaline'], 0, 21, 'Progesterone. When it goes down, the next round begins.'],
  ['Does every month have exactly 28 days?', ['Yes, in everybody', 'No, that differs'], 1, 28, 'No. In adults 21 to 35 days are normal, in young people even up to 45.']];
