#include "jeu.h"

void DFS_creer_toutes_combinaisons(vector<int> &lCombinaisons, int &combinaisonActue, int iTuile, int iDerniereTuile){
    if (iTuile == nbTuiles){
        lCombinaisons.push_back(combinaisonActue);
        return;
    }
    
    for (int i=iDerniereTuile+1; i<nbTuilesTotal; i++){
        if (i == 11 && iDerniereTuile != 10) //répétition de int de verts
            continue;
        combinaisonActue |= (1 << i);
        DFS_creer_toutes_combinaisons(lCombinaisons, combinaisonActue, iTuile+1, i);
        combinaisonActue &= ~(1 << i);
    }
}
vector<int> creer_toutes_combinaisons(){
    int nbCombinaisonsTheorique = (int)(factorielle(nbTuilesTotal - nbTuiles+1, nbTuilesTotal) / factorielle(1, nbTuiles));
    vector<int> lCombinaisons; lCombinaisons.reserve(nbCombinaisonsTheorique);
    int combinaisonActue = 0;
    DFS_creer_toutes_combinaisons(lCombinaisons, combinaisonActue, 0, -1);
    return lCombinaisons;
}

pair<array<string, nbJoueurs>, int> lire_noms_joueurs(int nbBotsInternes, bool estSimulation){
    array<string, nbJoueurs> lNomsJoueurs{};
    int masqueToursBots = 0;
    if (estSimulation){
        fill(lNomsJoueurs.begin(), lNomsJoueurs.end(), "BOT");
        masqueToursBots = (1 << nbJoueurs) - 1;
    }
    else{
        cout << "Saisir le nom des joueurs ; mettre BOT pour indiquer le bot et sa place :\n";
        while (true){
            for (int i=0; i<nbJoueurs; i++){
                cout << "--- nom du joueur " << i+1 << " : ";
                lNomsJoueurs[i] = lire_mot();
            }
            int nbBots = count(lNomsJoueurs.begin(), lNomsJoueurs.end(), "BOT");
            if (nbBots == nbBotsInternes)
                break;
            else if (nbBots < nbBotsInternes)
                cout << "Erreur : pas assez de bots ont été indiqués : recommencer :\n";
            else
                cout << "Erreur : trop de bots ont été indiqués : recommencer :\n";
        }
    }

    int iBot = 1;
    for (int i=0; i<nbJoueurs; i++){
        string &nom = lNomsJoueurs[i];
        if (nom == "BOT"){
            masqueToursBots |= (1 << i);
            cout << "Le Bot " << iBot << " fait des choix de questions intelligents ? (0 non | 1 par espérance | 2 par entropie) : ";
            int typeBot = lire_nombre(0, 2);
            nom += to_string(typeBot);
            nom += ' ';
            nom += to_string(iBot);
            iBot++;
        }
    }
    return make_pair(lNomsJoueurs, masqueToursBots);
}

