export const demoGroups = [
  {
    name: 'Colocation Youssoufia', description: 'Shared apartment and monthly bills', currency: 'MAD', budget: '5500', daysAgo: 25,
    names: ['Nora','Youssef','Adam','Imane'],
    expenses: [
      ['Monthly rent','3200','Utilities',0,24],['Internet','250','Utilities',1,22],['Groceries','480','Food',2,20],['Electricity','310','Utilities',3,17],['Cleaning supplies','180','Shopping',1,12],['Water bill','130','Utilities',0,9],['Shared dinner','240','Food',3,4],
    ],
    recurring: [0,1], payment: true,
  },
  {
    name: 'Lisbon City Break', description: 'A four-day trip with friends', currency: 'EUR', budget: '650', daysAgo: 55,
    names: ['Sofia','Alex','Maya'],
    expenses: [
      ['Apartment','310','Accommodation',0,54],['Airport transfer','45','Transport',1,53],['Museum passes','60','Entertainment',2,52],['Dinner','95','Food',0,51],['Metro cards','36','Transport',1,50],['Souvenirs','48','Shopping',2,49],['Brunch','75','Food',1,48],
    ], payment: true,
  },
  {
    name: 'YouCode Study Group', description: 'Fictional study project expenses', currency: 'MAD', budget: '1800', daysAgo: 88,
    names: ['Salma','Karim','Omar','Hiba'],
    expenses: [
      ['Workshop materials','240','Shopping',0,87],['Printing','75','Other',1,83],['Coffee break','120','Food',2,80],['Transport','160','Transport',3,76],['Shared lunch','280','Food',0,72],
    ], payment: true,
  },
  {
    name: 'Summer Picnic', description: 'Completed outing, all debts settled', currency: 'MAD', budget: '800', daysAgo: 112,
    names: ['Aya','Mehdi','Rania'],
    expenses: [
      ['Picnic supplies','300','Food',0,111],['Taxi','90','Transport',1,111],['Games','120','Entertainment',2,111],
    ], settle: true,
  },
];
