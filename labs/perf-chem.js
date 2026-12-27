// Esters: an acid and an alcohol join, water is left over. What each one smells of (as described in flavour handbooks), and soap from fat.
export const ACIDS = [
  { id: 'ac', name: 'Vinegar acid', job: 'smells sour', cap: '#3f9a4c', hex: '#8fcf3c', dark: '#5f922c', M: 60 },
  { id: 'bu', name: 'Butter acid', job: 'smells awful', cap: '#b87a00', hex: '#f2a90e', dark: '#a86a08', M: 88 },
  { id: 'sa', name: 'Willow acid', job: 'has no smell', cap: '#7a56cf', hex: '#9d74ee', dark: '#6a48c0', M: 138 }];
export const ALCS = [ // n: how many carbon atoms are in the chain
  { id: 'me', name: 'Methanol', n: 1, cap: '#2b7fd0', hex: '#5aa8f5', dark: '#2f74c8', M: 32 },
  { id: 'et', name: 'Ethanol', n: 2, cap: '#12887f', hex: '#3fd0bc', dark: '#1a8c80', M: 46 },
  { id: 'pe', name: 'Pentanol', n: 5, cap: '#d14a22', hex: '#ff7a45', dark: '#c8451f', M: 88 },
  { id: 'oc', name: 'Octanol', n: 8, cap: '#bd3273', hex: '#f26aa9', dark: '#b52a68', M: 130 }];
export const HELPER = { id: 'cat', name: 'Sulfuric acid', job: 'the helper', cap: '#c22a2a', hex: '#ef8577', dark: '#b84a40' }, FAT = { id: 'fat', name: 'Coconut fat', job: 'warm and melted', cap: '#b87a00', hex: '#ffcf4a', dark: '#b5790a' }, LYE = { id: 'lye', name: 'Lye', job: 'bites the skin', cap: '#7a3fc0', hex: '#cfe3f4', dark: '#6b93b8' };
export const SMELLS = { acme: ['Glue', 'glue', '#ffcf4a', '#ff9a3c'], acet: ['Nail varnish remover', 'nail', '#ff6fae', '#ffb3d6'], acpe: ['Banana', 'banana', '#ffe11f', '#fff08a'], acoc: ['Oranges', 'orange', '#ff8a1c', '#ffc05a'], bume: ['Apple', 'apple', '#ff4a3a', '#a7e04a'], buet: ['Pineapple', 'pine', '#ffc400', '#8fd14a'], bupe: ['Pear', 'pear', '#c6dd3a', '#f2f08a'], buoc: ['Parsnip', 'snip', '#f3e2b0', '#c9b27a'], same: ['Mint chewing gum', 'mint', '#2fd69a', '#b8fff0'], saet: ['Soft mint', 'mint2', '#7fe0b8', '#dffbe8'], sape: ['Clover flowers', 'clover', '#e07ad0', '#ffc9f0'], saoc: ['Sun cream', 'sun', '#ffb84a', '#fff0c0'] };
export const ester = (a, b) => SMELLS[ACIDS[a].id + ALCS[b].id];
export const mass = (a, b) => ACIDS[a].M + ALCS[b].M - 18;