void jouer(){
    mt19937 gen(time(nullptr));
    uniform_int_distribution<int> random1to6(1, 6);
    uniform_int_distribution<int> randomPiece(0, 1);

    cout << "PARAMÈTRES :\n";
    cout << "nbJoueurs = " << nbJoueurs << '\n';
    cout << "nbTuiles = " << nbTuiles << '\n' << '\n';

    bool estSimulation, botGereTuiles, botGerePioche, regleRepondreSaQuestion, avancementToursAutomatique;
    int nbPartiesSimulation = 1, nbBotsInternes, frequenceAffichage = 1, nbToursMax = 15;

    cout << "Est ce que c'est une simulation (=> parties qui s'enchainent) ? (0 non | 1 oui) : ";
    estSimulation = lire_choix(0, 1);
    nbPartiesSimulation = 1;
    if (estSimulation){
        cout << "nbParties de la simulation (1 -> 1_000_000) : ";
        nbPartiesSimulation = lire_nombre(1, 1'000'000);
        cout << "nbToursMax par partie (15 -> 1000) : ";
        nbToursMax = lire_nombre(15, 1000);
        frequenceAffichage = max(1, nbPartiesSimulation/100);
        nbBotsInternes = nbJoueurs;
        botGereTuiles = botGerePioche = regleRepondreSaQuestion = avancementToursAutomatique = true;
    }
    else{
        cout << "Est-ce que le bot gère la répartition des tuiles ? (0 non | 1 oui) : ";
        botGereTuiles = lire_choix(0, 1);
        cout << "Est-ce que le bot gère les questions ? (0 non | 1 oui) : ";
        botGerePioche = lire_choix(0, 1);
        regleRepondreSaQuestion = true;
        if (nbJoueurs == 4){
            cout << "Est-ce qu'on répond à sa propre question ? (0 non | 1 oui) : ";
            regleRepondreSaQuestion = lire_choix(0, 1);
        }
        cout << "Est ce que les tours avancent automatiquement ? (0 non | 1 oui) : ";
        avancementToursAutomatique = lire_choix(0, 1);
        cout << "nbBotsInternes : ";
        nbBotsInternes = lire_nombre(0, nbJoueurs);
    }

    auto [lNomsJoueurs, masqueToursBots] = lire_noms_joueurs(nbBotsInternes, estSimulation);
    vector<int> lCombinaisonsTotal = creer_toutes_combinaisons();
    auto [lBotsInternes, botExterne] = initialiser_bots(lCombinaisonsTotal, lNomsJoueurs, gen, masqueToursBots, botGereTuiles);
    
    cout << "\nConstruction de la table des réponses en O(1)...";
    vector<int> tableReponses = construire_table(lCombinaisonsTotal);
    cout << "terminée !\n";

    /*cout << "\nRecherche des couples indissociables...";
    trouver_combinaisons_indissociables(tableReponses, lCombinaisonsTotal);*/

    auto tempsDebut = chrono::steady_clock::now();
    cout << '\n';
    for (int iPartie=0; iPartie<nbPartiesSimulation; iPartie++){
        if (estSimulation){
            if ((iPartie+1)%frequenceAffichage == 0 || iPartie == 0)
                cout << "\r\033[2KPartie " << iPartie+1 << " (" << 100 * (double)(iPartie+1) / nbPartiesSimulation << "%)" << flush;
            if (iPartie > 0)
                reinitialiser_les_bots(lCombinaisonsTotal, gen, lBotsInternes, botExterne);
        }
        bool lBotsInternesFinis = false;

        int iTour = -1;
        
        Pioche pioche;
        pioche.melanger_pioche(gen);
        if (!botGerePioche)
            cout << "Saisir les numéros (1 à 21) des 6 cartes question sur la table : ";
        for (int i=0; i<6; i++){
            if (botGerePioche)
                pioche.mettre_nouvelle_carte(i);
            else{
                pioche.lQuestionsActues[i] = lire_nombre(1, 21, pioche.lQuestionsInterdites);
                pioche.lQuestionsInterdites.push_back(pioche.lQuestionsActues[i]);
            }
        }

        if (!estSimulation){
            cout << "INITIALEMENT :\n";
            for (Bot &botInterne : lBotsInternes){
                if (!botInterne.existe)
                    continue;
            afficher_nombre_possibilites(botInterne, estSimulation);
            }
            afficher_nombre_possibilites(botExterne, estSimulation);
        }

        vector<Etat> lEtats;

        bool annulerTour = false;
        while (!lBotsInternesFinis || !botExterne.fini){
            if (estSimulation && iTour+1 >= nbToursMax)
                break;

            if (!estSimulation){
                cout << "\nTour numéro " << lEtats.size()+1 << '\n';
                if (avancementToursAutomatique && !annulerTour)
                    lEtats.push_back(Etat{lBotsInternes, botExterne, pioche});
                else{
                    int choixTour = 1;
                    cout << "Continuer ? (" << (!lEtats.empty() ? "-1 annuler le tour d'avant | " : "") << "0 arrêter" << (annulerTour ? "" : " | 1 continuer") << ") : ";
                    choixTour = lire_nombre((!lEtats.empty() ? -1 : 0), (annulerTour ? 0 : 1));
                    if (choixTour == 0)
                        break;
                    else if (!lEtats.empty() && (choixTour == -1 || annulerTour)){
                        lBotsInternes = lEtats.back().lBotsInternes;
                        botExterne = lEtats.back().botExterneAvant;
                        pioche = lEtats.back().pioche;
                        lEtats.pop_back();
                        annulerTour = false;
                        continue;
                    }
                    else
                        lEtats.push_back(Etat{lBotsInternes, botExterne, pioche});
                }
            }
            iTour = (estSimulation ? iTour+1 : (int)lEtats.size()-1);
            pioche.n = -1;
            annulerTour = false;

            bool tourBot = (masqueToursBots >> (iTour%nbJoueurs) & 1);

            if (!estSimulation){
                cout << "lQuestionsActues :\n";
                for (int i=0; i<6; i++)
                    cout << "---  Question index " << i+1 << " : " << pioche.lQuestionsActues[i] << " <=> " << lNomsQuestions[pioche.lQuestionsActues[i]] << '\n';
                cout << "Saisir l'index de la question choisie (1 -> 6) : ";
            }
            Bot &botInterne = lBotsInternes[iTour%nbJoueurs];
            if (tourBot){
                if (botInterne.typeBot != 0){
                    auto [iQuestionChoisie, nChoisi] = choisir_question(tableReponses, botInterne, pioche, iTour%nbJoueurs, regleRepondreSaQuestion);
                    pioche.iQuestionActue = iQuestionChoisie;
                    pioche.n = nChoisi;
                }
                else{
                    pioche.iQuestionActue = random1to6(gen);
                }
                if (!estSimulation)
                    cout << "Bot : " << pioche.iQuestionActue << '\n';
            }
            else {
                cout << "Joueur " << iTour%nbJoueurs+1 << " : ";
                pioche.iQuestionActue = lire_nombre(1, 6);
            }

            pioche.iQuestion = pioche.lQuestionsActues[pioche.iQuestionActue-1];

            //Précision sur la question :
            if (1 <= pioche.iQuestion && pioche.iQuestion <= 6){
                if (pioche.iQuestion == 1)
                    pioche.n = 0;
                else if (pioche.iQuestion == 2)
                    pioche.n = 5;
                else{
                    if (!estSimulation)
                        cout << "Précision sur la tuile ciblée par la question " << (tourBot ? "du Bot" : "de " + lNomsJoueurs[iTour%nbJoueurs]) << " : ";
                    if (pioche.iQuestion == 3)
                        pioche.n = (tourBot ? pioche.n == -1 ? 1+randomPiece(gen) : pioche.n : lire_choix(1, 2));
                    else if (pioche.iQuestion == 4)
                        pioche.n = (tourBot ? pioche.n == -1 ? 3+randomPiece(gen) : pioche.n : lire_choix(3, 4));
                    else if (pioche.iQuestion == 5)
                        pioche.n = (tourBot ? pioche.n == -1 ? 6+randomPiece(gen) : pioche.n : lire_choix(6, 7));
                    else
                        pioche.n = (tourBot ? pioche.n == -1 ? 8+randomPiece(gen) : pioche.n : lire_choix(8, 9));
                    if (tourBot && !estSimulation)
                        cout << pioche.n << '\n';
                }
            }

            if (pioche.lProchainesQuestions.size() == 0 && botGerePioche){
                swap(pioche.lProchainesQuestions, pioche.lQuestionsUtilises);
                pioche.melanger_pioche(gen);
                pioche.lQuestionsInterdites = {pioche.lQuestionsActues[0], pioche.lQuestionsActues[1], pioche.lQuestionsActues[2], pioche.lQuestionsActues[3], pioche.lQuestionsActues[4], pioche.lQuestionsActues[5]};
            }
            if (pioche.lQuestionsInterdites.size() == 21)
                pioche.lQuestionsInterdites = {pioche.lQuestionsActues[0], pioche.lQuestionsActues[1], pioche.lQuestionsActues[2], pioche.lQuestionsActues[3], pioche.lQuestionsActues[4], pioche.lQuestionsActues[5]};
            pioche.lQuestionsUtilises.push_back(pioche.iQuestion);
            if (botGerePioche){
                pioche.mettre_nouvelle_carte(pioche.iQuestionActue-1);
            }
            else{
                cout << "Saisir le numéro de la question qui la remplace (1 -> 21) : ";
                pioche.lQuestionsActues[pioche.iQuestionActue-1] = lire_nombre(1, 21, pioche.lQuestionsInterdites);
            }
            pioche.lQuestionsInterdites.push_back(pioche.lQuestionsActues[pioche.iQuestionActue-1]);

            if (!estSimulation)
                cout << "Question choisie : " << pioche.iQuestion << " <=> " << lNomsQuestions[pioche.iQuestion] << '\n';

            for (int i=0; i<nbJoueurs; i++){
                if (i == iTour%nbJoueurs && (nbJoueurs < 4 || !regleRepondreSaQuestion))
                    continue;
                
                if (!estSimulation)
                    cout << "---  Réponse de " << lNomsJoueurs[i] << " (joueur " << i+1 << ") : ";

                int resAttendu = -1;
                if (pioche.iQuestion <= 6){                
                    int posA = -1, posB = -1;
                    if (masqueToursBots >> i & 1){
                        tie(posA, posB) = question_type_where(lBotsInternes[i].lPossibilites[i][0], pioche.n);
                        if (!estSimulation)
                            cout << (posA == -1 ? 'X' : (char)('A' + posA)) << ' ' << (posB == -1 ? 'X' : (char)('A' + posB)) << '\n';
                    }
                    else {
                        while (true){
                            posA = lire_position();
                            posB = lire_position();
                            if (posB != -1 && (posA == -1 || posA > posB))
                                swap(posA, posB);
                            if (posA == -1 || posA != posB)
                                break;
                            cout << "Erreur lors de la saisie ; format {posA} {posB}, A <= pos <= " << (char)('A' + nbTuiles-1) << " et s'il n'y en a pas, mettre X (ex : C D ou C X ou X X) : recommencer : ";
                        }
                    }
                    resAttendu = (posA+1) * (nbTuiles+2) + (posB+1);
                }
                else if (pioche.iQuestion <= 11){
                    if (masqueToursBots >> i & 1){
                        resAttendu = question_type_how_many(lBotsInternes[i].lPossibilites[i][0], pioche.iQuestion);
                        if (!estSimulation)
                            cout << resAttendu << '\n';
                    }
                    else
                        resAttendu = lire_nombre(0, nbTuiles);
                }
                else if (pioche.iQuestion <= 17){
                    if (masqueToursBots >> i & 1){
                        resAttendu = question_type_sum(lBotsInternes[i].lPossibilites[i][0], pioche.iQuestion);
                        if (!estSimulation)
                            cout << resAttendu << '\n';
                    }
                    else
                        resAttendu = lire_nombre(0, (nbTuiles == 5 ? 41 : 34));
                }
                else if (pioche.iQuestion == 18){
                    if (masqueToursBots >> i & 1){
                        resAttendu = question_type_max_difference(lBotsInternes[i].lPossibilites[i][0]);
                        if (!estSimulation)
                            cout << resAttendu << '\n';
                    }
                    else
                        resAttendu = lire_nombre((nbTuiles == 5 ? 2 : 1), 9);
                }
                else if (pioche.iQuestion == 19 || pioche.iQuestion == 20){
                    if (masqueToursBots >> i & 1){
                        resAttendu = question_type_voisin_meme_masque(lBotsInternes[i].lPossibilites[i][0], pioche.iQuestion);
                        if (!estSimulation){
                            cout << 'A';
                            for (int i=0; i<nbTuiles-1; i++){
                                cout << (resAttendu >> i & 1 ? '-' : ' ');
                                cout << char('A'+i+1);
                            }
                            cout << '\n';
                        }
                    }
                    else{
                        while (true){
                            resAttendu = 0;
                            for (int i=0; i<nbTuiles-1; i++){
                                    resAttendu |= (lire_choix(0, 1) << i);
                            }
                            break;
                            //cout << "Erreur sur la saisie des groupes ; format bool[nbTuiles-1] pour s'il y a un lien en i-1 et i (0 non | 1 oui) (ex : 1N 2N 4B 7B 8B => 1 0 0 1). Recommencer : ";
                        }
                    }
                }
                else if (pioche.iQuestion == 21){
                    if (masqueToursBots >> i & 1){
                        resAttendu = question_type_tuile_C_borne_min(lBotsInternes[i].lPossibilites[i][0]);
                        if (!estSimulation)
                            cout << resAttendu << '\n';
                    }
                    else
                        resAttendu = lire_nombre(0, 1);
                }

                for (Bot &botInterne : lBotsInternes){
                    if (!botInterne.existe || botInterne.fini)
                        continue;
                    filtrer_possibilites(tableReponses, botInterne.lPossibilites[i], question_to_cle(pioche.iQuestion, pioche.n), resAttendu);
                }
                if (!botExterne.fini)
                    filtrer_possibilites(tableReponses, botExterne.lPossibilites[i], question_to_cle(pioche.iQuestion, pioche.n), resAttendu);
            }

            if (!estSimulation)
                cout << "==> RÉSULTATS ACTUELS :\n";
            annulerTour = false;
            lBotsInternesFinis = true;
            for (Bot &botInterne : lBotsInternes){
                if (!botInterne.existe)
                    continue;
                MAJ_tour(botInterne, estSimulation);
                if (botInterne.bug)
                    annulerTour = true;
                if (!botInterne.fini)
                    lBotsInternesFinis = false;
                else if (botInterne.iTourFin == -1)
                    botInterne.iTourFin = iTour;
            }
            MAJ_tour(botExterne, estSimulation);
            if (botExterne.bug)
                annulerTour = true;
            if (!botExterne.fini)
                lBotsInternesFinis = false;
            else if (botExterne.iTourFin == -1)
                botExterne.iTourFin = iTour;
        }

        if (!estSimulation)
            cout << "PRÉDICTIONS :\n";
        for (int i=0; i<nbJoueurs; i++){
            Bot &botInterne = lBotsInternes[i];
            if (!botInterne.existe)
                continue;
            afficher_possibilites(botInterne, estSimulation);
            if (botInterne.fini){
                botInterne.sommeToursFin += botInterne.iTourFin+1;
                botInterne.nbParties++;
            }
            else
                botInterne.nbPartiesPasTerminees++;
        }
        afficher_possibilites(botExterne, estSimulation);
        if (botExterne.fini){
            botExterne.sommeToursFin += botExterne.iTourFin+1;
            botExterne.nbParties++;
        }
        else
            botExterne.nbPartiesPasTerminees++;
    }

    vector<Bot> lClassementBots = {botExterne}; lClassementBots.reserve(lBotsInternes.size()+1);
    for (Bot &botInterne : lBotsInternes){
        if (!botInterne.existe)
            continue;
        lClassementBots.push_back(botInterne);
    }
    sort(lClassementBots.begin(), lClassementBots.end(), [](const Bot &A, const Bot &B){
        return (double)A.sommeToursFin / A.nbParties < (double)B.sommeToursFin / B.nbParties;
    });
    cout << "\n\nCLASSEMENT FINAL DES BOTS (nbToursMax = " << nbToursMax << ") :\n";
    cout << fixed << setprecision(2);
    for (Bot &bot : lClassementBots){
        cout << "---  " << bot.nom << " : moyenne de " << (bot.nbParties > 0 ? (double)bot.sommeToursFin / bot.nbParties : -1) << " tours pour trouver | n'a pas trouvé dans " << bot.nbPartiesPasTerminees << " parties (" << roundl(100*(double)bot.nbPartiesPasTerminees/nbPartiesSimulation) << "%) \n";
    }
    cout << setprecision(0) << '\n';

    auto tempsFin = chrono::steady_clock::now();
    double dtSec = chrono::duration<double>(tempsFin - tempsDebut).count();
    cout << "Temps de la simulation : " << dtSec << "s <=> " << roundl((double)nbPartiesSimulation / dtSec) << " parties/s !\n"; 
}