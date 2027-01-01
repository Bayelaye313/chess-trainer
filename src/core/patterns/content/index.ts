/** Positions de chaque pattern, écrites par `scripts/patterns/`. */
import type { PatternContent } from "../types";
import fourchetteCavalier from "./fourchette-cavalier.json";
import fourchetteDame from "./fourchette-dame.json";
import fourchettePion from "./fourchette-pion.json";
import decouverte from "./decouverte.json";
import echecDouble from "./echec-double.json";
import clouage from "./clouage.json";
import enfilade from "./enfilade.json";
import rayonsX from "./rayons-x.json";
import pieceEnPrise from "./piece-en-prise.json";
import eliminerDefenseur from "./eliminer-defenseur.json";
import deviation from "./deviation.json";
import attraction from "./attraction.json";
import interference from "./interference.json";
import piecePiegee from "./piece-piegee.json";
import intermezzo from "./intermezzo.json";
import degagement from "./degagement.json";
import coupTranquille from "./coup-tranquille.json";
import seuleDefense from "./seule-defense.json";
import zugzwang from "./zugzwang.json";
import pionDame from "./pion-dame.json";
import sousPromotion from "./sous-promotion.json";
import enPassant from "./en-passant.json";
import faibleF7 from "./faible-f7.json";
import sacrificeGrec from "./sacrifice-grec.json";
import sacrificeDame from "./sacrifice-dame.json";
import roiExpose from "./roi-expose.json";
import matCouloir from "./mat-couloir.json";
import matEtouffe from "./mat-etouffe.json";
import matAnastasia from "./mat-anastasia.json";
import matArabe from "./mat-arabe.json";
import matBoden from "./mat-boden.json";
import matCrochet from "./mat-crochet.json";
import matEpaulette from "./mat-epaulette.json";
import matOpera from "./mat-opera.json";
import matMorphy from "./mat-morphy.json";
import matPillsbury from "./mat-pillsbury.json";
import matDeuxFous from "./mat-deux-fous.json";
import matQueueAronde from "./mat-queue-aronde.json";
import matGueridon from "./mat-gueridon.json";
import matVukovic from "./mat-vukovic.json";
import matTriangle from "./mat-triangle.json";
import matBalestra from "./mat-balestra.json";
import matCochons from "./mat-cochons.json";
import matCoin from "./mat-coin.json";
import matBoite from "./mat-boite.json";

export const PATTERN_CONTENT: Readonly<Record<string, PatternContent>> = {
  "fourchette-cavalier": fourchetteCavalier,
  "fourchette-dame": fourchetteDame,
  "fourchette-pion": fourchettePion,
  "decouverte": decouverte,
  "echec-double": echecDouble,
  "clouage": clouage,
  "enfilade": enfilade,
  "rayons-x": rayonsX,
  "piece-en-prise": pieceEnPrise,
  "eliminer-defenseur": eliminerDefenseur,
  "deviation": deviation,
  "attraction": attraction,
  "interference": interference,
  "piece-piegee": piecePiegee,
  "intermezzo": intermezzo,
  "degagement": degagement,
  "coup-tranquille": coupTranquille,
  "seule-defense": seuleDefense,
  "zugzwang": zugzwang,
  "pion-dame": pionDame,
  "sous-promotion": sousPromotion,
  "en-passant": enPassant,
  "faible-f7": faibleF7,
  "sacrifice-grec": sacrificeGrec,
  "sacrifice-dame": sacrificeDame,
  "roi-expose": roiExpose,
  "mat-couloir": matCouloir,
  "mat-etouffe": matEtouffe,
  "mat-anastasia": matAnastasia,
  "mat-arabe": matArabe,
  "mat-boden": matBoden,
  "mat-crochet": matCrochet,
  "mat-epaulette": matEpaulette,
  "mat-opera": matOpera,
  "mat-morphy": matMorphy,
  "mat-pillsbury": matPillsbury,
  "mat-deux-fous": matDeuxFous,
  "mat-queue-aronde": matQueueAronde,
  "mat-gueridon": matGueridon,
  "mat-vukovic": matVukovic,
  "mat-triangle": matTriangle,
  "mat-balestra": matBalestra,
  "mat-cochons": matCochons,
  "mat-coin": matCoin,
  "mat-boite": matBoite,
};
