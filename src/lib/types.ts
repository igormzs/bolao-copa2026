export type GroupType = 'entendedor' | 'nao_entendedor'
export type MatchStage = 'GROUP' | 'KNOCKOUT'
export type MatchStatus = 'SCHEDULED' | 'LIVE' | 'FINISHED'
export type Winner = 'HOME' | 'AWAY' | 'DRAW'
export type PredictedEnd = 'NORMAL' | 'EXTRA_TIME' | 'PENALTIES'

export interface Profile {
  id: string
  display_name: string
  group_type: GroupType
  is_admin: boolean
  is_active: boolean
  created_at: string
  nickname?: string | null
  avatar_url?: string | null
  bio?: string | null
  favorite_team_code?: string | null
  favorite_team_2?: string | null
  favorite_team_3?: string | null
}

export interface UserBadge {
  id: string
  user_id: string
  badge_type: string
  awarded_at: string
}

export type BadgeType =
  | 'exact_5'
  | 'exact_10'
  | 'penalty_prophet'
  | 'brazil_faithful'
  | 'early_bird'
  | 'hat_trick'
  | 'cold_foot'

export interface Match {
  id: string
  external_id: number | null
  round: string
  group_name: string | null  // A, B, C ... L (fase de grupos) | null (mata-mata)
  stage: MatchStage
  match_date: string
  home_team: string
  away_team: string
  home_team_code: string
  away_team_code: string
  home_score: number | null
  away_score: number | null
  winner: Winner | null
  extra_time: boolean
  penalties: boolean
  penalty_winner: 'HOME' | 'AWAY' | null
  is_brazil_match: boolean
  status: MatchStatus
  venue?: string | null
  created_at: string
  updated_at: string
}

export interface Prediction {
  id: string
  user_id: string
  match_id: string
  home_score: number
  away_score: number
  predicted_end: PredictedEnd | null
  predicted_winner: 'HOME' | 'AWAY' | null
  points_earned: number | null
  created_at: string
  updated_at: string
}

export interface LeaderboardEntry {
  user_id: string
  total_points: number
  group_points: number
  knockout_points: number
  matches_predicted: number
  exact_scores: number
  updated_at: string
  profile: Profile
}

export interface SessionPayload {
  userId: string
  isAdmin: boolean
  displayName: string
  groupType: GroupType
  expiresAt: number
}

// Tipo composto para exibição de jogo com meu palpite
export interface MatchWithPrediction extends Match {
  my_prediction?: Prediction | null
}

// Tipo para o leaderboard com prémio calculado
export interface LeaderboardRow extends LeaderboardEntry {
  rank: number
  prize?: number
}

export interface CopaTeam {
  code: string  // ISO 3166-1 alpha-2 para flagcdn.com
  name: string  // nome em português
}

export const COPA_2026_TEAMS: CopaTeam[] = [
  { code: 'za', name: 'África do Sul' },
  { code: 'al', name: 'Albânia' },
  { code: 'de', name: 'Alemanha' },
  { code: 'sa', name: 'Arábia Saudita' },
  { code: 'dz', name: 'Argélia' },
  { code: 'ar', name: 'Argentina' },
  { code: 'au', name: 'Austrália' },
  { code: 'at', name: 'Áustria' },
  { code: 'be', name: 'Bélgica' },
  { code: 'bo', name: 'Bolívia' },
  { code: 'ba', name: 'Bósnia-Herzegovina' },
  { code: 'br', name: 'Brasil' },
  { code: 'cv', name: 'Cabo Verde' },
  { code: 'cm', name: 'Camarões' },
  { code: 'ca', name: 'Canadá' },
  { code: 'qa', name: 'Catar' },
  { code: 'cl', name: 'Chile' },
  { code: 'cn', name: 'China' },
  { code: 'co', name: 'Colômbia' },
  { code: 'cd', name: 'Congo RD' },
  { code: 'kr', name: 'Coreia do Sul' },
  { code: 'ci', name: 'Costa do Marfim' },
  { code: 'cr', name: 'Costa Rica' },
  { code: 'hr', name: 'Croácia' },
  { code: 'cw', name: 'Curaçao' },
  { code: 'dk', name: 'Dinamarca' },
  { code: 'ec', name: 'Equador' },
  { code: 'sk', name: 'Eslováquia' },
  { code: 'si', name: 'Eslovénia' },
  { code: 'gb-sct', name: 'Escócia' },
  { code: 'es', name: 'Espanha' },
  { code: 'us', name: 'Estados Unidos' },
  { code: 'fi', name: 'Finlândia' },
  { code: 'fr', name: 'França' },
  { code: 'gh', name: 'Gana' },
  { code: 'ge', name: 'Geórgia' },
  { code: 'gr', name: 'Grécia' },
  { code: 'gt', name: 'Guatemala' },
  { code: 'ht', name: 'Haiti' },
  { code: 'hn', name: 'Honduras' },
  { code: 'hu', name: 'Hungria' },
  { code: 'in', name: 'Índia' },
  { code: 'gb-eng', name: 'Inglaterra' },
  { code: 'ir', name: 'Irã' },
  { code: 'iq', name: 'Iraque' },
  { code: 'ie', name: 'Irlanda' },
  { code: 'gb-nir', name: 'Irlanda do Norte' },
  { code: 'is', name: 'Islândia' },
  { code: 'jm', name: 'Jamaica' },
  { code: 'jp', name: 'Japão' },
  { code: 'jo', name: 'Jordânia' },
  { code: 'ml', name: 'Mali' },
  { code: 'ma', name: 'Marrocos' },
  { code: 'mx', name: 'México' },
  { code: 'ng', name: 'Nigéria' },
  { code: 'no', name: 'Noruega' },
  { code: 'nz', name: 'Nova Zelândia' },
  { code: 'gb-wls', name: 'País de Gales' },
  { code: 'nl', name: 'Países Baixos' },
  { code: 'pa', name: 'Panamá' },
  { code: 'py', name: 'Paraguai' },
  { code: 'pe', name: 'Peru' },
  { code: 'pl', name: 'Polónia' },
  { code: 'pt', name: 'Portugal' },
  { code: 'cz', name: 'República Checa' },
  { code: 'ro', name: 'Roménia' },
  { code: 'sn', name: 'Senegal' },
  { code: 'rs', name: 'Sérvia' },
  { code: 'se', name: 'Suécia' },
  { code: 'ch', name: 'Suíça' },
  { code: 'th', name: 'Tailândia' },
  { code: 'tt', name: 'Trinidad e Tobago' },
  { code: 'tn', name: 'Tunísia' },
  { code: 'tr', name: 'Turquia' },
  { code: 'ua', name: 'Ucrânia' },
  { code: 'uy', name: 'Uruguai' },
  { code: 'uz', name: 'Uzbequistão' },
  { code: 've', name: 'Venezuela' },
]

export const ROUND_LABELS: Record<string, string> = {
  GROUP_1: 'Rodada 1',
  GROUP_2: 'Rodada 2',
  GROUP_3: 'Rodada 3',
  R32: 'Fase de 32',
  R16: 'Oitavas',
  QF: 'Quartas',
  SF: 'Semifinal',
  THIRD: 'Terceiro Lugar',
  FINAL: 'Final',
}

export const PRIZE_POOL_TOTAL = 220 // euros
export const PRIZE_POOL_PER_GROUP = PRIZE_POOL_TOTAL / 2 // 110 por grupo
export const PRIZE_PERCENTAGES = [0.3, 0.15, 0.05] // 1º, 2º, 3º
