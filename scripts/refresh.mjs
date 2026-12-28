// Optional. Run locally with an authenticated GitHub CLI. Does not push changes.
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
const cal=JSON.parse(response).data.user.contributionsCollection.contributionCalendar
const list=cal.weeks.flatMap(w=>w.contributionDays)
if(list.length<360 || list.some(d=>!Number.isInteger(d.contributionCount))) throw Error('Incomplete GitHub calendar')
const chart={
  start:list[0].date,end:list.at(-1).date,
  days:Object.fromEntries(list.filter(d=>d.contributionCount>0).map(d=>[d.date,d.contributionCount]))
}
writeFileSync('scripts/calendar.json',JSON.stringify(chart,null,2)+'\n')
await import('./build.mjs')
