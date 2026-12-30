// Called by Actions or locally with an authenticated GitHub CLI. Does not push changes.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
const query = `query {
  user(login:"MilkteaDoll") {
    contributionsCollection {
      contributionCalendar {
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`
const response=execFileSync('gh',['api','graphql','-f','query='+query],{encoding:'utf8'})
const {data,errors}=JSON.parse(response)
const cal=data?.user?.contributionsCollection?.contributionCalendar
if(errors?.length || !Array.isArray(cal?.weeks)) throw Error('GitHub calendar unavailable')
const list=cal.weeks.flatMap(w=>w.contributionDays)
// Reject partial responses before replacing the last successful snapshot.
if(list.length<360 || list.some(({date,contributionCount},i)=>
 !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
 (i>0 && Date.parse(date)-Date.parse(list[i-1].date)!==86400000) ||
 !Number.isSafeInteger(contributionCount) || contributionCount<0
)) throw Error('Incomplete GitHub calendar')
const chart={
  start:list[0].date,end:list.at(-1).date,
  days:Object.fromEntries(list.filter(d=>d.contributionCount>0).map(d=>[d.date,d.contributionCount]))
}
writeFileSync('scripts/calendar.json',JSON.stringify(chart,null,2)+'\n')
await import('./build.mjs')
console.log(`${chart.start} – ${chart.end} · ${list.reduce((sum,d)=>sum+d.contributionCount,0)} contributions`)
