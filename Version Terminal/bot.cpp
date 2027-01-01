#include "bot.h"

int cleQuestion_combinaison_to_cle(int cleQuestion, int combinaison){
    return ((cleQuestion << nbTuilesTotal) | combinaison);
}

void afficher_nombre_possibilites(Bot &bot, bool estSimulation){
    if (estSimulation)
        return;
    cout << "Nombre de possibilités d\'après le " << bot.nom << " : ";
    for (int iJoueur=0; iJoueur<nbJoueurs; iJoueur++){
        vector<int> &lCombinaisons = bot.lPossibilites[iJoueur];
        cout << "J" << iJoueur+1 << " : " << lCombinaisons.size() << (iJoueur+1 < nbJoueurs ? " | " : "");
    }
    cout << '\n';
}

void afficher_combinaison(int combinaison){
    for (int cle=0; cle<nbTuilesTotal; cle++){
        if (combinaison >> cle & 1)
            cout << lTuiles[cle].nb << lTuiles[cle].couleur << ' ';
    }
}

void afficher_possibilites(Bot &bot, bool estSimulation){
    if (estSimulation)
        return;
    cout << "Prédiction des combinaisons pour le " << bot.nom;
    if (bot.iTourFin != -1)
        cout << " (fin au tour " << bot.iTourFin+1 << ") :\n";
    else
        cout << " (pas fini de trouver) :\n";
    for (int iJoueur=0; iJoueur<nbJoueurs; iJoueur++){
        vector<int> &lCombinaisons = bot.lPossibilites[iJoueur];
        cout << "---  Joueur " << iJoueur+1 << " : ";
        if (lCombinaisons.size() == 1){
            afficher_combinaison(lCombinaisons[0]);
        }
        else
            cout << (lCombinaisons.size() == 0 ? "none" : "trop");
        cout << '\n';
    }
    cout << "---  TUILES CENTRALES (ou sans combinaison sûre) : ";
    for (int i=0; i<nbTuilesTotal; i++){
        if (bot.lTuilesSuresCommun >> i & 1)
            continue;
        cout << lTuiles[i].nb << lTuiles[i].couleur << ' ';
    }
    cout << '\n';
}

void MAJ_possibilites(Bot &bot){
    int nb5SuresCommun = (bot.lTuilesSuresCommun >> 10 & 1) + (bot.lTuilesSuresCommun >> 11 & 1);
    int masque5 = ((1 << 10) | (1 << 11));
    for (int iJoueur=0; iJoueur<nbJoueurs; iJoueur++){
        vector<int> &lCombinaisons = bot.lPossibilites[iJoueur];
        vector<int> lCombinaisons2; lCombinaisons2.reserve(lCombinaisons.size());
        int nb5Sures = (bot.lTuilesSures[iJoueur] >> 10 & 1) + (bot.lTuilesSures[iJoueur] >> 11 & 1);
        for (int &combinaison : lCombinaisons){
            int nb5 = (combinaison >> 10 & 1) + (combinaison >> 11 & 1);
            if ((combinaison & bot.lTuilesSures[iJoueur]) == bot.lTuilesSures[iJoueur] &&
                (bot.lTuilesSuresCommun & combinaison & ~masque5) == (bot.lTuilesSures[iJoueur] & ~masque5) &&
                nb5SuresCommun - nb5Sures + nb5 <= 2)
                lCombinaisons2.push_back(combinaison);
        }
        lCombinaisons = move(lCombinaisons2);
    }
}

void MAJ_tuiles_sures(Bot &bot){
    bool changement = true;
    while (changement){
        changement = false;
        for (int iJoueur=0; iJoueur<nbJoueurs; iJoueur++){
            if (bot.lPossibilites[iJoueur].size() == 0){
                cout << "Erreur : le joueur " << iJoueur+1 << " n'a plus de mains possibles !\n";
                return;
            }
            int masque = (1 << nbTuilesTotal)-1;
            for (int &combinaison : bot.lPossibilites[iJoueur]){
                masque &= combinaison;
            }
            changement |= (bot.lTuilesSures[iJoueur] != masque);
            if (((bot.lTuilesSuresCommun & ~bot.lTuilesSures[iJoueur]) >> 10 & 1) && (masque >> 10 & 1))
                bot.lTuilesSuresCommun |= (1 << 11);
            bot.lTuilesSures[iJoueur] = masque;
             bot.lTuilesSuresCommun |= masque;
        }
        MAJ_possibilites(bot);
    }
}

