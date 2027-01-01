#pragma once
#include <iostream>
#include <vector>
#include <array>
#include <bitset>
#include <algorithm>
#include <numeric>
#include <random>
#include <deque>
#include <string>
#include <ctime>
#include <cstdlib>
#include <fstream>
#include <windows.h>
#include <cmath>
#include <iomanip>
#include <chrono>
#include <unordered_map>
using namespace std;

const int nbJoueurs = 4;
static_assert(nbJoueurs >= 2 && nbJoueurs <= 4, "Erreur : nbJoueurs doit être entre 2 et 4 ; veuillez changer main.h\n");

const int nbTuiles = (nbJoueurs == 4 ? 4 : 5);
const int nbTuilesTotal = 20;
struct Tuile{
    int nb;
    char couleur;
};
const array<Tuile, 20> lTuiles = {
    Tuile{0, 'N'}, Tuile{0, 'B'},
    Tuile{1, 'N'}, Tuile{1, 'B'},
    Tuile{2, 'N'}, Tuile{2, 'B'},
    Tuile{3, 'N'}, Tuile{3, 'B'},
    Tuile{4, 'N'}, Tuile{4, 'B'},
    Tuile{5, 'V'}, Tuile{5, 'V'},
    Tuile{6, 'N'}, Tuile{6, 'B'},
    Tuile{7, 'N'}, Tuile{7, 'B'},
    Tuile{8, 'N'}, Tuile{8, 'B'}, 
    Tuile{9, 'N'}, Tuile{9, 'B'}
};
const int masqueTuilesNoires   = 0b01010101000101010101;
const int masqueTuilesBlanches = 0b10101010001010101010;
const int masqueTuilesPaires   = 0b00110011001100110011;

long long factorielle(int debut, int fin);
int tuile_to_cle(int nb, char couleur);