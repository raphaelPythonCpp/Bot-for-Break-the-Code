// Lien entre la page web et le code C++ du jeu (../Version Terminal), compilé en WebAssembly sans le modifier.
// Le déroulement reprend celui de jouer() (jeu.cpp), découpé en appels que la page déclenche.
#include "jeu.h"
#include <emscripten.h>

vector<int> creer_toutes_combinaisons();
int reponse_question(int iQuestion, int n, int combinaison);
int donner_combinaison(vector<int> &lIndexTuiles);

namespace {
    struct Partie{
        array<Bot, nbJoueurs> lBotsInternes;
        Bot botExterne;
        Pioche pioche;
        int iTour = 0;
    };

    vector<int> lCombinaisonsTotal, tableReponses;
    mt19937 gen;
    Partie partie;
    vector<Partie> lEtats;
    array<int, nbJoueurs> lMains{0};
    int masqueBots = 0;
    bool regleRepondreSaQuestion = true, botGerePioche = true;
    string sortie;

    const char *rendre(const string &s){
        sortie = s;
        return sortie.c_str();
    }

    bool tout_fini(){
        for (Bot &bot : partie.lBotsInternes)
            if (bot.existe && !bot.fini)
                return false;
        return partie.botExterne.fini;
    }

    // tuile certaine à chaque position (-1 si incertaine)
    string positions(const vector<int> &lCombinaisons){
        string s = "[";
        for (int pos=0; pos<nbTuiles; pos++){
            int commune = -2;
            for (int combinaison : lCombinaisons){
                int k = -1, tuile = -1;
                for (int i=0; i<nbTuilesTotal; i++)
                    if ((combinaison >> i & 1) && ++k == pos){
                        tuile = (i == 11 ? 10 : i);
                        break;
                    }
                if (commune == -2)
                    commune = tuile;
                else if (commune != tuile){
                    commune = -1;
                    break;
                }
            }
            s += (pos ? "," : "") + to_string(commune < 0 ? -1 : commune);
        }
        return s + "]";
    }

    string observateur(Bot &bot, int iBot){
        string s = "{\"qui\":" + to_string(iBot) + ",\"fini\":" + (bot.fini ? "true" : "false")
            + ",\"tourFin\":" + to_string(bot.iTourFin) + ",\"commun\":" + to_string(bot.lTuilesSuresCommun)
            + ",\"somme\":" + to_string(bot.sommeToursFin) + ",\"nbParties\":" + to_string(bot.nbParties)
            + ",\"pasTerminees\":" + to_string(bot.nbPartiesPasTerminees) + ",\"possibles\":[";
        for (int i=0; i<nbJoueurs; i++)
            s += (i ? "," : "") + to_string(bot.lPossibilites[i].size());
        s += "],\"positions\":[";
        for (int i=0; i<nbJoueurs; i++)
            s += (i ? "," : "") + positions(bot.lPossibilites[i]);
        return s + "]}";
    }

    void creer_bots(int types){
        array<string, nbJoueurs> lNoms;
        for (int i=0; i<nbJoueurs; i++)
            lNoms[i] = "J" + to_string(i+1);
        for (int i=0; i<nbJoueurs; i++){
            if (masqueBots >> i & 1){
                vector<vector<int>> lCombinaisons(nbJoueurs, lCombinaisonsTotal);
                lCombinaisons[i] = {lMains[i]};
                partie.lBotsInternes[i] = Bot{"Bot " + lNoms[i], types >> (2*i) & 3, std::move(lCombinaisons), lNoms};
                partie.lBotsInternes[i].lNomsJoueurs[i] = "SELF";
                MAJ_tuiles_sures(partie.lBotsInternes[i]);
            }
            else{
                partie.lBotsInternes[i] = Bot{};
                partie.lBotsInternes[i].existe = false;
            }
        }
        partie.botExterne = Bot{"Bot Externe", 0, vector<vector<int>>(nbJoueurs, lCombinaisonsTotal), lNoms};
    }

