#include "questions.h"

int question_to_cle(int iQuestion, int n){
    if (iQuestion <= 2)
        return iQuestion;
    else if (3 <= iQuestion && iQuestion <= 6)
        return 2*iQuestion - 3 + n%2;
    else
        return 4+iQuestion;
}

int nb_bits_avant(int combinaison, int pos){
    return bitset<nbTuilesTotal>(combinaison & ((1 << pos)-1)).count();
    /*int res = 0;
    for (int i=0; i<pos; i++)
        res += (combinaison >> i & 1);
    return res;*/
}

void filtrer_possibilites(vector<int> &tableReponses, vector<int> &lPossibilites, int cleQuestion, int resAttendu){
    lPossibilites.erase(remove_if(lPossibilites.begin(), lPossibilites.end(), [&](const int combinaison){
        return tableReponses[combinaison | (cleQuestion << nbTuilesTotal)] != resAttendu;
    }), lPossibilites.end());
}

pair<int, int> question_type_where(int &combinaison, int n){
    int iA = (combinaison >> 2*n & 1 ? nb_bits_avant(combinaison, 2*n) : -1);
    int iB = (combinaison >> (2*n+1) & 1 ? nb_bits_avant(combinaison, 2*n+1) : -1);
    if (iA == -1 && iB > -1)
        swap(iA, iB);
    return make_pair(iA, iB);
}

vector<int> filtre_question_type_where(vector<int> &lCombinaisons0, int n, int posA, int posB){
    //Where are your #n tiles ?
    if (posA < -1 || posB < -1 || posA >= nbTuiles || posB >= nbTuiles || (posB != -1 && posB <= posA) || (posA == -1 && posB != -1)){
        cout << "Erreur dans les valeurs d'input : posA = " << posA << " | posB = " << posB << "\n";
        return {};
    }

    vector<int> lCombinaisons2; lCombinaisons2.reserve(lCombinaisons0.size());
    for (int &combinaison : lCombinaisons0){
        auto [iA, iB] = question_type_where(combinaison, n);
        if (iA == posA && iB == posB)
            lCombinaisons2.push_back(combinaison);
    }
    
    return lCombinaisons2;
}

int question_type_how_many(int &combinaison, int iQuestion){
    int combinaison2;
    if (iQuestion == 7)
        combinaison2 = (combinaison & masqueTuilesNoires);
    else if (iQuestion == 8)
        combinaison2 = (combinaison & masqueTuilesBlanches);
    else if (iQuestion == 9)
        combinaison2 = (combinaison & masqueTuilesPaires);
    else if (iQuestion == 10)
        combinaison2 = (combinaison & ~masqueTuilesPaires);
    else{
        int combinaisonNoires = (combinaison & masqueTuilesNoires);
        int combinaisonBlancs = (combinaison & masqueTuilesBlanches);
        bool double5 = ((combinaison >> 10 & 1) & (combinaison >> 11 & 1));
        combinaison2 = ((combinaisonNoires & (combinaisonBlancs >> 1)) | (double5 << 10));
        combinaison2 |= (combinaison2 << 1);
    }
    return nb_bits_avant(combinaison2, nbTuilesTotal);
}

vector<int> filtre_question_type_how_many(vector<int> &lCombinaisons0, int iQuestion, int resAttendu){
    //How many of your tiles satisfy {masque} ?
    vector<int> lCombinaisons2; lCombinaisons2.reserve(lCombinaisons0.size());
    for (int &combinaison : lCombinaisons0){
        if (question_type_how_many(combinaison, iQuestion) == resAttendu)
            lCombinaisons2.push_back(combinaison);
    }

    return lCombinaisons2;
}

int somme_nb_combinaison(int combinaison, int nbSautsGauche, int nbSautsDroite){
    int nbTrouves = 0, resActu = 0;
    for (int i=0; i<nbTuilesTotal; i++){
        if (!(combinaison >> i & 1))
            continue;
        nbTrouves++;
        if (nbTrouves > nbSautsGauche && nbTuiles-nbTrouves >= nbSautsDroite)
            resActu += i/2;
    }
    return resActu;
}

