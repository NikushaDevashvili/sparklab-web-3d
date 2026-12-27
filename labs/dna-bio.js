// The biology behind the DNA experiment. How much shows up in the glass depends on two things: soap opens the cells, and cold alcohol lets the DNA clump.
export const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' }, ORDER = 'ATGCACGTC'.split(''), GAPS = [2, 4, 6, 7]; // left side of the ladder from the top; at these rungs the partner is missing
export const threads = ({ soap, cold }) => soap ? cold ? 3 : 1.4 : cold ? .4 : .2; // centimetres of white threads (a simple model, see the teacher notes)
export const kind = ({ soap, cold }) => soap ? cold ? 'full' : 'warm' : 'nosoap';
