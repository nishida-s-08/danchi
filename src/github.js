// Reads the last year of a GitHub account. Private work is counted only if the account shows it on its profile.
export async function contributions(login, token) {
  const query = 'query($l:String!){user(login:$l){login contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}'
  const r = await fetch(process.env.GITHUB_GRAPHQL_URL || 'https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'danchi' }, body: JSON.stringify({ query, variables: { l: login } }) })
  const j = await r.json(); if (!r.ok || !j.data?.user) throw new Error(`GitHub did not return a contribution calendar for "${login}": ${j.errors?.[0]?.message || j.message || r.status}`)
  const u = j.data.user; return { login: u.login, days: u.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays).map((d) => ({ date: d.date, count: d.contributionCount })) }
}
