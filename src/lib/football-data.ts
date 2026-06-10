// football-data.org v4 API client (free tier: 10 req/min)
const BASE_URL = 'https://api.football-data.org/v4'

export const TEAM_NAME_PT: Record<string, string> = {
  Algeria: 'Argélia',
  Argentina: 'Argentina',
  Australia: 'Austrália',
  Austria: 'Áustria',
  Belgium: 'Bélgica',
  'Bosnia-Herzegovina': 'Bósnia-Herzegovina',
  Brazil: 'Brasil',
  Canada: 'Canadá',
  'Cape Verde Islands': 'Cabo Verde',
  Colombia: 'Colômbia',
  'Congo DR': 'Congo RD',
  Croatia: 'Croácia',
  'Curaçao': 'Curaçao',
  Czechia: 'República Checa',
  Ecuador: 'Equador',
  Egypt: 'Egito',
  England: 'Inglaterra',
  France: 'França',
  Germany: 'Alemanha',
  Ghana: 'Gana',
  Haiti: 'Haiti',
  Iran: 'Irã',
  Iraq: 'Iraque',
  'Ivory Coast': 'Costa do Marfim',
  Japan: 'Japão',
  Jordan: 'Jordânia',
  Mexico: 'México',
  Morocco: 'Marrocos',
  Netherlands: 'Países Baixos',
  'New Zealand': 'Nova Zelândia',
  Norway: 'Noruega',
  Panama: 'Panamá',
  Paraguay: 'Paraguai',
  Portugal: 'Portugal',
  Qatar: 'Catar',
  'Saudi Arabia': 'Arábia Saudita',
  Scotland: 'Escócia',
  Senegal: 'Senegal',
  'South Africa': 'África do Sul',
  'South Korea': 'Coreia do Sul',
  Spain: 'Espanha',
  Sweden: 'Suécia',
  Switzerland: 'Suíça',
  Tunisia: 'Tunísia',
  Turkey: 'Turquia',
  'United States': 'Estados Unidos',
  Uruguay: 'Uruguai',
  Uzbekistan: 'Uzbequistão',
}

// Mapeamento de código de time (TLA da API) para ISO 2-letter code das bandeiras
const TLA_TO_FLAG: Record<string, string> = {
  // Copa 2026 — TLA exactos do football-data.org → ISO 3166-1 alpha-2 para flagcdn.com
  ALG: 'dz', ARG: 'ar', AUS: 'au', AUT: 'at', BEL: 'be',
  BIH: 'ba', BRA: 'br', CAN: 'ca', CPV: 'cv', COL: 'co',
  COD: 'cd', CRO: 'hr', CUR: 'cw', CZE: 'cz', ECU: 'ec',
  EGY: 'eg', ENG: 'gb-eng', FRA: 'fr', GER: 'de', GHA: 'gh',
  HAI: 'ht', IRN: 'ir', IRQ: 'iq', CIV: 'ci', JPN: 'jp',
  JOR: 'jo', MEX: 'mx', MAR: 'ma', NED: 'nl', NZL: 'nz',
  NOR: 'no', PAN: 'pa', PAR: 'py', POR: 'pt', QAT: 'qa',
  KSA: 'sa', SCO: 'gb-sct', SEN: 'sn', RSA: 'za', KOR: 'kr',
  ESP: 'es', SWE: 'se', SUI: 'ch', TUN: 'tn', TUR: 'tr',
  USA: 'us', URY: 'uy', UZB: 'uz',
  // extras comuns
  NGA: 'ng', CMR: 'cm', MLI: 'ml', SRB: 'rs', ALB: 'al',
  SVN: 'si', DEN: 'dk', SVK: 'sk', POL: 'pl', ROU: 'ro',
  GRE: 'gr', UKR: 'ua', HUN: 'hu', FIN: 'fi', ISL: 'is',
  JAM: 'jm', TRI: 'tt', CRC: 'cr', HON: 'hn', GTM: 'gt',
  PER: 'pe', VEN: 've', CHI: 'cl', BOL: 'bo', CHN: 'cn',
  IND: 'in', THA: 'th', IRE: 'ie', WAL: 'gb-wls', NIR: 'gb-nir',
}

export function getFlagCode(tla: string): string {
  return TLA_TO_FLAG[tla] ?? tla.toLowerCase().slice(0, 2)
}

type ApiMatchStatus = 'SCHEDULED' | 'IN_PLAY' | 'PAUSED' | 'FINISHED' | 'TIMED' | 'CANCELLED'
type ApiDuration = 'REGULAR' | 'EXTRA_TIME' | 'PENALTY_SHOOTOUT'

interface ApiMatch {
  id: number
  utcDate: string
  status: ApiMatchStatus
  stage: string
  group: string | null
  venue: string | null
  homeTeam: { name: string; tla: string }
  awayTeam: { name: string; tla: string }
  score: {
    winner: 'HOME_TEAM' | 'AWAY_TEAM' | 'DRAW' | null
    duration: ApiDuration
    fullTime: { home: number | null; away: number | null }
  }
}

interface ApiResponse {
  matches: ApiMatch[]
}

async function fetchApi<T>(path: string): Promise<T> {
  const key = process.env.FOOTBALL_DATA_API_KEY
  if (!key) throw new Error('FOOTBALL_DATA_API_KEY não configurado')

  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'X-Auth-Token': key },
    next: { revalidate: 0 },
  })

  if (!res.ok) throw new Error(`football-data.org error: ${res.status}`)
  return res.json() as Promise<T>
}