void MAJ_tour(Bot &bot, bool estSimulation){
    if (bot.fini)
        return;
    MAJ_tuiles_sures(bot);
    afficher_nombre_possibilites(bot, estSimulation);
    bot.bug = any_of(bot.lPossibilites.begin(), bot.lPossibilites.end(), [](const auto& lCombinaisons){return lCombinaisons.size() == 0;});
    bot.fini = none_of(bot.lPossibilites.begin(), bot.lPossibilites.end(), [](const auto& lCombinaisons){return lCombinaisons.size() != 1;});
    if (bot.bug)
        cout << "Erreur : bug du " << bot.nom << " <=> un joueur sans possibilités !?\n";
}

void montrer_combinaison_discret(string &nom, int combinaison){
    //Beaucoup fait par IA
    bool texteAffiche = false;
    string texteCache = "\r\033[2K---  " + nom + " : #caché#";
    string texteVisible = "\r\033[2K---  " + nom + " : ";
    for (int i=0; i<nbTuilesTotal; i++){
        if (combinaison >> i & 1)
            texteVisible += to_string(lTuiles[i].nb) + lTuiles[i].couleur + ' ';
    }
    cout << texteCache << flush;

    HANDLE clavier = GetStdHandle(STD_INPUT_HANDLE); // accès au clavier de la console
    FlushConsoleInputBuffer(clavier);                // oublie les touches tapées avant
    INPUT_RECORD evenement;                          // recevra un événement (touche, souris...)
    DWORD nbLus;                                     // nombre d'événements lus
    bool toucheEntreeAppuyee = false;
    while (true){
        if (!ReadConsoleInput(clavier, &evenement, 1, &nbLus)){
            Sleep(50);
            continue;
        }

        if (evenement.EventType != KEY_EVENT) //pas le clavier
            continue;
        WORD touche = evenement.Event.KeyEvent.wVirtualKeyCode; // quelle touche
        bool enfoncee = evenement.Event.KeyEvent.bKeyDown;      // appui ou relâchement

        if (touche == VK_RETURN){
            if (enfoncee)
                toucheEntreeAppuyee = true;
            else if (toucheEntreeAppuyee)
                break;
        }

        if (touche == VK_SPACE && enfoncee){
            texteAffiche = !texteAffiche;
            cout << (texteAffiche ? texteVisible : texteCache) << flush;
        }
    }
    cout << "\r\033[2K";
    cout.flush();
}

int donner_combinaison(vector<int> &lIndexTuiles){
    int combinaison = 0;
    for (int i=0; i<nbTuiles; i++){
        if (lIndexTuiles.back() == 10 && (combinaison >> 10 & 1))
            combinaison |= (1 << 11);
        combinaison |= (1 << lIndexTuiles.back());
        lIndexTuiles.pop_back();
    }
    return combinaison;
}

void reinitialiser_un_bot(Bot &bot, vector<int> &lCombinaisonsTotal, int combinaison, int iBot){
    fill(bot.lPossibilites.begin(), bot.lPossibilites.end(), lCombinaisonsTotal);
    if (iBot != -1)
        bot.lPossibilites[iBot] = {combinaison};
    bot.bug = bot.fini = false;
    bot.iTourFin = -1;
    fill(bot.lTuilesSures.begin(), bot.lTuilesSures.end(), 0);
    bot.lTuilesSuresCommun = 0;
    MAJ_tuiles_sures(bot);
}

void reinitialiser_les_bots(vector<int> &lCombinaisonsTotal, mt19937 &gen, array<Bot, nbJoueurs> &lBotsInternes, Bot &botExterne){
    vector<int> lIndexTuiles = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 12, 13, 14, 15, 16, 17, 18, 19};
    shuffle(lIndexTuiles.begin(), lIndexTuiles.end(), gen);
    for (int i=0; i<nbJoueurs; i++){
        Bot &bot = lBotsInternes[i];
        if (!bot.existe)
            continue;
        reinitialiser_un_bot(bot, lCombinaisonsTotal, donner_combinaison(lIndexTuiles), i);
    }
    reinitialiser_un_bot(botExterne, lCombinaisonsTotal, -1, -1);
}

