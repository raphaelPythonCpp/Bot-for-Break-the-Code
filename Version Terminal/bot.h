#pragma once
#include "main.h"
#include "input.h"
#include "questions.h"

struct Bot{
    string nom;
    int typeBot = 2;
    vector<vector<int>> lPossibilites;
    array<string, nbJoueurs> lNomsJoueurs;
    array<int, nbJoueurs> lTuilesSures{0};
    int lTuilesSuresCommun = 0;
    bool fini = false, bug = false, existe = true;
    int iTourFin = -1, sommeToursFin = 0, nbPartiesPasTerminees = 0, nbParties = 0;
};

void afficher_nombre_possibilites(Bot &bot, bool estSimulation);
void afficher_possibilites(Bot &bot, bool estSimulation);
void MAJ_possibilites(Bot &bot);
void MAJ_tuiles_sures(Bot &bot);
void MAJ_tour(Bot &bot, bool estSimulation);
void reinitialiser_les_bots(vector<int> &lCombinaisonsTotal, mt19937 &gen, array<Bot, nbJoueurs> &lBotsInternes, Bot &botExterne);
pair<array<Bot, nbJoueurs>, Bot> initialiser_bots(vector<int> &lCombinaisonsTotal, array<string, nbJoueurs> &lNomsJoueurs, mt19937 &gen, int masqueToursBot, bool botGereTuiles);
pair<int, int> choisir_question(vector<int> &tableReponses, Bot &bot, Pioche &pioche, int iBot, bool botJoue);
vector<int> construire_table(vector<int> &lCombinaisonsTotal);

void trouver_combinaisons_indissociables(vector<int> &tableReponses, vector<int> &lCombinaisonsTotal);