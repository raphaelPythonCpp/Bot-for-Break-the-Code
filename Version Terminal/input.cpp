#include "input.h"

int lire_nombre(int nbMin, int nbMax, vector<int> lInterdits){
    int nb;
    while (true){
        if (cin >> nb && nbMin <= nb && nb <= nbMax && find(lInterdits.begin(), lInterdits.end(), nb) == lInterdits.end())
            break;
        if (cin.eof())
            exit(1);
        cin.clear();
        cin.ignore(1000000, '\n');
        cout << "Erreur sur le nombre ; veuillez saisir un entier entre " << nbMin << " et " << nbMax;
        if (lInterdits.size() > 0){
            cout << " (avec [";
            for (int n : lInterdits)
                cout << n << ',';
            cout << "] interdits)";
        }
        cout << " : ";
    }
    return nb;
}

char lire_couleur(int nb){
    char c;
    while (cin >> c){
        c = toupper(c);
        bool valide = (nb == 5 ? c == 'V' : (c == 'B' || c == 'N'));
        if (valide)
            break;
        cin.clear();
        cin.ignore(1000000, '\n');
        cout << "Erreur sur la couleur ; veuillez saisir V si nb=5, sinon B ou N : ";
    }
    if (cin.eof())
        exit(1);
    return c;
}

int lire_choix(int a, int b){
    cout << "Choisir entre le #" << a << " et le #" << b << " : ";
    int n;
    while (true){
        n = lire_nombre(a, b);
        if (n == a || n == b)
            break;
        cout << "Erreur lors de la saisie ; recommencer : ";
    }
    return n;
}

int lire_combinaison(vector<int> &lCombinaisonsTotal){
    int combinaison;
    while (true){
        combinaison = 0;
        for (int i=0; i<nbTuiles; i++){
            int nb = lire_nombre(0, 9);
            char c = lire_couleur(nb);
            int cle = tuile_to_cle(nb, c) + (nb == 5 ? (combinaison >> 10 & 1) : 0);
            combinaison |= (1 << cle);
        }
        if (find(lCombinaisonsTotal.begin(), lCombinaisonsTotal.end(), combinaison) != lCombinaisonsTotal.end())
            break;
        cout << "Erreur : la main n'est pas valide ou possible (ex valide : " << (nbTuiles == 4 ? "5V 6N 6B 7N" : "5V 6N 6B 7N 8B") << ") ; recommencer : ";
    }
    return combinaison;
}

int lire_position(){
    char pos;
    while (cin >> pos){
        pos = toupper(pos);
        if (pos == 'X' || ('A' <= pos && pos < 'A'+nbTuiles))
            return (pos == 'X' ? -1 : pos - 'A');
        cin.clear();
        cin.ignore(100000, '\n');
        cout << "Erreur : la position n'est pas dans {A, B, C, " << (nbTuiles >= 4 ? "D, " : "") << (nbTuiles == 5 ? "E, " : "") << "X} ; recommencer : ";
    }
    if (cin.eof())
        exit(1);
    return -1;
}

string lire_mot(){
    string mot;
    if (!getline(cin >> ws, mot))
        exit(1);
    mot.erase(mot.find_last_not_of(" \t\r") + 1);
    return mot;
}