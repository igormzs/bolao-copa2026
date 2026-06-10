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
