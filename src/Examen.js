export default class Examen {
    constructor(id) {
        this.id = id;               // ID unique de l'examen
        this.questions = [];        // Liste des questions
    }

    // Ajoute une question
    ajouterQ(question) {
        if (!this.contientQ(question)) {
            this.questions.push(question);
        }
        return this;
    }

    // Supp une question
    supprimerQ(question) {
        this.questions = this.questions.filter(q => !q.estEgale(question));
        return this;
    }

    // Vérifie que la question soit déjà dans l'exam
    contientQ(question) {
        return this.questions.some(q => q.estEgale(question));
    }

    //nb question
    nbQuestions() {
        return this.questions.length;
    }

    //pas de doublons
    estValide() {
        const n = this.nbQuestions();

        // on vérifie l'unicité sur l'énoncé
        const uniqueCount = new Set(this.questions.map(q => q.enonce)).size;
        const noDuplicate = (uniqueCount === n);

        return noDuplicate && n >= 15 && n <= 20;
    }

    getStatsTypesQuestions() {
    const typesPossibles = [
        "Choix multiples",
        "Vrai/Faux",
        "Correspondance",
        "Mot manquant",
        "Numérique",
        "Question ouverte",
    ];

    const counts = {};
    typesPossibles.forEach(t => counts[t] = 0);

    this.questions.forEach(q => {
        if (counts.hasOwnProperty(q.type)) {
            counts[q.type]++;
        }
    });

    const total = this.questions.length;

    const stats = {};
    for (const type of typesPossibles) {
        const nb = counts[type];
        stats[type] = {
            count: nb,
            percentage: total > 0 ? (nb / total) * 100 : 0
        };
    }

    return stats;
}


    
}
