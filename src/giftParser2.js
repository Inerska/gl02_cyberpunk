import fs from "fs";
import path from "path";
import Question from "./Question.js";


function segmenterFichierGift(texte) {
  const lignes = texte.split(/\r?\n/);
  const blocs = [];

  let courant = null;

  for (const ligne of lignes) {
    const trimmed = ligne.trim();


    if (trimmed.startsWith("::") && trimmed.includes("::")) {
      if (courant) blocs.push(courant);

      const titre = trimmed.slice(2, trimmed.indexOf("::", 2)).trim();
      const contenuInitial = trimmed.slice(trimmed.indexOf("::", 2) + 2).trim();

      courant = { titre, contenu: contenuInitial ? [contenuInitial] : [] };
      continue;
    }


    if (courant) {
      courant.contenu.push(trimmed);
    }
  }

  if (courant) blocs.push(courant);

  return blocs;
}


function extraireBlocReponses(contenu) {
  const texte = contenu.join(" ");

  const debut = texte.indexOf("{");
  const fin = texte.lastIndexOf("}");

  if (debut === -1 || fin === -1) return null;

  return texte.slice(debut + 1, fin).trim();
}


function identifierType(reponseBrute) {
  if (!reponseBrute) return "Non reconnu";

  if (reponseBrute.includes("->")) return "Correspondance";
  if (reponseBrute.includes("TRUE") || reponseBrute.includes("FALSE")) return "Vrai/Faux";
  if (reponseBrute.includes(":MC:")) return "Choix multiples";
  if (reponseBrute.includes(":SA:")) return "Réponse courte";
  if (reponseBrute.startsWith("#")) return "Numérique";


  if (reponseBrute.includes("~") || reponseBrute.includes("=")) {
    return "Choix multiples";
  }

  return "Autre";
}

function analyserReponses(type, bloc) {
  if (!bloc) return { toutes: [], bonnes: [] };

  const lignes = bloc.split(/(?<![=-])~(?![=-])/).map(s => s.trim());
  const toutes = [];
  const bonnes = [];

  for (let ligne of lignes) {
    if (!ligne) continue;

    const correcte = ligne.startsWith("=");
    const texte = ligne.replace(/^=/, "").trim();

    toutes.push(texte);
    if (correcte) bonnes.push(texte);
  }

  return { toutes, bonnes };
}


function nettoyerEnonce(contenu) {
  const texte = contenu.join(" ");
  return texte
    .replace(/<[^>]*>/g, "")
    .replace(/\{[^}]*\}/g, "")
    .trim();
}


function construireQuestion(bloc, fichier) {
  const blocReponses = extraireBlocReponses(bloc.contenu);
  const type = identifierType(blocReponses);
  const reponses = analyserReponses(type, blocReponses);

  if (reponses.toutes.length === 0) return null;

  const enonce = nettoyerEnonce(bloc.contenu);

  const q = new Question(
    enonce,
    type,
    "anglais",
    "prof",
    reponses.toutes,
    reponses.bonnes
  );
  q.sourceFile = fichier;
  return q;
}


export function interpreterGift(filePath) {
  const txt = fs.readFileSync(filePath, "utf8");
  const blocs = segmenterFichierGift(txt);

  const questions = blocs
    .map(b => construireQuestion(b, path.basename(filePath)))
    .filter(q => q !== null);

  return questions;
}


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
