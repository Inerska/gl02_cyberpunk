import fs from "fs";
import path from "path";
import Question from "./Question.js";

/* -----------------------------
   Étape 1 : segmentation du fichier
----------------------------- */
function segmenterFichierGift(texte) {
  const lignes = texte.split(/\r?\n/);
  const blocs = [];

  let courant = null;

  for (const ligne of lignes) {
    const trimmed = ligne.trim();

    // Nouveau bloc ::titre::
    if (trimmed.startsWith("::") && trimmed.includes("::")) {
      if (courant) blocs.push(courant);

      const titre = trimmed.slice(2, trimmed.indexOf("::", 2)).trim();
      const contenuInitial = trimmed.slice(trimmed.indexOf("::", 2) + 2).trim();

      courant = { titre, contenu: contenuInitial ? [contenuInitial] : [] };
      continue;
    }

    // Ajout de contenu
    if (courant) {
      courant.contenu.push(trimmed);
    }
  }

  if (courant) blocs.push(courant);

  return blocs;
}

/* -----------------------------
   Extraction du bloc { ... }
----------------------------- */
function extraireBlocReponses(contenu) {
  const texte = contenu.join(" ");
  const debut = texte.indexOf("{");
  const fin = texte.lastIndexOf("}");

  if (debut === -1 || fin === -1) return null;
  return texte.slice(debut + 1, fin).trim();
}

/* -----------------------------
   Détection du type
----------------------------- */
function identifierType(brut) {
  if (!brut) return "Non reconnu";

  if (brut.includes("->")) return "Correspondance";
  if (brut.includes("TRUE") || brut.includes("FALSE")) return "Vrai/Faux";
  if (brut.includes(":MC:")) return "Choix multiples";
  if (brut.includes(":SA:")) return "Réponse courte";
  if (brut.startsWith("#")) return "Numérique";

  if (brut.includes("=") || brut.includes("~")) return "Choix multiples";

  return "Autre";
}

/* -----------------------------
   Analyse des réponses
----------------------------- */
function analyserReponses(type, bloc) {
  if (!bloc) return { toutes: [], bonnes: [] };

  const lignes = bloc.split(/(?<![=-])~(?![=-])/).map(s => s.trim());
  const toutes = [];
  const bonnes = [];

  for (let l of lignes) {
    if (!l) continue;

    const ok = l.startsWith("=");
    const texte = l.replace(/^=/, "").trim();

    toutes.push(texte);
    if (ok) bonnes.push(texte);
  }

  return { toutes, bonnes };
}

/* -----------------------------
   Nettoyage de l’énoncé
----------------------------- */
function nettoyerEnonce(contenu) {
  const texte = contenu.join(" ");
  return texte
    .replace(/<[^>]*>/g, "")
    .replace(/\{[^}]*\}/g, "")
    .trim();
}

/* -----------------------------
   Construction d'une Question
----------------------------- */
function construireQuestion(bloc, fichier) {

  // Vérification bloc { ... }
  const texteComplet = bloc.contenu.join(" ");
  if (!texteComplet.includes("{") || !texteComplet.includes("}")) {
    return null;
  }

  const blocReponses = extraireBlocReponses(bloc.contenu);
  const type = identifierType(blocReponses);
  const rep = analyserReponses(type, blocReponses);

  if (rep.toutes.length === 0) return null;

  const enonce = nettoyerEnonce(bloc.contenu);

  const q = new Question(
    enonce,
    type,
    "anglais",
    "prof",
    rep.toutes,
    rep.bonnes
  );

  q.sourceFile = fichier;
  return q;
}

/* -----------------------------
   Lecture d'un fichier GIFT
----------------------------- */
export function interpreterGift(filePath) {
  const txt = fs.readFileSync(filePath, "utf8");
  const blocs = segmenterFichierGift(txt);

  const questions = blocs
    .map(b => construireQuestion(b, path.basename(filePath)))
    .filter(q => q !== null);

  return questions;
}

/* -----------------------------
   Lecture de tous les fichiers .gift
----------------------------- */
export function chargerBanqueQuestions(dossier = "data") {
  const fichiers = fs.readdirSync(dossier);
  let resultat = [];

  for (const fiche of fichiers) {
    if (!fiche.endsWith(".gift")) continue;

    const chemin = path.join(dossier, fiche);
    const extraites = interpreterGift(chemin);

    resultat = resultat.concat(extraites);
  }

  return resultat;
}
