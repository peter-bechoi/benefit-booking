export const USERS0 = [
  {id:'admin',pw:'admin1234',role:'admin',vid:null,status:'approved'},
  {id:'test1',pw:'1234',role:'vendor',vid:'V001',status:'approved'},
  {id:'test2',pw:'1234',role:'vendor',vid:'V002',status:'approved'},
  {id:'test3',pw:'1234',role:'vendor',vid:'V003',status:'approved'},
  {id:'greenshop',pw:'1234',role:'vendor',vid:'V004',status:'pending'},
];

export const VENDORS0 = [
  {vid:'V001',name:'스마트테크',grade:'platinum',color:'green',c1:{budget:4}},
  {vid:'V002',name:'블루마켓',grade:'gold',color:'green',c1:{budget:4}},
  {vid:'V003',name:'레드스토어',grade:'silver',color:'orange',c1:{budget:2}},
  {vid:'V004',name:'그린샵',grade:'bronze',color:'green',c1:null},
];

export const SCHED0 = {
  gradeOpen: {
    platinum: {s:'2026-07-01T10:00', e:'2026-07-05T23:59'},
    gold:     {s:'2026-07-02T10:00', e:'2026-07-05T23:59'},
    goldlite: {s:'2026-07-02T10:00', e:'2026-07-05T23:59'},
    silver:   {s:'2026-07-03T10:00', e:'2026-07-05T23:59'},
    bronze:   {s:'', e:''},
  },
  slots: [
    {date:'2026-07-20',grades:['platinum'],max:4},
    {date:'2026-07-21',grades:['platinum'],max:4},
    {date:'2026-07-22',grades:['platinum','gold','goldlite','silver'],max:2},
    {date:'2026-07-23',grades:['platinum','gold','goldlite','silver'],max:4},
    {date:'2026-07-24',grades:['platinum','gold','goldlite','silver'],max:4},
  ],
};
