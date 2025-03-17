export interface Player {
  address: string;
  tokenId: string;
  tribe: string;
  tribeType: string | null;
  userName: string;
  profileImageUrl: string | null;
  immunities: number;
  eliminated: boolean;
  disqualified: boolean | null;
}

export interface ChoppingBlockPlayer {
  address: string;
  atRisk: boolean;
  votes?: number;
  // Additional data merged from Player
  tokenId?: string;
  userName?: string;
  profileImageUrl?: string | null;
  tribe?: string;
  eliminated?: boolean;
  originalTribe?: string; // To track where they came from if moved to resurrection
}

export interface TribeData {
  tribe: string;
  choppingBlock: ChoppingBlockPlayer[];
  tallied: number;
  total: number;
}

export interface GameProgress {
  type: string;
  progress: TribeData[];
}

export interface ApiResponse {
  result: {
    data: {
      json: GameProgress;
    }
  }
}

export interface PlayersResponse {
  result: {
    data: {
      json: Player[];
    }
  }
} 