pair<array<Bot, nbJoueurs>, Bot> initialiser_bots(vector<int> &lCombinaisonsTotal, array<string, nbJoueurs> &lNomsJoueurs, mt19937 &gen, int masqueToursBot, bool botGereTuiles){
    array<Bot, nbJoueurs> lBotsInternes;
    if (!botGereTuiles && masqueToursBot != 0)
        cout << "Rentrer les mains des bots (en suivant les règles) :\n";
    else if (botGereTuiles && masqueToursBot != (1 << nbJoueurs)-1)
        cout << "Lire les mains des joueurs tour à tour :\n";
    vector<int> lIndexTuiles = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 12, 13, 14, 15, 16, 17, 18, 19};
    shuffle(lIndexTuiles.begin(), lIndexTuiles.end(), gen);
    if (botGereTuiles && masqueToursBot != (1 << nbJoueurs)-1)
        cout << "Appuyer sur la touche ESPACE pour voir/cacher la combinaison ; appuyer sur ENTER pour passer à la suivante\n";
    int masqueCombinaisonsBots = 0;
    for (int i=0; i<nbJoueurs; i++){
        bool estBot = (masqueToursBot >> i & 1);
        int combinaison = 0;
        if (botGereTuiles){
            combinaison = donner_combinaison(lIndexTuiles);
        }

        if (estBot){
            int typeBot = lNomsJoueurs[i][3] - '0';
            lNomsJoueurs[i] = (string)"Bot Interne " + to_string(i+1) + (string)(typeBot == 0 ? " (Aléatoire)" : typeBot == 1 ? " (Espérance)" : " (Entropie)");
            if (!botGereTuiles){
                cout << "---  " << lNomsJoueurs[i] << " : ";
                while (true){
                    combinaison = lire_combinaison(lCombinaisonsTotal);
                    if ((combinaison & masqueCombinaisonsBots & ~((1 << 10) | (1 << 11))) == 0 && (combinaison >> 10 & 1) + (combinaison >> 11 & 1) + (masqueCombinaisonsBots >> 10 & 1) + (masqueCombinaisonsBots >> 11 & 1) <= 2)
                        break;
                    cout << "Erreur : une des tuiles a déjà été attribuée à un bot ; recommencer : ";
                }
                if ((masqueCombinaisonsBots >> 10 & 1) && (combinaison >> 10 & 1))
                    masqueCombinaisonsBots |= (1 << 11);
                masqueCombinaisonsBots |= combinaison;
            }
            vector<vector<int>> lCombinaisons(nbJoueurs, lCombinaisonsTotal);
            lCombinaisons[i] = {combinaison};
            lBotsInternes[i] = Bot{lNomsJoueurs[i], typeBot, move(lCombinaisons), lNomsJoueurs};
            lBotsInternes[i].lNomsJoueurs[i] = "SELF";
            MAJ_tuiles_sures(lBotsInternes[i]);
        }
        else{
            lBotsInternes[i].existe = false;
            if (botGereTuiles)
                montrer_combinaison_discret(lNomsJoueurs[i], combinaison);
        }
    }
    Bot botExterne = Bot{"Bot Externe", 0, vector<vector<int>>(nbJoueurs, lCombinaisonsTotal), lNomsJoueurs};
    return make_pair(lBotsInternes, botExterne);
}

int reponse_question(int iQuestion, int n, int combinaison){
    int reponse = -1;
    if (iQuestion <= 6){
        auto [posA, posB] = question_type_where(combinaison, n);
        reponse = (posA+1) * (nbTuiles+2) + (posB+1);
    }
    else if (iQuestion <= 11)
        reponse = question_type_how_many(combinaison, iQuestion);
    else if (iQuestion <= 17)
        reponse = question_type_sum(combinaison, iQuestion);
    else if (iQuestion == 18)
        reponse = question_type_max_difference(combinaison);
    else if (iQuestion == 19 || iQuestion == 20)
        reponse = question_type_voisin_meme_masque(combinaison, iQuestion);
    else
        reponse = question_type_tuile_C_borne_min(combinaison);

    return reponse;
}

double simuler_question(vector<int> &tableReponses, Bot &bot, int iBot, bool botJoue, int iQuestion, int n){
    double scoreQuestion = 0;
    int cleQuestion = question_to_cle(iQuestion, n);
    for (int iJoueur=0; iJoueur<nbJoueurs; iJoueur++){
        if (iJoueur == iBot && !botJoue)
            continue;
        array<int, 50> lResPossibles; //{cle : nbApparitions = nbPossibilitesRestantes}
        fill(lResPossibles.begin(), lResPossibles.end(), 0);
        for (int &combinaison : bot.lPossibilites[iJoueur]){
            int cleReponse = cleQuestion_combinaison_to_cle(cleQuestion, combinaison);
            lResPossibles[tableReponses[cleReponse]]++;
        }
        for (int i=0; i<(int)lResPossibles.size(); i++){
            int nbApparitions = lResPossibles[i];
            if (nbApparitions == 0)
                continue;
            double p = (double)nbApparitions / bot.lPossibilites[iJoueur].size();
            scoreQuestion += p * (bot.typeBot == 1 ? nbApparitions : log2(p));
        }
    }
    return scoreQuestion;
}

