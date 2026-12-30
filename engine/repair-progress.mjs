export function workDone(c,hour){
  if(!c?.work||!c.base)return 0
  // Policy updates rebase the remaining hours, but do not restart the
  // repair. Use its recorded start for equipment, workers and paint alike.
  const order=c.events?.findLast(e=>e.kind===c.work.kind)
  const start=order?.hour??c.base.hour
  const elapsed=(hour??c.base.hour)-start
  return Math.max(0,Math.min(1,elapsed/(c.base.hour+c.work.hours-start)))
}
