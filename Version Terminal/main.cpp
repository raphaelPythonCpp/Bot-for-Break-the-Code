#include "main.h"
#include "questions.h"
#include "jeu.h"

long long factorielle(int debut, int fin){
    long long res = 1;
    for (int i=debut; i<=fin; i++)
        res *= (long long)i;
    return res;
}

int tuile_to_cle(int nb, char couleur){
    return 2*nb + (couleur == 'N' || couleur == 'V' ? 0 : 1);
}

#ifndef ENABLE_VIRTUAL_TERMINAL_PROCESSING
    #define ENABLE_VIRTUAL_TERMINAL_PROCESSING 0x0004
#endif
void configurer_console(){
    SetConsoleOutputCP(CP_UTF8);   // affichage correct des accents
    HANDLE sortie = GetStdHandle(STD_OUTPUT_HANDLE);
    DWORD mode = 0;
    if (GetConsoleMode(sortie, &mode)){   // échoue si la sortie n'est pas une console
        if (!SetConsoleMode(sortie, mode | ENABLE_VIRTUAL_TERMINAL_PROCESSING))
            cerr << "Séquences ANSI non disponibles dans cette console\n";
    }
}

int main(){
    configurer_console();
    jouer();
}

//g++ -std=c++17 -Wall -Wextra -O2 main.cpp jeu.cpp bot.cpp input.cpp questions.cpp -o jeu