pair<int, int> choisir_question(vector<int> &tableReponses, Bot &bot, Pioche &pioche, int iBot, bool botJoue){
    double scoreQuestionMin = INFINITY;
    int indexQuestionChoisie = -1, nChoisi = -1;
    for (int indexQuestion=0; indexQuestion<6; indexQuestion++){
        int iQuestion = pioche.lQuestionsActues[indexQuestion];
        double scoreQuestion;
        int n = -1;
        if (iQuestion <= 6){
            if (iQuestion <= 2){
                n = (iQuestion == 1 ? 0 : 5);
                scoreQuestion = simuler_question(tableReponses, bot, iBot, botJoue, iQuestion, n);
            }
            else{
                int n1, n2;
                if (iQuestion == 3){
                    n1 = 1;
                    n2 = 2;
                }
                else if (iQuestion == 4){
                    n1 = 3;
                    n2 = 4;
                }
                else if (iQuestion == 5){
                    n1 = 6;
                    n2 = 7;
                }
                else if (iQuestion == 6){
                    n1 = 8;
                    n2 = 9;
                }
                double score1 = simuler_question(tableReponses, bot, iBot, botJoue, iQuestion, n1);
                double score2 = simuler_question(tableReponses, bot, iBot, botJoue, iQuestion, n2);
                if (score1 <= score2){
                    scoreQuestion = score1;
                    n = n1;
                }
                else{
                    scoreQuestion = score2;
                    n = n2;
                }
            }
        }
        else
            scoreQuestion = simuler_question(tableReponses, bot, iBot, botJoue, iQuestion, -1);

        if (scoreQuestion < scoreQuestionMin){
            scoreQuestionMin = scoreQuestion;
            indexQuestionChoisie = indexQuestion;
            nChoisi = n;
        }
    }

    return make_pair(indexQuestionChoisie+1, nChoisi);
}

vector<int> construire_table(vector<int> &lCombinaisonsTotal){
    vector<int> table(26 << nbTuilesTotal, -1);
    for (int combinaison : lCombinaisonsTotal){
        for (int cleQuestion=1; cleQuestion<=25; cleQuestion++){
            int cle = cleQuestion_combinaison_to_cle(cleQuestion, combinaison);
            auto [iQuestion, n] = lQuestions[cleQuestion];
            table[cle] = reponse_question(iQuestion, n, combinaison);
        }
    }
    return table;
}

void trouver_combinaisons_indissociables(vector<int> &tableReponses, vector<int> &lCombinaisonsTotal){
    //res : il y en a 28 et à chaque fois c'est même nb mais on inverse la couleur (N<->B et V<->V)

    int resMax = 0;
    for (int combinaison : lCombinaisonsTotal){
        for (int i=1; i<=25; i++){
            resMax = max(resMax, tableReponses[(i << nbTuilesTotal) | combinaison]);
        }
    }

    const int nbBitsBase = 6;
    if ((1 << nbBitsBase) < resMax+1){
        cout << "Erreur : avec " << nbBitsBase << " bits, on ne peut pas coder les res jusqu'à " << resMax << '\n';
        return;
    }
    
    unordered_map<bitset<nbBitsBase*25>, vector<int>> dicoCombinaison; dicoCombinaison.reserve(lCombinaisonsTotal.size());

    for (int combinaison : lCombinaisonsTotal){
        bitset<nbBitsBase*25> cle = 0;
        for (int cleQuestion=1; cleQuestion<=25; cleQuestion++){
            int res = tableReponses[(cleQuestion << nbTuilesTotal) | combinaison];
            for (int i=0; i<nbBitsBase; i++){
                cle[(cleQuestion-1)*nbBitsBase + i] = (res >> i & 1);
            }
        }
        auto it = dicoCombinaison.find(cle);
        if (it == dicoCombinaison.end())
            dicoCombinaison.insert({cle, {combinaison}});
        else
            (*it).second.push_back(combinaison);
    }

    cout << '\n';
    int nbGroupesIndissociables = 0;
    for (auto [cle, lCombinaisonsIndissociables] : dicoCombinaison){
        if (lCombinaisonsIndissociables.size() == 1)
            continue;
        nbGroupesIndissociables++;
        cout << "---  ";
        for (int combinaison : lCombinaisonsIndissociables){
            afficher_combinaison(combinaison);
            if (combinaison != lCombinaisonsIndissociables.back())
                cout << " | ";
        }
        cout << '\n';
    }
    cout << "==> Il y a " << nbGroupesIndissociables << " groupes indissociables !\n";
}