int question_type_sum(int &combinaison, int iQuestion){
    int res = 0;
    if (iQuestion == 12 || iQuestion == 15 || iQuestion == 16 || iQuestion == 17){
        int nbSautsGauche = 0, nbSautsDroite = 0;
        if (iQuestion == 15)
            nbSautsDroite = nbTuiles - 3;
        else if (iQuestion == 16)
            nbSautsGauche = nbTuiles - 3;
        else if (iQuestion == 17)
            nbSautsGauche = nbSautsDroite = 1;
        res = somme_nb_combinaison(combinaison, nbSautsGauche, nbSautsDroite);
    }
    else if (iQuestion == 13 || iQuestion == 14){
        int masque = (iQuestion == 13 ? masqueTuilesNoires : masqueTuilesBlanches);
        res = somme_nb_combinaison(combinaison & masque, 0, 0);
    }
    return res;
}

vector<int> filtre_question_type_sum(vector<int> &lCombinaisons0, int iQuestion, int resAttendu){
    //What's the sum of your {masque} tiles ?
    vector<int> lCombinaisons2; lCombinaisons2.reserve(lCombinaisons0.size());
    for (int &combinaison : lCombinaisons0){
        if (question_type_sum(combinaison, iQuestion) == resAttendu)
            lCombinaisons2.push_back(combinaison);
    }

    return lCombinaisons2;
}

int question_type_max_difference(int &combinaison){
    int nbMax = somme_nb_combinaison(combinaison, nbTuiles-1, 0);
    int nbMin = somme_nb_combinaison(combinaison, 0, nbTuiles-1);
    return nbMax - nbMin;
}

vector<int> filtre_question_type_max_difference(vector<int> &lCombinaisons0, int resAttendu){
    //What is the difference between your lowest and highest numbers?
    vector<int> lCombinaisons2; lCombinaisons2.reserve(lCombinaisons0.size());
    for (int &combinaison : lCombinaisons0){
        if (question_type_max_difference(combinaison) == resAttendu)
            lCombinaisons2.push_back(combinaison);
    }

    return lCombinaisons2;
}

int question_type_voisin_meme_masque(int &combinaison, int iQuestion){
    int masqueRes = 0;
    int iTuile = -1;
    Tuile tuileAvant = Tuile{-1, 'X'};
    for (int i=0; i<nbTuilesTotal; i++){
        if (!(combinaison >> i & 1))
            continue;
        Tuile tuile = lTuiles[i];
        iTuile++;
        if (iTuile > 0)
            masqueRes |= (((iQuestion == 19 && tuile.couleur == tuileAvant.couleur) || (iQuestion == 20 && tuile.nb == tuileAvant.nb+1)) << (iTuile-1));
        tuileAvant = tuile;
    }
    return masqueRes;
}

vector<int> filtre_question_type_voisin_meme_masque(vector<int> &lCombinaisons0, int iQuestion, int masqueResAttendu){
    //Which neighbouring tiles {masque}?
    vector<int> lCombinaisons2; lCombinaisons2.reserve(lCombinaisons0.size());
    for (int &combinaison : lCombinaisons0){
        int masqueRes = question_type_voisin_meme_masque(combinaison, iQuestion);
        if (masqueRes == masqueResAttendu)
            lCombinaisons2.push_back(combinaison);
    }

    return lCombinaisons2;
}

bool question_type_tuile_C_borne_min(int &combinaison){
    return (somme_nb_combinaison(combinaison, 2, nbTuiles-3) > 4);
}

vector<int> filtre_question_type_tuile_C_borne_min(vector<int> &lCombinaisons0, bool resAttendu){
    vector<int> lCombinaisons2; lCombinaisons2.reserve(lCombinaisons0.size());
    for (int &combinaison : lCombinaisons0){
        if (question_type_tuile_C_borne_min(combinaison) == resAttendu)
            lCombinaisons2.push_back(combinaison);
    }

    return lCombinaisons2;
}