export interface NormalizedMatch {
  externalId: number
  matchDate: string
  status: 'SCHEDULED' | 'LIVE' | 'FINISHED'
  stage: string          // 'GROUP_STAGE', 'ROUND_OF_32', etc. (original da API)
  groupName: string | null  // 'A', 'B', ... 'L' (extraído de 'GROUP_A' etc.)
  round: string          // nosso round normalizado: 'GROUP_1'...'FINAL'
  homeTeam: string
  awayTeam: string
  homeTeamCode: string
  awayTeamCode: string
  homeScore: number | null
  awayScore: number | null
  winner: 'HOME' | 'AWAY' | 'DRAW' | null
  extraTime: boolean
  penalties: boolean
  penaltyWinner: 'HOME' | 'AWAY' | null
  isBrazilMatch: boolean
  venue: string | null
}

// API retorna 'GROUP_A', 'GROUP_B' etc — extraímos só a letra
function parseGroupName(apiGroup: string | null): string | null {
  if (!apiGroup) return null
  const match = apiGroup.match(/GROUP_([A-L])/)
  return match ? match[1] : null
}

// Mapear stage da API para nosso round interno
function apiStageToRound(stage: string): string {
  const map: Record<string, string> = {
    GROUP_STAGE: 'GROUP_1', // refinado via groupRoundCounter no seed
    LAST_32: 'R32',         // Copa 2026: API usa LAST_32, não ROUND_OF_32
    LAST_16: 'R16',         // idem
    ROUND_OF_32: 'R32',
    ROUND_OF_16: 'R16',
    QUARTER_FINALS: 'QF',
    SEMI_FINALS: 'SF',
    THIRD_PLACE: 'THIRD',
    FINAL: 'FINAL',
  }
  return map[stage] ?? stage
}

export function getCityFromVenue(venue: string | null): string | null {
  if (!venue) return null
  const v = venue.toLowerCase()
  if (v.includes('azteca') || v.includes('mexico') || v.includes('méxico')) return 'Cidade do México'
  if (v.includes('akron') || v.includes('guadalajara') || v.includes('zapopan')) return 'Guadalajara'
  if (v.includes('bbva') || v.includes('monterrey') || v.includes('guadalupe')) return 'Monterrey'
  if (v.includes('bmo') || v.includes('toronto')) return 'Toronto'
  if (v.includes('bc place') || v.includes('vancouver')) return 'Vancouver'
  if (v.includes('mercedes') || v.includes('atlanta')) return 'Atlanta'
  if (v.includes('gillette') || v.includes('boston') || v.includes('foxborough')) return 'Boston'
  if (v.includes('at&t') || v.includes('att ') || v.includes('dallas') || v.includes('arlington')) return 'Dallas'
  if (v.includes('nrg') || v.includes('houston')) return 'Houston'
  if (v.includes('arrowhead') || v.includes('kansas')) return 'Kansas City'
  if (v.includes('sofi') || v.includes('los angeles') || v.includes('inglewood')) return 'Los Angeles'
  if (v.includes('hard rock') || v.includes('miami')) return 'Miami'
  if (v.includes('metlife') || v.includes('new york') || v.includes('new jersey') || v.includes('east rutherford')) return 'Nova York'
  if (v.includes('lincoln') || v.includes('philadelphia') || v.includes('filadelfia')) return 'Filadélfia'
  if (v.includes('levi') || v.includes('san francisco') || v.includes('santa clara')) return 'San Francisco'
  if (v.includes('lumen') || v.includes('seattle')) return 'Seattle'
  return venue
}

function normalizeMatch(m: ApiMatch): NormalizedMatch {
  const penalties = m.score.duration === 'PENALTY_SHOOTOUT'
  const extraTime = m.score.duration === 'EXTRA_TIME'

  let winner: 'HOME' | 'AWAY' | 'DRAW' | null = null
  let penaltyWinner: 'HOME' | 'AWAY' | null = null

  if (m.score.winner === 'HOME_TEAM') winner = 'HOME'
  else if (m.score.winner === 'AWAY_TEAM') winner = 'AWAY'
  else if (m.score.winner === 'DRAW') winner = 'DRAW'

  if (penalties && winner) {
    penaltyWinner = winner === 'DRAW' ? null : winner
    winner = 'DRAW'
  }

  const isLive = m.status === 'IN_PLAY' || m.status === 'PAUSED'
  const status = m.status === 'FINISHED' ? 'FINISHED' : isLive ? 'LIVE' : 'SCHEDULED'

  const home = m.homeTeam.tla
  const away = m.awayTeam.tla

  return {
    externalId: m.id,
    matchDate: m.utcDate,
    status,
    stage: m.stage,
    groupName: parseGroupName(m.group),
    round: apiStageToRound(m.stage),
    homeTeam: TEAM_NAME_PT[m.homeTeam.name] ?? m.homeTeam.name,
    awayTeam: TEAM_NAME_PT[m.awayTeam.name] ?? m.awayTeam.name,
    homeTeamCode: getFlagCode(home),
    awayTeamCode: getFlagCode(away),
    homeScore: m.score.fullTime.home,
    awayScore: m.score.fullTime.away,
    winner,
    extraTime,
    penalties,
    penaltyWinner,
    isBrazilMatch: home === 'BRA' || away === 'BRA',
    venue: getCityFromVenue(m.venue),
  }
}

// Buscar todos os jogos da Copa 2026 (competição WC)
export async function fetchAllMatches(): Promise<NormalizedMatch[]> {
  const data = await fetchApi<ApiResponse>('/competitions/WC/matches')
  return data.matches.map(normalizeMatch)
}

// Buscar apenas jogos que não estão FINISHED para atualização incremental
export async function fetchActiveMatches(): Promise<NormalizedMatch[]> {
  const data = await fetchApi<ApiResponse>('/competitions/WC/matches?status=IN_PLAY,PAUSED,FINISHED')
  return data.matches.map(normalizeMatch)
}