    void nouvelle_pioche(){
        partie.pioche = Pioche();
        partie.pioche.melanger_pioche(gen);
        if (botGerePioche)
            for (int i=0; i<6; i++)
                partie.pioche.mettre_nouvelle_carte(i);
        else
            partie.pioche.lQuestionsActues.fill(0);
    }

    bool doit_repondre(int i, int iDemandeur){
        return !(i == iDemandeur && (nbJoueurs < 4 || !regleRepondreSaQuestion));
    }

    void filtrer_tous(int iJoueur, int cleQuestion, int resAttendu){
        for (Bot &bot : partie.lBotsInternes){
            if (!bot.existe || bot.fini)
                continue;
            filtrer_possibilites(tableReponses, bot.lPossibilites[iJoueur], cleQuestion, resAttendu);
        }
        if (!partie.botExterne.fini)
            filtrer_possibilites(tableReponses, partie.botExterne.lPossibilites[iJoueur], cleQuestion, resAttendu);
    }

    void changer_carte(int index, int iQuestion, int nouvelle){
        Pioche &pioche = partie.pioche;
        array<int, 6> actues = pioche.lQuestionsActues;
        if (pioche.lProchainesQuestions.size() == 0 && botGerePioche){
            swap(pioche.lProchainesQuestions, pioche.lQuestionsUtilises);
            pioche.melanger_pioche(gen);
            pioche.lQuestionsInterdites.assign(actues.begin(), actues.end());
        }
        if (pioche.lQuestionsInterdites.size() == 21)
            pioche.lQuestionsInterdites.assign(actues.begin(), actues.end());
        pioche.lQuestionsUtilises.push_back(iQuestion);
        if (botGerePioche)
            pioche.mettre_nouvelle_carte(index);
        else
            pioche.lQuestionsActues[index] = nouvelle;
        pioche.lQuestionsInterdites.push_back(pioche.lQuestionsActues[index]);
    }

    // choix d'un bot : index de la carte (0 à 5) et chiffre demandé
    pair<int, int> choix_de(Bot &bot, int iBot, bool botJoue){
        if (bot.typeBot != 0){
            auto [index, n] = choisir_question(tableReponses, bot, partie.pioche, iBot, botJoue);
            return {index-1, n};
        }
        uniform_int_distribution<int> random1to6(0, 5), randomPiece(0, 1);
        int index = random1to6(gen), iQuestion = partie.pioche.lQuestionsActues[index], n = -1;
        if (iQuestion == 1)
            n = 0;
        else if (iQuestion == 2)
            n = 5;
        else if (iQuestion <= 6)
            n = (iQuestion == 3 ? 1 : iQuestion == 4 ? 3 : iQuestion == 5 ? 6 : 8) + randomPiece(gen);
        return {index, n};
    }
}

extern "C" {

EMSCRIPTEN_KEEPALIVE void preparer(unsigned graine){
    gen.seed(graine);
    if (lCombinaisonsTotal.empty()){
        lCombinaisonsTotal = creer_toutes_combinaisons();
        tableReponses = construire_table(lCombinaisonsTotal);
    }
}

// distribue toutes les mains, comme initialiser_bots()
EMSCRIPTEN_KEEPALIVE void distribuer(){
    vector<int> lIndexTuiles = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 12, 13, 14, 15, 16, 17, 18, 19};
    shuffle(lIndexTuiles.begin(), lIndexTuiles.end(), gen);
    for (int i=0; i<nbJoueurs; i++)
        lMains[i] = donner_combinaison(lIndexTuiles);
}

EMSCRIPTEN_KEEPALIVE int main_joueur(int i){ return lMains[i]; }

EMSCRIPTEN_KEEPALIVE void oublier_mains(){ lMains.fill(0); }

