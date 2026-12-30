/** Étiquette Lichess où chercher les puzzles de chaque pattern. */
export const LICHESS_TAG: Record<string, string> = {
  "fourchette-cavalier": "fork", "fourchette-dame": "fork", "fourchette-pion": "fork",
  decouverte: "discoveredAttack", "echec-double": "doubleCheck",
  clouage: "pin", enfilade: "skewer", "rayons-x": "xRayAttack",
  "piece-en-prise": "hangingPiece", "eliminer-defenseur": "capturingDefender", deviation: "deflection", attraction: "attraction",
  interference: "interference", "piece-piegee": "trappedPiece",
  intermezzo: "intermezzo", degagement: "clearance", "coup-tranquille": "quietMove", "seule-defense": "defensiveMove", zugzwang: "zugzwang",
  "pion-dame": "promotion", "sous-promotion": "underPromotion", "en-passant": "enPassant",
  "faible-f7": "attackingF2F7", "sacrifice-grec": "sacrifice", "sacrifice-dame": "sacrifice", "roi-expose": "exposedKing",
  "mat-couloir": "backRankMate", "mat-etouffe": "smotheredMate", "mat-anastasia": "anastasiaMate", "mat-arabe": "arabianMate",
  "mat-boden": "bodenMate", "mat-crochet": "hookMate", "mat-epaulette": "epauletteMate", "mat-opera": "operaMate",
  "mat-morphy": "morphysMate", "mat-pillsbury": "pillsburysMate", "mat-deux-fous": "doubleBishopMate", "mat-queue-aronde": "dovetailMate",
  "mat-gueridon": "swallowstailMate", "mat-vukovic": "vukovicMate", "mat-triangle": "triangleMate", "mat-balestra": "balestraMate",
  "mat-cochons": "blindSwineMate", "mat-coin": "cornerMate", "mat-boite": "killBoxMate",
};
