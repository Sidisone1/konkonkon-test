const statuses = {
 pending: "pending",
 en_attente: "pending",
 accepted: "accepted",
 acceptee: "accepted",
 declined: "declined",
 refusee: "declined"
};

export const demandState = value => Object.hasOwn(statuses, value) ? statuses[value] : null;

export function demandCounts(rows) {
 const tally = {
  all: 0,
  pending: 0,
  accepted: 0,
  declined: 0
 };
 for (const r of rows) {
  const state = demandState(r.status);
  if (state) {
   tally.all++;
   tally[state]++;
  }
 }
 return tally;
}

export function visibleDemands(rows, filter = "all") {
 return rows.filter(r => demandState(r.status) && (filter === "all" || filter === demandState(r.status))).slice().sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0));
}

export const alertStamp = ({id: id, state: state}) => typeof id === "string" && id && demandState(state) ? JSON.stringify([ id, demandState(state) ]) : "";

export function readAlertStamps(previous, seen) {
 return [ ...new Set([ ...Array.isArray(previous) ? previous : [], ...seen ].filter(x => typeof x === "string" && x)) ].slice(-500);
}