// main d'un bot saisie à la main : 1 si acceptée (main possible et tuiles libres)
EMSCRIPTEN_KEEPALIVE int definir_main(int iJoueur, int combinaison){
    if (find(lCombinaisonsTotal.begin(), lCombinaisonsTotal.end(), combinaison) == lCombinaisonsTotal.end())
        return 0;
    const int masque5 = (1 << 10) | (1 << 11);
    int prises = 0, nb5 = (combinaison >> 10 & 1) + (combinaison >> 11 & 1);
    for (int i=0; i<nbJoueurs; i++){
        if (i == iJoueur)
            continue;
        prises |= lMains[i];
        nb5 += (lMains[i] >> 10 & 1) + (lMains[i] >> 11 & 1);
    }
    if ((combinaison & prises & ~masque5) != 0 || nb5 > 2)
        return 0;
    lMains[iJoueur] = combinaison;
    return 1;
}

EMSCRIPTEN_KEEPALIVE void commencer(int bots, int types, int repondreSaQuestion, int piocheAuto){
    masqueBots = bots;
    regleRepondreSaQuestion = repondreSaQuestion;
    botGerePioche = piocheAuto;
    partie.iTour = 0;
    lEtats.clear();
    creer_bots(types);
    nouvelle_pioche();
}

// les 6 cartes posées sur la table quand le programme ne gère pas la pioche
EMSCRIPTEN_KEEPALIVE void poser_carte(int index, int carte){
    partie.pioche.lQuestionsActues[index] = carte;
    partie.pioche.lQuestionsInterdites.push_back(carte);
}

EMSCRIPTEN_KEEPALIVE const char *etat(){
    Pioche &pioche = partie.pioche;
    string s = "{\"tour\":" + to_string(partie.iTour) + ",\"fini\":" + (tout_fini() ? "true" : "false")
        + ",\"annulable\":" + (lEtats.empty() ? "false" : "true") + ",\"cartes\":[";
    for (int i=0; i<6; i++)
        s += (i ? "," : "") + to_string(pioche.lQuestionsActues[i]);
    s += "],\"interdites\":[";
    if (pioche.lQuestionsInterdites.size() == 21){
        for (int i=0; i<6; i++)
            s += (i ? "," : "") + to_string(pioche.lQuestionsActues[i]);
    }
    else{
        for (size_t i=0; i<pioche.lQuestionsInterdites.size(); i++)
            s += (i ? "," : "") + to_string(pioche.lQuestionsInterdites[i]);
    }
    s += "],\"externe\":" + observateur(partie.botExterne, -1) + ",\"bots\":[";
    bool premier = true;
    for (int i=0; i<nbJoueurs; i++){
        if (!partie.lBotsInternes[i].existe)
            continue;
        s += (premier ? "" : ",") + observateur(partie.lBotsInternes[i], i);
        premier = false;
    }
    return rendre(s + "]}");
}

// choix du bot assis à la place iJoueur : index*100 + chiffre+1
EMSCRIPTEN_KEEPALIVE int choix_bot(int iJoueur){
    auto [index, n] = choix_de(partie.lBotsInternes[iJoueur], iJoueur, regleRepondreSaQuestion);
    return index*100 + n+1;
}

// réponse du bot assis à la place iJoueur, à partir de sa propre main
EMSCRIPTEN_KEEPALIVE int reponse_bot(int iJoueur, int iQuestion, int n){
    Bot &bot = partie.lBotsInternes[iJoueur];
    if (!bot.existe || bot.lPossibilites[iJoueur].empty())
        return -1;
    return reponse_question(iQuestion, n, bot.lPossibilites[iJoueur][0]);
}

// réponse attendue d'un joueur dont la main est connue (distribuée par le programme), -1 sinon
EMSCRIPTEN_KEEPALIVE int reponse_de_main(int iJoueur, int iQuestion, int n){
    return lMains[iJoueur] ? reponse_question(iQuestion, n, lMains[iJoueur]) : -1;
}

// toutes les réponses possibles à une question (pour ne proposer que celles-là)
EMSCRIPTEN_KEEPALIVE const char *reponses_possibles(int iQuestion, int n){
    int cle = question_to_cle(iQuestion, n);
    array<bool, 64> vu{};
    for (int combinaison : lCombinaisonsTotal)
        vu[tableReponses[combinaison | (cle << nbTuilesTotal)]] = true;
    string s = "[";
    for (int r=0; r<64; r++)
        if (vu[r])
            s += (s.size() > 1 ? "," : "") + to_string(r);
    return rendre(s + "]");
}

