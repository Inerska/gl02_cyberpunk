// src/cli.js

import { createProgram } from '@caporal/core';
// Importation du manager de l'examen
import { examenManager } from './Examen.js'; 

const program = createProgram();

program
    .name('cyberpunk')
    .version('1.0.0') // Assurez-vous que cette version correspond à package.json
    .description('Outil de gestion d\'examens.');


// --- COMMANDE 1: login ---
// Tâches: Extraction action (login) et Extraction paramètres (<username>, <password>)
program
    .command('login', 'Connecte l\'utilisateur à la plateforme.') 
    .argument('<username>', 'Nom d\'utilisateur VCard.') 
    .argument('<password>', 'Mot de passe.') 
    .action(({ args, logger }) => {
        logger.info(`Action: login`);
        logger.info(`Paramètres extraits: Utilisateur: ${args.username}, Mot de passe: ${args.password}`);
        
        // Logique d'authentification réelle ici
        if (args.username === 'enseignant' && args.password === 'pass') {
            logger.info('✅ Connexion réussie.');
        } else {
            // Tâche: Messages d'erreur
            logger.error('❌ Échec de la connexion : Identifiants invalides.');
        }
    });

// --- COMMANDE 2: add ---
// Tâches: Extraction action (add) et Extraction paramètres (<questionId>)
program
    .command('add', 'Ajoute une question à l\'examen') 
    .argument('<questionId>', 'L\'identifiant unique de la question (ex: Q101).')
    .action(({ args, logger }) => {
        const result = examenManager.ajouterQ(args.questionId);
        
        // Tâche: Messages d'erreur (pour la validation sémantique/métier)
        if (result.success) {
            logger.info(`✅ ${result.message}`);
        } else {
            logger.error(`❌ ${result.message}`);
        }

        logger.info(`Statut actuel: ${examenManager.getNbQuestions()} questions.`);
        
        // Tâche: Validation syntaxe (ici, validation sémantique post-action)
        if (!examenManager.estValide()) {
            logger.warn('⚠️ ATTENTION : L\'examen n\'est PAS valide (doit être entre 15 et 20).');
        }
    });

// --- COMMANDE 3: supprimer ---
// Tâches: Extraction action (supprimer) et Extraction paramètres (<questionId>)
program
    .command('supprimer', 'Supprime une question de l\'examen') 
    .argument('<questionId>', 'L\'identifiant unique de la question à retirer.')
    .action(({ args, logger }) => {
        const result = examenManager.supprimerQ(args.questionId);
        
        // Tâche: Messages d'erreur
        if (result.success) {
            logger.info(`✅ ${result.message}`);
        } else {
            logger.error(`❌ ${result.message}`);
        }
        
        logger.info(`Statut actuel: ${examenManager.getNbQuestions()} questions.`);
        
        // Tâche: Validation syntaxe (validation sémantique post-action)
        if (!examenManager.estValide()) {
            logger.warn('⚠️ ATTENTION : L\'examen n\'est PAS valide (doit être entre 15 et 20).');
        }
    });
    
program.run();