import fs from "fs";
import path from "path";
import Examen from "./Examen.js";
import Question from "./Question.js";

// Tous les fichiers d'examens sont directement dans /data
const EXAMS_DIR = path.join("data");

// ---------- 1. Charger un examen FINAL au format GIFT (SPEC F5/F7/F8/F9) ----------
export function chargerExamenParId(id) {
  const filePath = path.join(EXAMS_DIR, `exam_${id}.gift`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const content = fs.readFileSync(filePath, "utf8");

  const lines = content
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l.length > 0);

  const exam = new Examen(id);

  for (const line of lines) {
    // Forme attendue :
    // Q1: [Type] Enoncé {=Bonne réponse; ~Mauvaise; ...}
    const match = line.match(/^Q(\d+):\s*(.+)\s*\{(.+)\}\s*$/);
    if (!match) continue;

    let texte = match[2];
    const blocReponses = match[3];

    // On découpe les réponses (=...; ~...;)
    const morceaux = blocReponses
      .split(/(?==|~)/)
      .map(r => r.trim())
      .filter(r => r.length > 0);

    const reponses = morceaux.map(r =>
      r.replace(/^=|^~/, "").replace(/;$/, "").trim()
    );

    const bonnesReponses = morceaux
      .filter(r => r.startsWith("="))
      .map(r => r.replace(/^=/, "").replace(/;$/, "").trim());

    // Détection du type [Type]
    let type = "Choix multiples"; // valeur par défaut

    const typeMatch = texte.match(/^\[(.+?)\]\s*(.*)$/);
    if (typeMatch) {
      const rawType = typeMatch[1].trim();
      texte = typeMatch[2].trim();

      const typeMapping = {
        "Choix multiples": "Choix multiples",
        "Vrai/Faux": "Vrai/Faux",
        "Correspondance": "Correspondance",
        "Mot manquant": "Mot manquant",
        "Numérique": "Numérique",
        "Question ouverte": "Question ouverte",
      };

      if (typeMapping[rawType]) {
        type = typeMapping[rawType];
      }
    }

    const q = new Question(
      texte,
      type,
      "", // matière
      "", // auteur
      reponses,
      bonnesReponses
    );

    exam.ajouterQ(q);
  }

  return exam;
}

// ---------- 2. Sauvegarde de TRAVAIL (JSON) pour /save ----------
export function sauvegarderExamenTravail(examen) {
  const filePath = path.join(EXAMS_DIR, `exam_${examen.id}.json`);
  const json = examen.serialize();
  fs.writeFileSync(filePath, json, "utf8");
}

// ---------- 3. Rechargement d'un examen sauvegardé (JSON) ----------
export function chargerExamenTravail(id) {
  const filePath = path.join(EXAMS_DIR, `exam_${id}.json`);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const json = fs.readFileSync(filePath, "utf8");
  return Examen.fromJSON(json);
}