// applique un tour (réponse -1 : le joueur ne répond pas).
// Renvoie 0, ou 1+i si les réponses ne laissent plus aucune main au joueur i : rien n'est alors modifié.
EMSCRIPTEN_KEEPALIVE int appliquer_tour(int index, int iQuestion, int n, int nouvelle, int r0, int r1, int r2, int r3){
    const int lReponses[4] = {r0, r1, r2, r3};
    Partie avant = partie;
    int iDemandeur = partie.iTour % nbJoueurs;
    changer_carte(index, iQuestion, nouvelle);
    for (int i=0; i<nbJoueurs; i++){
        if (doit_repondre(i, iDemandeur) && lReponses[i] >= 0)
            filtrer_tous(i, question_to_cle(iQuestion, n), lReponses[i]);
    }
    int iBug = -1;
    auto mettre_a_jour = [&](Bot &bot){
        MAJ_tour(bot, true);
        if (bot.bug){
            for (int i=0; i<nbJoueurs; i++)
                if (bot.lPossibilites[i].empty() && iBug < 0)
                    iBug = i;
        }
        else if (bot.fini && bot.iTourFin == -1)
            bot.iTourFin = partie.iTour;
    };
    for (Bot &bot : partie.lBotsInternes)
        if (bot.existe)
            mettre_a_jour(bot);
    mettre_a_jour(partie.botExterne);
    if (iBug >= 0){
        partie = avant;
        return 1 + iBug;
    }
    partie.iTour++;
    lEtats.push_back(avant);
    return 0;
}

EMSCRIPTEN_KEEPALIVE void annuler(){
    if (lEtats.empty())
        return;
    partie = lEtats.back();
    lEtats.pop_back();
}

// ---------- simulation : parties entre bots qui s'enchaînent ----------

EMSCRIPTEN_KEEPALIVE void simulation_debut(int types){
    masqueBots = (1 << nbJoueurs) - 1;
    regleRepondreSaQuestion = botGerePioche = true;
    lEtats.clear();
    distribuer();
    creer_bots(types);
}

EMSCRIPTEN_KEEPALIVE void simulation_parties(int iPremiere, int nb, int nbToursMax){
    for (int iPartie=iPremiere; iPartie<iPremiere+nb; iPartie++){
        if (iPartie > 0)
            reinitialiser_les_bots(lCombinaisonsTotal, gen, partie.lBotsInternes, partie.botExterne);
        nouvelle_pioche();
        for (int iTour=0; iTour<nbToursMax && !tout_fini(); iTour++){
            int iDemandeur = iTour % nbJoueurs;
            auto [index, n] = choix_de(partie.lBotsInternes[iDemandeur], iDemandeur, regleRepondreSaQuestion);
            int iQuestion = partie.pioche.lQuestionsActues[index];
            changer_carte(index, iQuestion, 0);
            for (int i=0; i<nbJoueurs; i++){
                if (doit_repondre(i, iDemandeur))
                    filtrer_tous(i, question_to_cle(iQuestion, n), reponse_question(iQuestion, n, partie.lBotsInternes[i].lPossibilites[i][0]));
            }
            auto mettre_a_jour = [&](Bot &bot){
                MAJ_tour(bot, true);
                if (bot.fini && bot.iTourFin == -1)
                    bot.iTourFin = iTour;
            };
            for (Bot &bot : partie.lBotsInternes)
                mettre_a_jour(bot);
            mettre_a_jour(partie.botExterne);
        }
        auto compter = [](Bot &bot){
            if (bot.fini){
                bot.sommeToursFin += bot.iTourFin+1;
                bot.nbParties++;
            }
            else
                bot.nbPartiesPasTerminees++;
        };
        for (Bot &bot : partie.lBotsInternes)
            compter(bot);
        compter(partie.botExterne);
    }
}

}
