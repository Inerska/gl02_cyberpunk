import fs from "fs";
import path from "path";
import Examen from "./Examen.js";
import Question from "./Question.js";

// on place les fichiers gift dans /data
const EXAMS_DIR = path.join("data");

export function chargerExamenParId(id) {
    const filePath = path.join(EXAMS_DIR, `exam_${id}.gift`);

    if (!fs.existsSync(filePath)) {
        return null;
    }

    const content = fs.readFileSync(filePath, "utf8");
    const exam = new Examen(id);

    const lines = content
        .split(/\r?\n/)
        .map(l => l.trim())
        .filter(l => l.length > 0);

    for (const line of lines) {

        const match = line.match(/^Q(\d+):\s*(.+)\s*\{(.+)\}\s*;?$/);
        if (!match) continue;

        let texte = match[2];
        const blocReponses = match[3];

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


        // Detection du type [Type]

        let type = "Choix multiples"; // c'est juste une valeur par défaut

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
                "Question ouverte": "Question ouverte"
            }; // on met ici tous les autres types pour que l'histogramme puisse prendre en compte tous les types de questions.

            if (typeMapping[rawType]) {
                type = typeMapping[rawType];
            }
    
            // Création de la question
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
}}
